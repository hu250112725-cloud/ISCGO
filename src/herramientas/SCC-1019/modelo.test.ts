import { expect, test } from 'vitest';
import { generarTraza, parseLista } from './modelo';

test('normal: suma [3,5,2] baja a suma [] y retorna 0, 2, 7, 10', () => {
  const traza = generarTraza('suma', '3, 5, 2');
  expect(traza.resultado).toBe('10');
  expect(traza.pasos.filter((p) => p.tipo === 'llamada').map((p) => p.llamada)).toEqual([
    'suma [3,5,2]',
    'suma [5,2]',
    'suma [2]',
    'suma []',
  ]);
  expect(traza.pasos.filter((p) => p.tipo === 'retorno').map((p) => p.retorno)).toEqual([
    '0',
    '2',
    '7',
    '10',
  ]);
});

test('límite: suma [] = 0 y lista de 8 elementos dentro de la profundidad 9', () => {
  expect(generarTraza('suma', '').resultado).toBe('0');
  expect(generarTraza('suma', '[]').resultado).toBe('0');
  const ocho = generarTraza('longitud', '1,2,3,4,5,6,7,8');
  expect(ocho.resultado).toBe('8');
  expect(ocho.pasos.filter((p) => p.tipo === 'llamada')).toHaveLength(9);
  expect(generarTraza('reversa', '3, 5, 2').resultado).toBe('[2,5,3]');
  expect(generarTraza('mapDoble', '3, 5, 2').resultado).toBe('[6,10,4]');
  expect(generarTraza('producto', '').resultado).toBe('1');
});

test('inválida: elemento no entero, lista de 9 y valor fuera de rango rechazados', () => {
  expect(() => generarTraza('suma', '3, a')).toThrow('no es un entero');
  expect(() => generarTraza('suma', '1,2,3,4,5,6,7,8,9')).toThrow('el máximo es 8');
  expect(() => parseLista('100')).toThrow('fuera del rango');
  expect(() => generarTraza('factorial', '3')).toThrow('repertorio cerrado');
});
