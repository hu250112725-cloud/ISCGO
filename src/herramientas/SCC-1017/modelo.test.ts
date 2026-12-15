import { expect, test } from 'vitest';
import { biseccion, formatear } from './modelo';

test('normal: x³−x−2 en [1, 2], tol=0.01 → 6 iteraciones, [1.515625, 1.53125], cota 0.0078125', () => {
  const r = biseccion('cubica', '1', '2', '0.01');
  expect(r.iteraciones).toHaveLength(6);
  expect(r.intervaloFinal).toEqual({ a: 1.515625, b: 1.53125 });
  expect(r.puntoMedio).toBe(1.5234375);
  expect(formatear(r.puntoMedio)).toBe('1.5234375');
  expect(r.cota).toBe(0.0078125);
  expect(r.cota).toBeLessThanOrEqual(0.01);
  // La cota decrece a la mitad en cada fila.
  const cotas = r.iteraciones.map((i) => i.cota);
  expect(cotas).toEqual([0.25, 0.125, 0.0625, 0.03125, 0.015625, 0.0078125]);
});

test('límite: raíz en el extremo, x−2 en [2, 5] se reporta sin iteraciones', () => {
  const r = biseccion('lineal', '2', '5', '0.01');
  expect(r.tipo).toBe('raiz-en-extremo');
  expect(r.raizExacta).toBe(2);
  expect(r.iteraciones).toEqual([]);
  expect(r.mensaje).toContain('sin necesidad de iterar');
});

test('inválida: x²+1 en [−1, 1] no tiene cambio de signo y se rechaza', () => {
  expect(() => biseccion('sin-raiz', '-1', '1', '0.01')).toThrow(
    'No hay cambio de signo en [-1, 1]',
  );
});

test('inválidas: a ≥ b, tol ≤ 0 y texto no numérico se rechazan con su mensaje', () => {
  expect(() => biseccion('cubica', '2', '1', '0.01')).toThrow(
    'El extremo izquierdo debe ser menor que el derecho',
  );
  expect(() => biseccion('cubica', '1', '2', '0')).toThrow('La tolerancia debe ser positiva');
  expect(() => biseccion('cubica', '1', '2', '-0.5')).toThrow('La tolerancia debe ser positiva');
  expect(() => biseccion('cubica', 'abc', '2', '0.01')).toThrow('número finito');
});

test('catálogo: x²−2 en [1, 2] aproxima √2 y cos x − x en [0, 1] converge', () => {
  const r = biseccion('raiz2', '1', '2', '0.001');
  expect(r.puntoMedio).toBeCloseTo(Math.SQRT2, 2);
  expect(Math.abs(r.puntoMedio - Math.SQRT2)).toBeLessThanOrEqual(r.cota);
  const c = biseccion('coseno', '0', '1', '0.001');
  expect(c.puntoMedio).toBeCloseTo(0.739085, 2);
});

test('un cero numérico no se presenta como una raíz exacta', () => {
  const r = biseccion('cubica', '1.5213797068045674', '1.5213797068045678', '1e-20');
  expect(r.avisoTope).toBe(true);
  expect(r.raizExacta).toBeNull();
  expect(r.cota).toBeGreaterThan(0);
  expect(r.mensaje).toContain('No se alcanzó la tolerancia');
});
