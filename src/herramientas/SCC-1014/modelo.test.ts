import { expect, test } from 'vitest';
import {
  PROGRAMAS,
  analizarPrograma,
  ejecutarTodo,
  estadoInicial,
  paso,
  programaSuma,
  validarCeldaMemoria,
} from './modelo';

test('normal: suma 1..5 termina con AX=15, BX=15, CX=0, ZF=1 y pila vacía', () => {
  const p = PROGRAMAS[0];
  const final = ejecutarTodo(
    estadoInicial(p.memoriaInicial, p.puertoEntrada),
    analizarPrograma(p.texto),
  );
  expect(final.registros.AX).toBe(15);
  expect(final.registros.BX).toBe(15);
  expect(final.registros.CX).toBe(0);
  expect(final.zf).toBe(1);
  expect(final.pila).toEqual([]);
  // Programas alternativos de las unidades 1, 3 y 4.
  const dir = ejecutarTodo(estadoInicial({ 100: 42 }), analizarPrograma(PROGRAMAS[1].texto));
  expect(dir.memoria[101]).toBe(42);
  const proc = ejecutarTodo(estadoInicial(), analizarPrograma(PROGRAMAS[2].texto));
  expect(proc.registros.AX).toBe(6);
  const puerto = ejecutarTodo(estadoInicial({}, { 1: 65 }), analizarPrograma(PROGRAMAS[3].texto));
  expect(puerto.salida).toBe('A');
  expect(puerto.memoria[200]).toBe(65);
});

test('límite: CX=1 suma una iteración; 0xFFFF+1 envuelve a 0 con ZF=1 y CF=1; ciclo detenido', () => {
  const una = ejecutarTodo(estadoInicial(), analizarPrograma(programaSuma(1)));
  expect(una.registros.AX).toBe(1);
  const envoltura = ejecutarTodo(
    estadoInicial(),
    analizarPrograma(['MOV AX, 65535', 'ADD AX, 1', 'HLT'].join('\n')),
  );
  expect(envoltura.registros.AX).toBe(0);
  expect(envoltura.zf).toBe(1);
  expect(envoltura.cf).toBe(1);
  const ciclo = ejecutarTodo(estadoInicial(), analizarPrograma('bucle: JMP bucle'));
  expect(ciclo.detenido).toBe(true);
  expect(ciclo.pasos).toBe(500);
  expect(ciclo.mensaje).toContain('Límite de 500 pasos');
});

test('inválida: POP con pila vacía, etiqueta inexistente y memoria fuera de 0–65535', () => {
  const programa = analizarPrograma(['POP AX', 'HLT'].join('\n'));
  const antes = estadoInicial();
  expect(() => paso(antes, programa)).toThrow('POP con pila vacía');
  expect(antes.pila).toEqual([]);
  expect(antes.registros.AX).toBe(0);
  expect(() => analizarPrograma('JNZ no_existe')).toThrow('etiqueta inexistente');
  expect(() => validarCeldaMemoria('100', '65536')).toThrow('entre 0 y 65535');
  expect(() => analizarPrograma('MUL AX, BX')).toThrow('fuera del repertorio');
});
