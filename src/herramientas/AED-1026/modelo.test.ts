import { expect, test } from 'vitest';
import {
  aplicarPasoGuiado, cambiarCapacidad, ejemploPrecargado, extraer, insertar,
  validarValor, verCimaFrente,
} from './modelo';
import type { Estado } from './modelo';

function guiada(hasta: number): Estado {
  let estado = ejemploPrecargado();
  for (let paso = 0; paso < hasta; paso++) estado = aplicarPasoGuiado(estado, paso).estado;
  return estado;
}

test('normal: la secuencia precargada entrega LIFO 30,20,10 y FIFO 10,20,30', () => {
  const trasInsertar = guiada(3);
  expect(trasInsertar.pila).toEqual(['10', '20', '30']);
  expect(trasInsertar.cola).toEqual(['10', '20', '30']);
  const peek = verCimaFrente(trasInsertar, 'ambas');
  expect(peek.mensaje).toContain('cima de la pila: 30');
  expect(peek.mensaje).toContain('frente de la cola: 10');
  expect(peek.estado.pila).toHaveLength(3); // peek no cambia el tamaño
  const final = guiada(6);
  expect(final.salidasPila).toEqual(['30', '20', '10']);
  expect(final.salidasCola).toEqual(['10', '20', '30']);
  expect(final.pila).toEqual([]);
  expect(final.cola).toEqual([]);
  // Paso 4 de la tabla: sale 30 de la pila y 10 de la cola.
  const paso4 = guiada(4);
  expect(paso4.pila).toEqual(['10', '20']);
  expect(paso4.cola).toEqual(['20', '30']);
});

test('límite: capacidad 5 llena, sexta inserción desborda y extraer vacía subdesborda', () => {
  let estado = ejemploPrecargado();
  for (const v of ['1', '2', '3', '4', '5']) estado = insertar(estado, v, 'ambas').estado;
  expect(estado.pila).toHaveLength(5);
  const sexta = insertar(estado, '6', 'ambas');
  expect(sexta.aceptado).toBe(false);
  expect(sexta.mensaje).toContain('Desbordamiento');
  expect(sexta.mensaje).toContain('5/5');
  expect(sexta.estado.pila).toEqual(['1', '2', '3', '4', '5']);
  let vacio = estado;
  for (let i = 0; i < 5; i++) vacio = extraer(vacio, 'ambas').estado;
  const extra = extraer(vacio, 'ambas');
  expect(extra.aceptado).toBe(false);
  expect(extra.mensaje).toContain('Subdesbordamiento');
  expect(extra.estado.pila).toEqual([]);
  expect(verCimaFrente(vacio, 'ambas').aceptado).toBe(false);
});

test('límite: capacidad 1 reutiliza la única posición', () => {
  let estado = cambiarCapacidad(ejemploPrecargado(), '1').estado;
  estado = insertar(estado, '10', 'ambas').estado;
  expect(insertar(estado, '20', 'ambas').aceptado).toBe(false);
  estado = extraer(estado, 'ambas').estado;
  estado = insertar(estado, '20', 'ambas').estado;
  expect(estado.pila).toEqual(['20']);
  expect(estado.cola).toEqual(['20']); // frente y final vuelven a coincidir
});

test('inválida: 12.5, vacío, etiqueta larga y capacidad rechazada conservan el estado', () => {
  const base = guiada(2);
  for (const malo of ['12.5', '', 'etiquetaLarga', 'con espacio', '1000']) {
    const r = insertar(base, malo, 'ambas');
    expect(r.aceptado).toBe(false);
    expect(r.estado.pila).toEqual(['10', '20']);
    expect(r.estado.cola).toEqual(['10', '20']);
  }
  expect(() => validarValor('12.5')).toThrow('no es un entero ni una etiqueta válida');
  expect(validarValor('T3')).toBe('T3');
  expect(cambiarCapacidad(base, '0').aceptado).toBe(false);
  expect(cambiarCapacidad(base, '11').aceptado).toBe(false);
  const menor = cambiarCapacidad(base, '1');
  expect(menor.aceptado).toBe(false);
  expect(menor.mensaje).toContain('menor que el tamaño actual (2');
  expect(menor.estado.capacidad).toBe(5);
});

test('extra: intercalar operaciones y retroceder restaura el estado anterior', () => {
  const estados: Estado[] = [ejemploPrecargado()];
  const hacer = (r: { estado: Estado }) => estados.push(r.estado);
  hacer(insertar(estados[estados.length-1], '10', 'ambas'));
  hacer(insertar(estados[estados.length-1], '20', 'ambas'));
  hacer(extraer(estados[estados.length-1], 'ambas'));
  hacer(insertar(estados[estados.length-1], '30', 'ambas'));
  hacer(extraer(estados[estados.length-1], 'ambas'));
  hacer(extraer(estados[estados.length-1], 'ambas'));
  const final = estados[estados.length-1];
  expect(final.salidasPila).toEqual(['20', '30', '10']);
  expect(final.salidasCola).toEqual(['10', '20', '30']);
  // Retroceder un paso = volver al estado guardado anterior, exacto en ambas.
  const anterior = estados[estados.length - 2];
  expect(anterior.pila).toEqual(['10']);
  expect(anterior.cola).toEqual(['30']);
});
