import { expect, test } from 'vitest';
import { CONFIG_INICIAL, simular } from './modelo';

test('normal: A→B llega en 5 saltos con TTL 64→62 (solo decrementan los routers)', () => {
  const r = simular(CONFIG_INICIAL);
  expect(r.entregado).toBe(true);
  expect(r.saltos).toHaveLength(5);
  expect(r.saltos.map((s) => s.nodo)).toEqual(['SW1', 'R1', 'R2', 'SW2', 'B']);
  expect(r.saltos.map((s) => s.decision)).toEqual([
    'reenvía',
    'reenvía',
    'reenvía',
    'reenvía',
    'entrega',
  ]);
  expect(r.saltos[1]).toMatchObject({ ttlAntes: 64, ttlDespues: 63 });
  expect(r.saltos[2]).toMatchObject({ ttlAntes: 63, ttlDespues: 62 });
  expect(r.saltos.at(-1)?.ttlDespues).toBe(62);
});

test('límite: TTL inicial 1 expira en R1 y sin ruta estática se descarta en R1', () => {
  const expira = simular({ ...CONFIG_INICIAL, ttl: '1' });
  expect(expira.entregado).toBe(false);
  expect(expira.saltos.at(-1)).toMatchObject({ nodo: 'R1', decision: 'descarta', ttlDespues: 0 });
  expect(expira.resumen).toContain('expiró en R1');

  const sinRuta = simular({ ...CONFIG_INICIAL, rutasR1: CONFIG_INICIAL.rutasR1.slice(0, 2) });
  expect(sinRuta.entregado).toBe(false);
  expect(sinRuta.saltos.at(-1)).toMatchObject({ nodo: 'R1', decision: 'descarta' });
  expect(sinRuta.resumen).toContain('sin ruta');
});

test('inválidas: octeto 256, prefijo 33, salto inalcanzable, MAC y VLAN mal formadas', () => {
  expect(() => simular({ ...CONFIG_INICIAL, ipA: '198.51.100.256/26' })).toThrow('supera 255');
  expect(() => simular({ ...CONFIG_INICIAL, ipB: '203.0.113.20/33' })).toThrow('fuera de 0–32');
  expect(() =>
    simular({
      ...CONFIG_INICIAL,
      rutasR1: [...CONFIG_INICIAL.rutasR1.slice(0, 2), { red: '203.0.113.0/27', siguienteSalto: '203.0.113.1' }],
    }),
  ).toThrow('no está en ninguna red conectada de R1');
  expect(() =>
    simular({ ...CONFIG_INICIAL, tablaSW1: [{ mac: 'ZZ:00:00:00:00:0A', puerto: '1', vlan: '10' }] }),
  ).toThrow('mal formada');
  expect(() =>
    simular({
      ...CONFIG_INICIAL,
      tablaSW1: CONFIG_INICIAL.tablaSW1.map((f) => ({ ...f, vlan: '4095' })),
    }),
  ).toThrow('fuera del rango 1–4094');
  expect(() => simular({ ...CONFIG_INICIAL, ttl: '65' })).toThrow('fuera del rango 1–64');
});
