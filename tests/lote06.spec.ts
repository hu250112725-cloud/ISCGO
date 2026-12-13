import {expect,test} from '@playwright/test';
test.use({viewport:{width:360,height:780}});
test('el diagrama de secuencia cambia con la historia y no desborda la página',async({page})=>{
 await page.goto('/#/herramienta/SCD-1011');
 await expect(page.getByRole('status')).toContainText('4 mensajes');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
 await page.getByRole('textbox',{name:'Historia de mensajes'}).fill('A -> B: hola');
 await page.getByRole('button',{name:'Dibujar secuencia'}).click();
 await expect(page.getByRole('status')).toContainText('1 mensaje entre');
 await expect(page.getByText('A → B: hola')).toBeVisible();
});
test('la traducción refleja precedencia y conserva el resultado si hay error',async({page})=>{
 await page.goto('/#/herramienta/SCD-1016');
 await page.getByLabel('Expresión',{exact:true}).fill('(2+3)*4');
 await page.getByRole('button',{name:'Traducir'}).click();
 await expect(page.getByRole('status')).toContainText('2 3 + 4 *');
 await page.getByLabel('Expresión',{exact:true}).fill('(');
 await page.getByRole('button',{name:'Traducir'}).click();
 await expect(page.getByRole('alert')).toContainText('traducción anterior');
});
test('el protocolo detecta una pretensión causal no sustentada',async({page})=>{
 await page.goto('/#/herramienta/ACA-0909');
 await page.getByRole('checkbox',{name:'Pretendo afirmar causalidad'}).check();
 await page.getByRole('button',{name:'Comprobar protocolo'}).click();
 await expect(page.getByText(/no establece causalidad/)).toBeVisible();
 await page.getByRole('button',{name:'Reiniciar ejemplo'}).click();
 await expect(page.getByRole('status')).toContainText('Aún falta revisión académica');
});
test('el LED virtual distingue un dato faltante y demuestra retención',async({page})=>{
 await page.goto('/#/herramienta/SCC-1023');
 await page.getByLabel('Lecturas en °C',{exact:true}).fill('24,23,?');
 await page.getByRole('button',{name:'Simular muestras'}).click();
 await expect(page.getByRole('status')).toContainText('sin datos, LED apagado');
 await expect(page.getByRole('row',{name:/2 23 °C Encendido/})).toBeVisible();
});
