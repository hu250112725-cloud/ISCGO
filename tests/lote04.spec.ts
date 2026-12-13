import {expect,test} from '@playwright/test';
test.use({viewport:{width:360,height:780}});
test('Euler compara solución y valida pasos',async({page})=>{
 await page.goto('/#/herramienta/ACF-0905');
 await page.getByLabel('Pasos',{exact:true}).fill('2');
 await expect(page.getByRole('status')).toContainText('Euler: 0.25.');
 await page.getByLabel('Pasos',{exact:true}).fill('0');
 await expect(page.getByRole('alert')).toContainText('200 pasos');
});
test('eventos avanza y vuelve al primer paso',async({page})=>{
 await page.goto('/#/herramienta/SCD-1027');
 await page.getByRole('button',{name:'Ver toda la traza'}).click();
 await expect(page.getByText('2. Se recibe la respuesta de la tarea.')).toBeVisible();
 await page.getByRole('button',{name:'Reiniciar ejemplo'}).click();
 await expect(page.getByRole('status')).toContainText('Paso 0');
});
test('cola ejecuta escenario válido y alerta de sobrecarga',async({page})=>{
 await page.goto('/#/herramienta/SCD-1022');
 await expect(page.getByRole('status')).toContainText('Espera media');
 await page.getByLabel('Llegadas por minuto',{exact:true}).fill('1');
 await expect(page.getByRole('alert')).toContainText('Carga teórica igual o mayor que 1');
 await page.getByLabel('Clientes',{exact:true}).fill('0');
 await expect(page.getByRole('alert')).toContainText('de 1 a 300 clientes');
});
test('graficación compara el orden sin desbordar la pantalla',async({page})=>{
 await page.goto('/#/herramienta/SCC-1010');
 await expect(page.getByRole('status')).toContainText('(2, 0)');
 await page.getByRole('combobox',{name:'Orden',exact:true}).selectOption('TR');
 await expect(page.getByRole('status')).toContainText('(0, 2)');
 await expect(page.getByRole('img',{name:/Triángulo original/})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
