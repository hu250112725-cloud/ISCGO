import {expect,test} from '@playwright/test';

for (const width of [360, 1440]) {
  test(`la retícula reúne las 46 fichas de ambas entregas a ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:850});
    await page.goto('/#/');
    const catalogo=page.getByRole('main').locator('.materias');
    await expect(catalogo.getByRole('link')).toHaveCount(46);
    await expect(catalogo.getByText('Ficha disponible',{exact:false})).toHaveCount(46);
    for(const [clave,nombre] of [['AEC-1008','Contabilidad Financiera'],['SCC-1012','Inteligencia Artificial']]) {
      await page.getByRole('searchbox').fill(clave);
      await expect(catalogo.getByRole('link')).toHaveCount(1);
      await catalogo.getByRole('link',{name:nombre}).click();
      await expect(page.getByRole('heading',{name:'Unidades'})).toBeVisible();
      await expect(page.getByText('Pendiente de revisión cruzada',{exact:false})).toBeVisible();
      await expect(page.locator(`a[href="#/herramienta/${clave}"]`)).toBeVisible();
      await page.getByRole('link',{name:'Retícula'}).click();
      await expect(page.getByRole('main')).toBeFocused();
    }
    await page.getByRole('searchbox').press('Control+a');
    await page.getByRole('searchbox').press('Backspace');
    await expect(page.getByRole('searchbox')).toHaveValue('');
    await expect(catalogo.getByRole('link')).toHaveCount(46);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
