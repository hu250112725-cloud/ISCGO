import { expect, test } from 'vitest';
import { balancear, ErrorQuimica } from './modelo';

const coeficientes = (texto: string) =>
  balancear(texto).especies.map((e) => e.coeficienteMinimo);

function codigo(texto: string): string {
  try {
    balancear(texto);
    return 'sin-error';
  } catch (e) {
    return e instanceof ErrorQuimica ? e.codigo : 'otro';
  }
}

test('normal: CH4 + O2 -> CO2 + H2O da 1, 2, 1, 2 con conteos iguales', () => {
  const r = balancear('CH4 + O2 -> CO2 + H2O');
  expect(coeficientes('CH4 + O2 -> CO2 + H2O')).toEqual([1, 2, 1, 2]);
  expect(r.ecuacionBalanceada).toBe('CH4 + 2 O2 -> CO2 + 2 H2O');
  const porElemento = Object.fromEntries(r.conteos.map((c) => [c.elemento, c]));
  expect(porElemento.C).toMatchObject({ finalReactivos: 1, finalProductos: 1 });
  expect(porElemento.H).toMatchObject({ finalReactivos: 4, finalProductos: 4 });
  // Sin balancear: O en reactivos 2 frente a productos 3 (CO2 aporta 2 y H2O 1); tras balancear, 4 = 4.
  expect(porElemento.O).toMatchObject({
    propuestaReactivos: 2, propuestaProductos: 3, finalReactivos: 4, finalProductos: 4,
  });
  expect(r.propuestaBalanceada).toBe(false);
});

test('normal con paréntesis y con coeficientes mayores', () => {
  expect(coeficientes('Ca(OH)2 + HCl -> CaCl2 + H2O')).toEqual([1, 2, 1, 2]);
  const r = balancear('Ca(OH)2 + HCl -> CaCl2 + H2O');
  const porElemento = Object.fromEntries(r.conteos.map((c) => [c.elemento, c]));
  expect(porElemento.Ca.finalReactivos).toBe(1);
  expect(porElemento.O.finalReactivos).toBe(2);
  expect(porElemento.H.finalReactivos).toBe(4);
  expect(porElemento.Cl.finalReactivos).toBe(2);
  expect(coeficientes('Fe + O2 -> Fe2O3')).toEqual([4, 3, 2]);
  expect(balancear('Fe + O2 -> Fe2O3').ecuacionBalanceada).toBe('4 Fe + 3 O2 -> 2 Fe2O3');
});

test('límite: propuesta balanceada no mínima se reconoce y se reduce', () => {
  const r = balancear('2 CH4 + 4 O2 -> 2 CO2 + 4 H2O');
  expect(r.propuestaBalanceada).toBe(true);
  expect(r.propuestaEsMinima).toBe(false);
  expect(r.factorPropuesta).toBe(2);
  expect(r.especies.map((e) => e.coeficienteMinimo)).toEqual([1, 2, 1, 2]);
  const minima = balancear('CH4 + 2 O2 -> CO2 + 2 H2O');
  expect(minima.propuestaEsMinima).toBe(true);
  // Flechas alternativas normalizadas.
  expect(coeficientes('CH4 + O2 → CO2 + H2O')).toEqual([1, 2, 1, 2]);
  expect(coeficientes('CH4 + O2 = CO2 + H2O')).toEqual([1, 2, 1, 2]);
});

test('límite: H2 -> H2O se rechaza porque el oxígeno está solo en productos', () => {
  expect(codigo('H2 -> H2O')).toBe('elemento_un_lado');
  expect(() => balancear('H2 -> H2O')).toThrow('elemento O aparece solo en productos');
});

test('inválidas: símbolo desconocido, paréntesis sin cerrar y subíndice cero', () => {
  expect(codigo('Xx + O2 -> XxO')).toBe('simbolo_desconocido');
  expect(() => balancear('Xx + O2 -> XxO')).toThrow('«Xx»');
  expect(codigo('Ca(OH2 + HCl -> CaCl2 + H2O')).toBe('parentesis_sin_cerrar');
  expect(codigo('H0 + O2 -> H2O')).toBe('subindice_cero');
  expect(codigo('CH4 + O2')).toBe('flecha_ausente');
  expect(codigo('CH4 -> O2 -> CO2')).toBe('flecha_repetida');
  expect(codigo('CH4 + -> CO2')).toBe('especie_vacia');
  expect(codigo('H2(s) + O2 -> H2O')).toBe('estados_no_aceptados');
  expect(codigo('Na^+ + Cl^- -> NaCl')).toBe('cargas_no_aceptadas');
});
