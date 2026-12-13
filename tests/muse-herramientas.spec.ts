import { expect, test } from '@playwright/test';

const CLAVES = [
  'AED-1285', 'AEF-1041', 'ACC-0906', 'AED-1286', 'AEC-1058', 'AEF-1052',
  'AED-1026', 'SCC-1013', 'SCF-1006', 'SCC-1017', 'AEF-1031', 'SCD-1018',
  'AEC-1034', 'SCA-1025', 'SCD-1003', 'SCD-1021', 'SCB-1001', 'SCC-1014',
  'SCD-1004', 'SCG-1009', 'SCC-1019', 'ACA-0910', 'SCC-1012',
];

for (const clave of CLAVES) {
  test(`herramienta Muse ${clave} carga en móvil sin desbordar`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(`/#/herramienta/${clave}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('Herramienta en preparación')).toHaveCount(0);
    await expect(page.getByText('No se pudo cargar la herramienta')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });
  test(`ficha Muse ${clave} carga con unidades en borrador`, async ({ page }) => {
    await page.goto(`/#/materia/${clave}`);
    await expect(page.getByText('Pendiente de revisión cruzada')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Unidades' })).toBeVisible();
  });
}
