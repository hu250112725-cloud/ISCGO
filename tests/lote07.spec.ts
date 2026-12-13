import {expect,test} from '@playwright/test';
test.use({viewport:{width:360,height:780}});
test('la disponibilidad no inventa tiempo operativo cuando falta medición',async({page})=>{
 await page.goto('/#/herramienta/SCA-1002');
 await expect(page.getByRole('status')).toContainText('93.33 %');
 await page.getByRole('textbox',{name:'Intervalos ficticios'}).fill('60,sin-dato');
 await page.getByRole('button',{name:'Calcular disponibilidad'}).click();
 await expect(page.getByRole('status')).toContainText('no calculable');
 await expect(page.getByText('0 % a 100 %',{exact:true})).toBeVisible();
});
for(const width of [360,768,1440])test('la vista aislada cambia una tarjeta mediante HTML y CSS a '+width+' px',async({page})=>{
 await page.setViewportSize({width,height:850});
 await page.goto('/#/herramienta/AEB-1055');
 const frame=page.frameLocator('iframe[title="Resultado de HTML y CSS"]');
 await expect(frame.getByRole('heading',{name:'Guía de estudio'})).toBeVisible();
 await expect(page.locator('iframe')).toHaveAttribute('sandbox','');
 await page.getByRole('textbox',{name:'Marcado HTML'}).fill('<h2>Apuntes</h2>');
 await page.getByRole('textbox',{name:'Reglas CSS'}).fill('h2 { color: #008800; }');
 await page.getByRole('button',{name:'Actualizar vista previa'}).focus();
 await page.keyboard.press('Enter');
 await expect(frame.getByRole('heading',{name:'Apuntes'})).toHaveCSS('color','rgb(0, 136, 0)');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
});
test('el laboratorio conserva la vista anterior si el marcado no está cerrado',async({page})=>{
 await page.goto('/#/herramienta/AEB-1055');
 await page.getByRole('textbox',{name:'Marcado HTML'}).fill('<article>Sin cerrar');
 await page.getByRole('button',{name:'Actualizar vista previa'}).click();
 await expect(page.getByRole('alert')).toContainText('última vista válida');
 await expect(page.frameLocator('iframe').getByRole('heading',{name:'Guía de estudio'})).toBeVisible();
});
