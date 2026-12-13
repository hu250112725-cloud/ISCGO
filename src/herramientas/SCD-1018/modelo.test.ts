import { expect, test } from 'vitest';
import { evaluarCircuito } from './modelo';
import type { Compuerta } from './modelo';

const precargado: Compuerta[] = [
  { tipo: 'AND', entrada1: 'A', entrada2: 'B' },
  { tipo: 'NOT', entrada1: 'C', entrada2: 'sin-conectar' },
  { tipo: 'XOR', entrada1: 'G1', entrada2: 'G2' },
];

test('normal: F = XOR(AND(A,B), NOT(C)) con A=1, B=1, C=0 da F=0; con C=1 da F=1', () => {
  const r = evaluarCircuito(precargado, 'G3', { A: 1, B: 1, C: 0 });
  expect(r.salida).toBe(0);
  expect(r.explicacion).toContain('AND(A=1, B=1)=1');
  expect(r.explicacion).toContain('NOT(C=0)=1');
  expect(r.explicacion).toContain('XOR(G1=1, G2=1)=0');
  const conC1 = evaluarCircuito(precargado, 'G3', { A: 1, B: 1, C: 1 });
  expect(conC1.salida).toBe(1);
  expect(conC1.explicacion).toContain('NOT(C=1)=0');
});

test('límite: tabla completa de 8 filas F = 1,0,1,0,1,0,0,1 para ABC = 000…111', () => {
  const r = evaluarCircuito(precargado, 'G3', { A: 1, B: 1, C: 0 });
  expect(r.tabla.map((f) => `${f.a}${f.b}${f.c}`)).toEqual([
    '000',
    '001',
    '010',
    '011',
    '100',
    '101',
    '110',
    '111',
  ]);
  expect(r.tabla.map((f) => f.f)).toEqual([1, 0, 1, 0, 1, 0, 0, 1]);
});

test('límite: circuito de una sola compuerta NOT también funciona', () => {
  const circuito: Compuerta[] = [{ tipo: 'NOT', entrada1: 'A', entrada2: 'sin-conectar' }];
  expect(evaluarCircuito(circuito, 'G1', { A: 0, B: 0, C: 0 }).salida).toBe(1);
  expect(evaluarCircuito(circuito, 'G1', { A: 1, B: 0, C: 0 }).salida).toBe(0);
});

test('inválida: terminal de la XOR sin conectar da error que nombra compuerta y terminal', () => {
  const circuito: Compuerta[] = [
    { tipo: 'AND', entrada1: 'A', entrada2: 'B' },
    { tipo: 'NOT', entrada1: 'C', entrada2: 'sin-conectar' },
    { tipo: 'XOR', entrada1: 'G1', entrada2: 'sin-conectar' },
  ];
  expect(() => evaluarCircuito(circuito, 'G3', { A: 1, B: 1, C: 0 })).toThrow(
    'terminal 2 de la compuerta G3 (XOR) está «sin conectar»',
  );
});

test('inválida: ciclo (compuerta alimentada por sí misma) se rechaza como secuencial', () => {
  const circuito: Compuerta[] = [{ tipo: 'AND', entrada1: 'G1', entrada2: 'A' }];
  expect(() => evaluarCircuito(circuito, 'G1', { A: 1, B: 0, C: 0 })).toThrow(
    'lógica secuencial',
  );
  const mutuo: Compuerta[] = [
    { tipo: 'AND', entrada1: 'G2', entrada2: 'A' },
    { tipo: 'OR', entrada1: 'G1', entrada2: 'B' },
  ];
  expect(() => evaluarCircuito(mutuo, 'G1', { A: 1, B: 0, C: 0 })).toThrow('Ciclo detectado');
});

test('inválidas: NOT con dos terminales, salida sin asignar y más de 4 compuertas', () => {
  expect(() =>
    evaluarCircuito([{ tipo: 'NOT', entrada1: 'A', entrada2: 'B' }], 'G1', {
      A: 1,
      B: 0,
      C: 0,
    }),
  ).toThrow('solo usa un terminal');
  expect(() => evaluarCircuito(precargado, 'sin-asignar', { A: 1, B: 1, C: 0 })).toThrow(
    'Salida sin compuerta asignada',
  );
  const cinco: Compuerta[] = Array.from({ length: 5 }, () => ({
    tipo: 'AND' as const,
    entrada1: 'A' as const,
    entrada2: 'B' as const,
  }));
  expect(() => evaluarCircuito(cinco, 'G1', { A: 1, B: 1, C: 0 })).toThrow(
    'máximo 4 compuertas',
  );
});
