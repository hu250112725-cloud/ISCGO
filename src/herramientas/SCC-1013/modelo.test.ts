import { expect, test } from 'vitest';
import { parseNumero, resolver } from './modelo';

test('normal: ejemplo precargado, óptimo único (1, 3) con Z = 9 y 4 vértices', () => {
  const r = resolver('maximizar', 3, 2, [
    { a: 1, b: 1, relacion: '<=', rhs: 4 },
    { a: 2, b: 1, relacion: '<=', rhs: 5 },
  ]);
  expect(r.estado).toBe('optimo-unico');
  expect(r.vertices.map((v) => [v.x, v.y, v.z])).toEqual([
    [0, 0, 0],
    [2.5, 0, 7.5],
    [1, 3, 9],
    [0, 4, 8],
  ]);
  expect(r.optimo).toMatchObject({ x: 1, y: 3, z: 9 });
  expect(r.optimo?.activas).toEqual(['restricción 1', 'restricción 2']);
  expect(r.optimo?.holguras.map((h) => h.holgura)).toEqual([0, 0]);
});

test('límite: óptimos múltiples, maximizar x + y con x + y ≤ 4 da Z = 4 en la arista', () => {
  const r = resolver('maximizar', 1, 1, [{ a: 1, b: 1, relacion: '<=', rhs: 4 }]);
  expect(r.estado).toBe('optimos-multiples');
  expect(r.vertices.filter((v) => v.optimo).map((v) => [v.x, v.y])).toEqual(
    expect.arrayContaining([
      [4, 0],
      [0, 4],
    ]),
  );
  expect(r.mensaje).toContain('arista');
});

test('límite: infactible, x + y ≤ 1 y x + y ≥ 3 se contradicen', () => {
  const r = resolver('maximizar', 1, 1, [
    { a: 1, b: 1, relacion: '<=', rhs: 1 },
    { a: 1, b: 1, relacion: '>=', rhs: 3 },
  ]);
  expect(r.estado).toBe('infactible');
  expect(r.vertices).toEqual([]);
  expect(r.mensaje).toContain('restricciones 1 y 2');
});

test('límite: no acotado, maximizar x + y con x − y ≤ 1, dirección (1, 1)', () => {
  const r = resolver('maximizar', 1, 1, [{ a: 1, b: -1, relacion: '<=', rhs: 1 }]);
  expect(r.estado).toBe('no-acotado');
  expect(r.direccionMejora).toEqual({ x: 1, y: 1 });
  expect(r.optimo).toBeNull();
});

test('minimización con ≥: 0.5x + 0.3y con 10x + 10y ≥ 90 y 15x + 10y ≥ 90 → (0, 9), Z = 2.7', () => {
  const r = resolver('minimizar', 0.5, 0.3, [
    { a: 10, b: 10, relacion: '>=', rhs: 90 },
    { a: 15, b: 10, relacion: '>=', rhs: 90 },
  ]);
  expect(r.estado).toBe('optimo-unico');
  expect(r.optimo?.x).toBeCloseTo(0);
  expect(r.optimo?.y).toBeCloseTo(9);
  expect(r.optimo?.z).toBeCloseTo(2.7);
});

test('inválida: 0x + 0y ≤ −1 se diagnostica infactible; 0x + 0y ≤ 5 es redundante', () => {
  expect(() =>
    resolver('maximizar', 1, 1, [{ a: 0, b: 0, relacion: '<=', rhs: -1 }]),
  ).toThrow('infactible');
  const r = resolver('maximizar', 1, 1, [
    { a: 0, b: 0, relacion: '<=', rhs: 5 },
    { a: 1, b: 1, relacion: '<=', rhs: 4 },
  ]);
  expect(r.avisos.join(' ')).toContain('redundante');
});

test('inválida: parser rechaza texto y fuera de rango, acepta coma decimal', () => {
  expect(parseNumero('2,5', 'c₁')).toBe(2.5);
  expect(() => parseNumero('', 'c₁')).toThrow('c₁ no es un número válido');
  expect(() => parseNumero('abc', 'c₂')).toThrow('c₂ no es un número válido');
  expect(() => parseNumero('1001', 'c₁')).toThrow('entre −1000 y 1000');
});
