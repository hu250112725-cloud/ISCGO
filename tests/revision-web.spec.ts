import {expect,test} from '@playwright/test';

for (const clave of ['AED-1285','SCC-1017']) {
  test(`${clave}: los controles caben con texto ampliado`, async ({page}) => {
    await page.setViewportSize({width:360,height:800});
    await page.goto(`/#/herramienta/${clave}`);
    const selector=page.getByRole('combobox').first();
    await expect(selector).toBeVisible();
    await page.addStyleTag({content:'html:root{font-size:125%}'});
    const opciones=await selector.locator('option').evaluateAll(nodes=>nodes.map(n=>(n as HTMLOptionElement).value));
    expect(opciones.length).toBeGreaterThan(1);
    await selector.selectOption(opciones.at(-1)!);
    await expect(selector).toHaveValue(opciones.at(-1)!);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });
}
test('el índice institucional conserva su fila sin presentarla como página PDF', async ({page}) => {
  await page.goto('/#/materia/ACA-0910');
  const fila=page.getByRole('listitem').filter({hasText:'fila 43: ACA-0910'});
  await expect(fila).toBeVisible();
  await expect(page.getByText('pp. 0, 4, 8, 43, 910',{exact:false})).toHaveCount(0);
});

test('Investigación de Operaciones abre la página del programa individual', async ({page}) => {
  await page.goto('/#/materia/SCC-1013/unidad/1');
  const cita=page.getByRole('link',{name:'Fuente, p. 6'}).first();
  await expect(cita).toHaveAttribute('href','https://st03.tepic.tecnm.mx/files/asignaturas/SCC-1013_Investigacion_de_operaciones.pdf#page=6');
});

test('Física General enlaza el programa oficial de Tepic desde la unidad', async ({page}) => {
  await page.goto('/#/materia/SCF-1006/unidad/1');
  await expect(page.getByRole('link',{name:'Fuente, p. 6'}).first()).toHaveAttribute('href','https://st03.tepic.tecnm.mx/files/asignaturas/SCF-1006_Fisica_General.pdf#page=6');
});
