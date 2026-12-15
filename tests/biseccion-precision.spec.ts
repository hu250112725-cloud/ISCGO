import { expect, test } from '@playwright/test';

for (const tol of ['0.01', '1e-8', '1e-12']) {
  test(`la aproximación que se muestra cumple la cota (tol=${tol})`, async ({ page }) => {
    await page.goto('/#/herramienta/SCC-1017');
    await page.getByLabel('Tolerancia de la cota', { exact: false }).fill(tol);
    await page.getByRole('button', { name: 'Completar' }).click();
    const resumen = await page.getByText(/la aproximación es el punto medio/).innerText();
    const datos = resumen.match(/\[([^,]+), ([^\]]+)\].*punto medio (\S+) y .*garantizada (\S+) ≤ (\S+)\./);
    expect(datos).not.toBeNull();
    const [a, b, m, cota, tolerancia] = datos!.slice(1).map(Number);
    const raiz = 1.5213797068045676;
    expect(a).toBeLessThan(b);
    expect(a).toBeLessThanOrEqual(raiz);
    expect(b).toBeGreaterThanOrEqual(raiz);
    expect(cota).toBeGreaterThan(0);
    expect(Math.max(m - a, b - m, Math.abs(raiz - m))).toBeLessThanOrEqual(cota);
    expect(cota).toBeLessThanOrEqual(tolerancia);
    expect(tolerancia).toBe(Number(tol));
  });
}

test('un intervalo que ya cumple muestra el resultado sin pedir otro paso', async ({ page }) => {
  await page.goto('/#/herramienta/SCC-1017');
  await page.getByLabel('Tolerancia de la cota', { exact: false }).fill('0.5');
  await expect(page.getByRole('button', { name: 'Completar' })).toBeDisabled();
  await expect(page.getByText(/El intervalo inicial ya cumple la tolerancia/)).toBeVisible();
});
