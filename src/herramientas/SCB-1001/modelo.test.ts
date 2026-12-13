import { expect, test } from 'vitest';
import {
  aplicarCambioGuiado,
  estadoBase,
  estadoPrecargado,
  respaldoIncremental,
  restaurar,
  simularFalla,
  verificarIntegridad,
} from './modelo';

test('normal: restaurar a T1 (B0+B1) tras la falla deja 3 registros, Mouse 24, sin Cable', () => {
  let e = estadoPrecargado(); // T0 con B0
  e = aplicarCambioGuiado(e); // T1 venta Mouse 24
  e = respaldoIncremental(e); // B1
  e = aplicarCambioGuiado(e); // T2 Monitor 6 y alta Cable
  e = simularFalla(e); // T3
  e = restaurar(e, 'B1');
  expect(e.registros).toHaveLength(3);
  expect(e.registros.find((r) => r.producto === 'Mouse')?.existencias).toBe(24);
  expect(e.registros.find((r) => r.producto === 'Monitor')?.existencias).toBe(4);
  expect(e.registros.some((r) => r.producto === 'Cable')).toBe(false);
  expect(e.mensaje).toContain('Se perdieron los cambios posteriores');
  expect(e.mensaje).toContain('T2');
  const integridad = verificarIntegridad(e);
  expect(integridad.ok).toBe(true);
  expect(integridad.conteo).toBe(3);
  expect(integridad.suma).toBe(38);
});

test('límite: restaurar al más reciente sin cambios posteriores no pierde nada; incremental vacío', () => {
  let e = estadoPrecargado();
  e = respaldoIncremental(e); // sin cambios desde B0: vacío
  expect(e.respaldos[1].vacio).toBe(true);
  const restaurado = restaurar(e, 'B1');
  expect(restaurado.registros).toEqual(e.registros);
  expect(restaurado.mensaje).toContain('No se perdió ningún cambio');
});

test('inválida: restaurar sin respaldo e incremental sin completo se rechazan sin cambiar el estado', () => {
  const sinRespaldo = estadoBase();
  expect(() => restaurar(sinRespaldo, 'B0')).toThrow('primero toma un respaldo');
  expect(() => respaldoIncremental(sinRespaldo)).toThrow('sin respaldo completo previo');
  expect(sinRespaldo.registros).toHaveLength(3);
  expect(sinRespaldo.respaldos).toHaveLength(0);
});
