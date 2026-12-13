import { expect, test } from 'vitest';
import { analizar, DATOS_EJEMPLO, histogramaPorClases, medidas, parsearDatos } from './modelo';

const cerca = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(0.005);

test('normal: el ejemplo precargado reproduce tabla y medidas', () => {
  const r = analizar(DATOS_EJEMPLO, { tipo: 'ancho', ancho: '10', origen: '110' });
  expect(r.histograma.clases.map((c) => c.frecuencia)).toEqual([1, 2, 3, 3, 2, 1]);
  expect(r.histograma.clases.map((c) => c.puntoMedio)).toEqual([115, 125, 135, 145, 155, 165]);
  expect(r.histograma.clases.map((c) => Number(c.relativa.toFixed(3))))
    .toEqual([0.083, 0.167, 0.25, 0.25, 0.167, 0.083]);
  expect(r.histograma.clases.at(-1)).toMatchObject({ desde: 160, hasta: 170, ultima: true });
  cerca(r.medidas.media, 139.58);
  expect(r.medidas.mediana).toBe(139);
  expect(r.medidas.modas).toEqual([]); // sin moda
  expect(r.medidas.rango).toBe(50);
  cerca(r.medidas.varianzaPoblacional, 176.08);
  cerca(r.medidas.desviacionPoblacional, 13.27);
  cerca(r.medidas.varianzaMuestral ?? NaN, 192.08);
  cerca(r.medidas.desviacionMuestral ?? NaN, 13.86);
  cerca(r.medidas.razon ?? NaN, 12 / 11);
  // Media agrupada: (115+250+405+435+310+165)/12 = 1680/12 = 140.00.
  cerca(r.histograma.mediaAgrupada, 140);
  expect(r.interpretacion).toContain('9.1 % mayor');
});

test('límite: n = 1 y datos constantes', () => {
  const uno = analizar('140', { tipo: 'ancho', ancho: '10', origen: '140' });
  expect(uno.medidas.media).toBe(140);
  expect(uno.medidas.mediana).toBe(140);
  expect(uno.medidas.varianzaPoblacional).toBe(0);
  expect(uno.medidas.varianzaMuestral).toBeNull(); // no definida, nunca 0 ni NaN
  const constantes = analizar('7, 7, 7', { tipo: 'clases', clases: '5', origen: '7' });
  expect(constantes.medidas.varianzaPoblacional).toBe(0);
  expect(constantes.medidas.varianzaMuestral).toBe(0);
  expect(constantes.histograma.clases).toHaveLength(1);
  expect(constantes.histograma.clases[0].frecuencia).toBe(3);
});

test('inválida: token no numérico, vacío, clases y ancho rechazados', () => {
  expect(() => parsearDatos('10, abc, 12')).toThrow('«abc» no es un número (posición 2)');
  expect(() => parsearDatos('')).toThrow('Escribe al menos un número');
  expect(() => analizar(DATOS_EJEMPLO, { tipo: 'clases', clases: '0', origen: '110' }))
    .toThrow('entre 1 y 20');
  expect(() => analizar(DATOS_EJEMPLO, { tipo: 'ancho', ancho: '-5', origen: '110' }))
    .toThrow('mayor que cero');
  expect(() => parsearDatos(Array(201).fill('1').join(','))).toThrow('máximo es 200');
  expect(() => analizar(DATOS_EJEMPLO, { tipo: 'ancho', ancho: '0.5', origen: '110' }))
    .toThrow('máximo es 50');
});

test('extra: 3 clases reagrupan sin perder datos y la razón se mantiene', () => {
  const datos = parsearDatos(DATOS_EJEMPLO);
  const h = histogramaPorClases(datos, 3, 110);
  expect(h.clases).toHaveLength(3);
  expect(h.clases.reduce((a, c) => a + c.frecuencia, 0)).toBe(12);
  const m = medidas(datos);
  cerca((m.varianzaMuestral ?? 0) / m.varianzaPoblacional, 12 / 11);
});
