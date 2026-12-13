import { expect, test } from 'vitest';
import { simular } from './modelo';

test('normal: precargado x₀=0, v₀=2, a=1.5, t=4 → x=20 m, v=8 m/s, área v-t = 20 m', () => {
  const r = simular({ x0: '0', v0: '2', a: '1.5', tMax: '4' });
  expect(r.filas.map((f) => f.t)).toEqual([0, 1, 2, 3, 4]);
  expect(r.filas.map((f) => f.x)).toEqual([0, 2.75, 7, 12.75, 20]);
  expect(r.filas.map((f) => f.v)).toEqual([2, 3.5, 5, 6.5, 8]);
  expect(r.xFinal).toBe(20);
  expect(r.vFinal).toBe(8);
  expect(r.areaVt).toBe(20);
  expect(r.desplazamiento).toBe(20);
});

test('límite a=0 (MRU): x₀=5, v₀=3, a=0, t=4 → x=17 m, v=3 m/s constante', () => {
  const r = simular({ x0: '5', v0: '3', a: '0', tMax: '4' });
  expect(r.xFinal).toBe(17);
  expect(r.filas.every((f) => f.v === 3)).toBe(true);
  expect(r.interpretacion.join(' ')).toContain('uniforme');
});

test('límite t=0: devuelve el estado inicial sin avanzar', () => {
  const r = simular({ x0: '5', v0: '3', a: '2', tMax: '0' });
  expect(r.filas).toEqual([{ t: 0, x: 5, v: 3 }]);
  expect(r.desplazamiento).toBe(0);
});

test('límite frenado: v₀=6, a=−2, t=4 se detiene en t=3 s y retrocede; x=8 m, v=−2 m/s', () => {
  const r = simular({ x0: '0', v0: '6', a: '-2', tMax: '4' });
  expect(r.tiempoDetencion).toBe(3);
  expect(r.xFinal).toBe(8);
  expect(r.vFinal).toBe(-2);
  expect(r.interpretacion.join(' ')).toContain('cambia de sentido');
});

test('inválidas: t negativo, v₀ no numérico y fuera de rango dan error específico', () => {
  expect(() => simular({ x0: '0', v0: '2', a: '1', tMax: '-1' })).toThrow(
    'El tiempo no puede ser negativo',
  );
  expect(() => simular({ x0: '0', v0: 'abc', a: '1', tMax: '4' })).toThrow(
    'número finito en v₀ (m/s), por ejemplo 2.5',
  );
  expect(() => simular({ x0: '0', v0: '2', a: '1', tMax: '61' })).toThrow(
    'entre 0 y 60 s',
  );
  expect(() => simular({ x0: '0', v0: '200', a: '1', tMax: '4' })).toThrow(
    'v₀ debe estar entre -100 y 100 m/s',
  );
  expect(() => simular({ x0: '0', v0: '2', a: '51', tMax: '4' })).toThrow(
    'a debe estar entre -50 y 50 m/s²',
  );
});
