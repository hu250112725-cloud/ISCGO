import { expect, test } from 'vitest';
import { crearInstancia, ejemploPrecargado, invocar, MAX_INSTANCIAS } from './modelo';

test('normal: depositar 200 en cuentaA (500) da 700 y cuentaB sigue en 50', () => {
  const r = invocar(ejemploPrecargado(), 'cuentaA', 'depositar', '200');
  expect(r.aceptado).toBe(true);
  expect(r.estado.instancias.find((i) => i.id === 'cuentaA')?.saldo).toBe(700);
  expect(r.estado.instancias.find((i) => i.id === 'cuentaB')?.saldo).toBe(50);
  expect(r.estado.historial.at(-1)).toMatchObject({ antes: 500, despues: 700, aceptado: true });
});

test('límite: retirar exactamente el saldo (700) deja 0 y se acepta', () => {
  const con700 = invocar(ejemploPrecargado(), 'cuentaA', 'depositar', '200').estado;
  const r = invocar(con700, 'cuentaA', 'retirar', '700');
  expect(r.aceptado).toBe(true);
  expect(r.estado.instancias[0].saldo).toBe(0);
});

test('inválida: retirar 900 con 700 se rechaza y el saldo se conserva', () => {
  const con700 = invocar(ejemploPrecargado(), 'cuentaA', 'depositar', '200').estado;
  const r = invocar(con700, 'cuentaA', 'retirar', '900');
  expect(r.aceptado).toBe(false);
  expect(r.mensaje).toContain('saldo insuficiente: tienes 700 y pediste 900');
  expect(r.estado.instancias[0].saldo).toBe(700);
  expect(invocar(con700, 'cuentaA', 'depositar', '-5').mensaje).toContain('mayor que cero');
  expect(invocar(con700, 'cuentaA', 'depositar', '').aceptado).toBe(false);
  expect(invocar(con700, 'cuentaA', 'depositar', 'abc').mensaje).toContain('no es un monto válido');
});

test('crear instancias: saldo inicial negativo se rechaza y hay límite de 6', () => {
  const base = ejemploPrecargado();
  const negativa = crearInstancia(base, '-10');
  expect(negativa.aceptado).toBe(false);
  expect(negativa.estado.instancias).toHaveLength(2);
  let estado = base;
  for (let i = 0; i < MAX_INSTANCIAS - 2; i++) estado = crearInstancia(estado, '0').estado;
  expect(estado.instancias).toHaveLength(MAX_INSTANCIAS);
  const extra = crearInstancia(estado, '10');
  expect(extra.aceptado).toBe(false);
  expect(extra.mensaje).toContain('Límite alcanzado');
  // Reiniciar = ejemplo precargado: dos instancias y sin historial.
  expect(ejemploPrecargado().instancias.map((i) => i.saldo)).toEqual([500, 50]);
  expect(ejemploPrecargado().historial).toEqual([]);
});

test('consultarSaldo no cambia el estado', () => {
  const r = invocar(ejemploPrecargado(), 'cuentaB', 'consultarSaldo');
  expect(r.aceptado).toBe(true);
  expect(r.estado.instancias[1].saldo).toBe(50);
  expect(r.mensaje).toContain('devuelve 50');
});
