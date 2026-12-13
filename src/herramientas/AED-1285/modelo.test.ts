import { expect, test } from 'vitest';
import { acumulados, generarTraza } from './modelo';

test('normal: suma de 1 a 4 acumula 0, 1, 3, 6 y 10', () => {
  const pasos = generarTraza('suma', { n: '4' });
  expect(acumulados(pasos)).toEqual([0, 1, 3, 6, 10]);
  expect(pasos.at(-1)?.variables.suma).toBe(10);
});

test('límite: con n = 0 el ciclo no se ejecuta y suma queda en 0', () => {
  const pasos = generarTraza('suma', { n: '0' });
  expect(pasos.at(-1)?.variables.suma).toBe(0);
  expect(pasos.at(-1)?.explicacion).toContain('no se ejecuta');
});

test('retroceso: el paso anterior a 10 recupera suma = 6 con i = 3', () => {
  const pasos = generarTraza('suma', { n: '4' });
  expect(pasos.at(-1)?.variables).toMatchObject({ i: 4, suma: 10 });
  expect(pasos[pasos.length - 2].variables).toMatchObject({ i: 3, suma: 6 });
});

test('inválidas: negativo, fraccionario y vacío dan errores específicos', () => {
  expect(() => generarTraza('suma', { n: '-3' })).toThrow('mayor o igual que 0');
  expect(() => generarTraza('suma', { n: '2.5' })).toThrow('entero, sin decimales');
  expect(() => generarTraza('suma', { n: '' })).toThrow('Escribe un valor para n');
  expect(() => generarTraza('suma', { n: '51' })).toThrow('menor o igual que 50');
});

test('decisiones: par/impar y mayor de dos, incluido el empate', () => {
  expect(generarTraza('par-impar', { n: '7' }).at(-1)?.variables.salida).toBe('impar');
  expect(generarTraza('par-impar', { n: '8' }).at(-1)?.variables.salida).toBe('par');
  expect(generarTraza('mayor', { a: '3', b: '9' }).at(-1)?.variables.mayor).toBe(9);
  expect(generarTraza('mayor', { a: '5', b: '5' }).at(-1)?.variables.mayor).toBe(5);
});
