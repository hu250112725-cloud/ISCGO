import { expect, test } from 'vitest';
import { comparar, normalizarFase, valorEn } from './modelo';

const A = { amplitud: '1', frecuencia: '1000', fase: '0' };
const B = { amplitud: '2', frecuencia: '2000', fase: '0' };

test('normal: A 1 V/1000 Hz y B 2 V/2000 Hz → T 1 y 0.5 ms, λ ≈ 300 y 150 km', () => {
  const r = comparar(A, B);
  expect(r.ondaA.periodoMs).toBe(1);
  expect(r.ondaB.periodoMs).toBe(0.5);
  expect(r.ondaA.lambdaKm).toBeCloseTo(300);
  expect(r.ondaB.lambdaKm).toBeCloseTo(150);
  expect(r.ventanaMs).toBe(2);
  expect(r.filas).toHaveLength(17);
  expect(r.filas[1].tMs).toBeCloseTo(0.125);
  // En t = 0.25 ms, A está en su pico (1 V) y B cruza por cero (0 V).
  expect(valorEn(r.ondaA, 0.25)).toBeCloseTo(1);
  expect(valorEn(r.ondaB, 0.25)).toBeCloseTo(0);
  expect(r.interpretacion.join(' ')).toContain('doble de amplitud y el doble de frecuencia');
});

test('límite: fases 0° y 180° con igual amplitud/frecuencia son ondas opuestas', () => {
  const r = comparar(A, { amplitud: '1', frecuencia: '1000', fase: '180' });
  expect(r.interpretacion.join(' ')).toContain('se cancelarían al sumarse');
  for (const fila of r.filas) {
    expect(fila.a + fila.b).toBeCloseTo(0);
  }
});

test('límite: frecuencia máxima 10 000 Hz → T = 0.1 ms y λ = 30 km sin romper la tabla', () => {
  const r = comparar(A, { amplitud: '1', frecuencia: '10000', fase: '0' });
  expect(r.ondaB.periodoMs).toBeCloseTo(0.1);
  expect(r.ondaB.lambdaKm).toBeCloseTo(30);
  expect(r.filas).toHaveLength(17);
});

test('fase fuera de rango se normaliza con aviso: 270° → −90°', () => {
  expect(normalizarFase(270)).toBe(-90);
  const r = comparar({ ...A, fase: '270' }, B);
  expect(r.ondaA.fase).toBe(-90);
  expect(r.avisos.join(' ')).toContain('se normalizó a -90°');
});

test('inválidas: frecuencia 0, texto, amplitud negativa o 0 dan error específico', () => {
  expect(() => comparar({ ...A, frecuencia: '0' }, B)).toThrow(
    'La frecuencia de la onda A debe estar entre 100 y 10 000 Hz',
  );
  expect(() => comparar(A, { ...B, frecuencia: 'abc' })).toThrow(
    'número válido en la frecuencia de la onda B (Hz), por ejemplo «1500»',
  );
  expect(() => comparar({ ...A, amplitud: '-1' }, B)).toThrow(
    'equivale a una fase de 180°',
  );
  expect(() => comparar({ ...A, amplitud: '0' }, B)).toThrow('no hay onda que comparar');
  expect(() => comparar({ ...A, amplitud: '6' }, B)).toThrow('entre 0.1 y 5 V');
});
