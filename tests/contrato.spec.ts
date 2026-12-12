import {expect,test} from '@playwright/test';
test('contrato ampliado: los campos opcionales se muestran y conservan sus fuentes',async({page})=>{
 await page.goto('/#/materia/AEC-1008/unidad/3');
 await expect(page.getByText('Registrar y verificar operaciones mediante la partida doble.')).toBeVisible();
 await expect(page.getByText('3.1 · Cuenta contable',{exact:true})).toBeVisible();
 await expect(page.getByRole('link',{name:'Fuente, p. 3'}).first()).toHaveAttribute('href',/#page=3$/);
 await page.getByText('Prueba de escritorio',{exact:true}).click();
 await expect(page.getByText('Al comparar saldos: $12,000 en cada lado.')).toBeVisible();
 await page.getByText('Rúbrica',{exact:true}).click();
 await expect(page.getByText('Identifica las dos cuentas y registra lados y montos correctos.')).toBeVisible();
});
