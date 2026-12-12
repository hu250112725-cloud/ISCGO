import {test,expect} from '@playwright/test';
test.use({viewport:{width:360,height:780}});
test('matriz: solución, pasos y caso incompatible',async({page})=>{
 await page.goto('/#/herramienta/ACF-0903');
 await expect(page.getByRole('status')).toContainText('x1 = 2, x2 = 1');
 await page.getByRole('button',{name:'Siguiente paso'}).click();
 await expect(page.locator('caption')).toContainText('Paso 2');
 await page.getByLabel('Matriz aumentada').fill('1 1 2\n2 2 5');
 await expect(page.getByRole('status')).toContainText('sin solución');
});
test('vectores: producto cruz y dirección indefinida',async({page})=>{
 await page.goto('/#/herramienta/ACF-0904');
 await expect(page.getByText('(2, -1, -4)',{exact:true})).toBeVisible();
 await page.getByLabel('Vector A').fill('0 0 0');
 await expect(page.getByText('No definido: hay un vector nulo.')).toBeVisible();
});
test('mercado: valida observaciones antes de calcular',async({page})=>{
 await page.goto('/#/herramienta/SCC-1005');
 await expect(page.getByText(/3 de 5 \(60.0 %\)/)).toBeVisible();
 await page.getByLabel('Entrevistas realizadas').fill('2');
 await expect(page.getByRole('alert')).toContainText('confirma como máximo');
});
test('agua: cambia escenarios y no divide entre cero',async({page})=>{
 await page.goto('/#/herramienta/ACD-0908');
 await expect(page.getByRole('status')).toContainText('Ahorro: 900 L');
 await page.getByRole('group',{name:'Base',exact:true}).getByLabel('Días').fill('0');
 await expect(page.getByRole('status')).toContainText('Porcentaje no definido');
});
