import { expect, test } from 'vitest';
import {
  PROGRAMA_PRECARGADO,
  analizarPrograma,
  ejecutarTodo,
  estadoInicial,
  instruccionCompleta,
  paso,
} from './modelo';

test('normal: programa precargado deja R1=7, R2=5, R3=12, memoria[12]=12 y HALT', () => {
  const programa = analizarPrograma(PROGRAMA_PRECARGADO);
  const final = ejecutarTodo(estadoInicial(), programa);
  expect(final.registros).toEqual({ R1: 7, R2: 5, R3: 12 });
  expect(final.memoria[12]).toBe(12);
  expect(final.detenido).toBe(true);
  expect(final.mensaje).toContain('HALT');
  // Retroceder: el estado anterior al STORE aún no tiene el 12 en memoria[12].
  let e = estadoInicial();
  const estados = [e];
  while (!e.detenido) {
    e = paso(e, programa);
    estados.push(e);
  }
  const idxStore = estados.findIndex((s) => s.memoria[12] === 12);
  expect(estados[idxStore - 1].memoria[12]).not.toBe(12);
  expect(estados[idxStore].mensaje).toContain('memoria[12]');
});

test('límite: JZ con Z=1 toma el salto; dirección 15 válida y 16 rechazada; bucle detenido en 200', () => {
  const programa = analizarPrograma(
    ['LOADI R1, 0', 'SUB R2, R1, R1', 'JZ 4', 'LOADI R3, 9', 'HALT'].join('\n'),
  );
  const final = ejecutarTodo(estadoInicial({}), programa);
  expect(final.z).toBe(1);
  expect(final.registros.R3).toBe(0);
  expect(analizarPrograma('LOAD R1, [15]\nHALT')[0].direccion).toBe(15);
  expect(() => analizarPrograma('LOAD R1, [16]')).toThrow('0 a 15');
  const bucle = ejecutarTodo(estadoInicial({}), analizarPrograma('JMP 0'));
  expect(bucle.detenido).toBe(true);
  expect(bucle.pasos).toBe(200);
  expect(bucle.mensaje).toContain('Límite de 200 pasos');
});

test('inválida: MUL, R4 y [99] se rechazan con error específico sin tocar el estado', () => {
  expect(() => analizarPrograma('MUL R1, R2')).toThrow(
    'el repertorio didáctico admite LOAD, STORE, ADD, SUB, LOADI, JMP, JZ y HALT',
  );
  expect(() => analizarPrograma('LOAD R4, [10]')).toThrow('registro inexistente');
  expect(() => analizarPrograma('LOAD R1, [99]')).toThrow('fuera de rango');
  const antes = estadoInicial();
  const despues = instruccionCompleta(antes, analizarPrograma(PROGRAMA_PRECARGADO));
  expect(antes.registros.R1).toBe(0);
  expect(despues.registros.R1).toBe(7);
});
