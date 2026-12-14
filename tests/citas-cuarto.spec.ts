import {expect,test} from '@playwright/test';

test('Fundamentos de Base de Datos enlaza las páginas del temario', async ({page}) => {
  for (const [unidad, cantidad] of [['1',7],['2',5],['3',7]] as const) {
    await page.goto(`/#/materia/AEF-1031/unidad/${unidad}`);
    await expect(page.locator('li a[href$="#page=4"]')).toHaveCount(cantidad);
  }
  await page.goto('/#/materia/AEF-1031/unidad/4');
  await expect(page.locator('li a[href$="#page=4"]')).toHaveCount(6);
  const otras=page.locator('li').filter({hasText:/^4\.7\b/}).locator('a[href$="#page=5"]');
  await expect(otras).toHaveCount(1);
});

test('Principios Eléctricos conserva 2.1 en la p. 5 y enlaza la p. 6 para los demás', async ({page}) => {
  await page.goto('/#/materia/SCD-1018/unidad/2');
  await expect(page.locator('li').filter({hasText:/^2\.1(?!\.)/}).locator('a[href$="#page=5"]')).toHaveCount(1);
  await expect(page.locator('li a[href$="#page=5"]')).toHaveCount(1);
  await expect(page.locator('li a[href$="#page=6"]')).toHaveCount(7);
});
