import {expect,test} from '@playwright/test';
test.use({viewport:{width:360,height:780}});
test('calcula ambos planificadores y conserva el último resultado ante un error',async({page})=>{
 await page.goto('/#/herramienta/AEC-1061');
 await expect(page.getByRole('status')).toContainText('Round Robin 2.');
 await page.getByLabel('Cuanto',{exact:true}).fill('0');
 await page.getByRole('button',{name:'Comparar'}).click();
 await expect(page.getByRole('alert')).toContainText('1 a 99');
 await expect(page.getByRole('status')).toContainText('Round Robin 2.');
});
test('clasifica una regla y redacta su criterio',async({page})=>{
 await page.goto('/#/herramienta/SCC-1007');
 await page.getByRole('combobox',{name:'Caso',exact:true}).selectOption('2');
 await page.getByRole('combobox',{name:'Clasificación',exact:true}).selectOption('Dominio');
 await page.getByRole('button',{name:'Revisar clasificación'}).click();
 await expect(page.getByText('Correcto.',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Cargar ejemplo'}).click();
 await page.getByRole('button',{name:'Redactar criterio'}).click();
 await expect(page.getByRole('status',{name:'Criterio generado'})).toContainText('no se crea un préstamo activo');
});
test('dibuja cambios en un AFD y sigue una cadena',async({page})=>{
 await page.goto('/#/herramienta/SCD-1015');
 await page.getByLabel('Cadena',{exact:true}).fill('1');
 await expect(page.getByRole('status')).toContainText('Rechazada');
 await page.getByRole('combobox',{name:'Desde A con 1',exact:true}).selectOption('A');
 await expect(page.getByRole('status')).toContainText('Aceptada');
 await expect(page.getByRole('img',{name:/A con 1 va a A/})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
test('detecta falta de acceso a la carpeta antes del archivo',async({page})=>{
 await page.goto('/#/herramienta/SCA-1026');
 await expect(page.getByRole('status')).toContainText('Acceso permitido');
 await page.getByLabel('Modo de /laboratorio/guias',{exact:true}).fill('740');
 await expect(page.getByRole('status')).toContainText('denegado en /laboratorio/guias.');
 await page.getByLabel('Modo de notas.txt',{exact:true}).fill('840');
 await expect(page.getByRole('alert')).toContainText('del 0 al 7');
});
