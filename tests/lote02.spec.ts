import {test,expect} from '@playwright/test';
test.use({viewport:{width:360,height:780}});
test('diferencial: abre ficha y compara pendientes',async({page})=>{
 await page.goto('/#/materia/ACF-0901');
 await page.getByRole('link',{name:'Comparar secante y tangente'}).click();
 await expect(page.getByRole('status')).toContainText('Secante: 5. Tangente: 4.');
 await page.getByLabel('Paso h').fill('0');
 await expect(page.getByRole('alert')).toContainText('0.001');
 await page.getByRole('button',{name:'Reiniciar ejemplo'}).click();
 await expect(page.getByRole('img',{name:/comparación/})).toBeVisible();
});
test('integral: valida rectángulos y actualiza resultado',async({page})=>{
 await page.goto('/#/herramienta/ACF-0902');
 await expect(page.getByRole('status')).toContainText('Suma: 2.625.');
 await page.getByLabel('Rectángulos',{exact:true}).fill('0');
 await expect(page.getByRole('alert')).toContainText('entre 1 y 100');
 await page.getByLabel('Rectángulos',{exact:true}).fill('1');
 await expect(page.getByRole('status')).toContainText('Suma: 2.');
});
test('ética: evalúa argumentos y detecta datos faltantes',async({page})=>{
 await page.goto('/#/herramienta/ACA-0907');
 await page.getByRole('button',{name:'Revisar razonamiento'}).click();
 await expect(page.getByRole('heading',{name:'Mapa de consecuencias'})).toBeVisible();
 await page.getByRole('button',{name:'Probar otra decisión'}).click();
 await page.getByRole('button',{name:'Revisar razonamiento'}).click();
 await expect(page.getByRole('status')).toContainText('Describe una decisión concreta.');
});
test('administración: detecta un ciclo y recupera el ejemplo',async({page})=>{
 await page.goto('/#/herramienta/SCH-1024');
 await expect(page.getByRole('status')).toContainText('4 puestos. Raíz: Dirección.');
 await page.getByLabel('Jefatura').first().fill('Pruebas');
 await expect(page.getByRole('alert')).toContainText('contiene un ciclo');
 await page.getByRole('button',{name:'Reiniciar ejemplo'}).click();
 await expect(page.getByRole('status')).toContainText('Raíz: Dirección.');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
