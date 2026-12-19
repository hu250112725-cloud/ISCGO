import {expect,test} from '@playwright/test';

test('dos pestañas abiertas conservan un favorito y una unidad completada',async({context,page:a})=>{
 const b=await context.newPage();
 // Fuerza una pestaña desactualizada, como si el navegador aún no entregara el evento.
 await b.addInitScript(()=>addEventListener('storage',e=>e.stopImmediatePropagation(),true));
 await a.goto('/#/materia/ACF-0901');
 await b.goto('/#/materia/AEC-1008/unidad/1');
 const marcar=b.getByRole('button',{name:'Marcar como completada'});
 await expect(marcar).toBeVisible();
 await a.getByRole('button',{name:'Guardar en favoritos'}).click();
 await marcar.click();
 const c=await context.newPage();
 await c.goto('/#/guardados');
 await expect(c.getByRole('link',{name:/Cálculo Diferencial/})).toBeVisible();
 await expect(c.getByText(/Contabilidad Financiera: 1 unidades completadas/)).toBeVisible();
 await b.getByRole('button',{name:/Unidad completada: desmarcar/}).click();
 await c.reload();
 await expect(c.getByRole('link',{name:/Cálculo Diferencial/})).toBeVisible();
 await expect(c.getByText(/unidades completadas/)).toHaveCount(0);
});

test('las pestañas reflejan importación, favorito y borrado; el respaldo conserva el formato',async({context,page:a})=>{
 const b=await context.newPage();
 await a.goto('/#/guardados');
 await b.goto('/#/materia/ACF-0901');
 await b.getByRole('button',{name:'Guardar en favoritos'}).click();
 await expect(a.getByRole('link',{name:/Cálculo Diferencial/})).toBeVisible();
 const descargar=a.waitForEvent('download');
 await a.getByRole('button',{name:'Exportar avance'}).click();
 const archivo=await descargar;
 expect(archivo.suggestedFilename()).toBe('avance-isc.json');
 const ruta=await archivo.path();
 a.once('dialog',d=>d.accept());
 await a.getByRole('button',{name:'Borrar avance'}).click();
 await expect(b.getByRole('button',{name:'Guardar en favoritos'})).toBeVisible();
 await a.getByLabel(/Importar avance/).setInputFiles(ruta);
 await expect(a.getByText('Avance importado.')).toBeVisible();
 await expect(b.getByRole('button',{name:'Quitar de favoritos'})).toBeVisible();
});

test('una escritura bloqueada conserva ambas acciones en la sesión',async({page})=>{
 await page.addInitScript(()=>{
  const setItem=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(k==='apuntes-isc:progreso')throw Error('Escritura bloqueada');
   return setItem.call(this,k,v);
  };
 });
 await page.goto('/#/materia/ACF-0901');
 await page.getByRole('button',{name:'Guardar en favoritos'}).click();
 await page.goto('#/materia/AEC-1008/unidad/1');
 await page.getByRole('button',{name:'Marcar como completada'}).click();
 await page.getByRole('link',{name:'Guardados'}).click();
 await expect(page.getByRole('alert')).toContainText('solo en esta sesión');
 await expect(page.getByRole('link',{name:/Cálculo Diferencial/})).toBeVisible();
 await expect(page.getByText(/Contabilidad Financiera: 1 unidades completadas/)).toBeVisible();
});
