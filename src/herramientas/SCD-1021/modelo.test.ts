import { expect, test } from 'vitest';
import { calcular, generarPregunta, revisarRespuesta } from './modelo';

test('normal: 198.51.100.0/24 en 4 subredes /26; la segunda es .64–.127 con 62 hosts', () => {
  const r = calcular({ ip: '198.51.100.0', prefijoOMascara: '24', subredes: '4' });
  expect(r.subredes).toHaveLength(4);
  expect(r.subredes.map((s) => s.red)).toEqual([
    '198.51.100.0',
    '198.51.100.64',
    '198.51.100.128',
    '198.51.100.192',
  ]);
  expect(r.subredes[1].broadcast).toBe('198.51.100.127');
  expect(r.subredes[1].primeraUtilizable).toBe('198.51.100.65');
  expect(r.subredes[1].ultimaUtilizable).toBe('198.51.100.126');
  expect(r.subredes[1].utilizables).toBe(62);
  expect(r.mascara).toBe('255.255.255.0');
  // También por máscara punteada y por hosts deseados.
  expect(calcular({ ip: '198.51.100.0', prefijoOMascara: '255.255.255.0', hosts: '62' }).prefijoSubred).toBe(26);
});

test('límite: /31 da 2 direcciones y 0 utilizables clásicos, /32 un host, /30 dos utilizables', () => {
  const p31 = calcular({ ip: '192.0.2.0', prefijoOMascara: '31' });
  expect(p31.total).toBe(2);
  expect(p31.utilizables).toBe(0);
  expect(p31.notaLimite).toContain('RFC 3021');
  const p32 = calcular({ ip: '203.0.113.7', prefijoOMascara: '32' });
  expect(p32.total).toBe(1);
  expect(p32.red).toBe('203.0.113.7');
  expect(p32.tipoIp).toContain('host único');
  const p30 = calcular({ ip: '192.0.2.0', prefijoOMascara: '30' });
  expect(p30.utilizables).toBe(2);
  expect(p30.primeraUtilizable).toBe('192.0.2.1');
  expect(p30.ultimaUtilizable).toBe('192.0.2.2');
});

test('inválida: octeto 256, prefijo 33, máscara no contigua y texto no numérico', () => {
  expect(() => calcular({ ip: '198.51.100.256', prefijoOMascara: '24' })).toThrow(
    '256 no es un octeto válido: el máximo es 255',
  );
  expect(() => calcular({ ip: '198.51.100.0', prefijoOMascara: '33' })).toThrow('fuera de rango');
  expect(() => calcular({ ip: '198.51.100.0', prefijoOMascara: '255.255.0.255' })).toThrow(
    'Máscara no contigua',
  );
  expect(() => calcular({ ip: 'abc.def.ghi.jkl', prefijoOMascara: '24' })).toThrow('no es un octeto válido');
  expect(() => calcular({ ip: '198.51.100.0', prefijoOMascara: '30', subredes: '8' })).toThrow(
    'No caben 8 subredes',
  );
});

test('práctica: pregunta de broadcast sobre la red actual con corrección', () => {
  const r = calcular({ ip: '198.51.100.0', prefijoOMascara: '24', subredes: '4' });
  const pregunta = generarPregunta(r, 0);
  expect(pregunta.respuesta).toBe('198.51.100.255');
  expect(revisarRespuesta(pregunta, '198.51.100.255')).toBe(true);
  expect(revisarRespuesta(pregunta, '198.51.100.254')).toBe(false);
});
