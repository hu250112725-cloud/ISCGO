import { expect, test } from '@playwright/test';

test('piloto Muse AED-1285: ficha, unidad y visualizador en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/#/materia/AED-1285');
  await expect(page.getByRole('heading', { name: 'Fundamentos de Programación' })).toBeVisible();
  await expect(page.getByText('Pendiente de revisión cruzada')).toBeVisible();
  await page.goto('/#/herramienta/AED-1285');
  await expect(page.getByRole('heading', { name: 'Visualizador de pseudocódigo' })).toBeVisible();
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Avanzar' }).click();
  await expect(page.getByText('la salida final es 10')).toBeVisible();
  await page.getByRole('button', { name: 'Retroceder' }).click();
  await expect(page.getByRole('cell', { name: '6', exact: true })).toBeVisible();
  await page.getByLabel(/n \(entero/).fill('-3');
  await expect(page.getByRole('alert')).toContainText('mayor o igual que 0');
  await expect(page.getByRole('cell', { name: '6', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
