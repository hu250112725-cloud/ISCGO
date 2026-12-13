import { expect, test } from 'vitest';
import {
  ejemploPrecargado, evaluarMatriz, exportarCSV, exportarJSON, exportarMarkdown,
  importarJSON, matrizVacia,
} from './modelo';
import type { FilaFuente, Matriz } from './modelo';

test('normal: el ejemplo precargado deja A2 débil y alerta la fila sin verificar', () => {
  const ev = evaluarMatriz(ejemploPrecargado());
  const porAspecto = Object.fromEntries(ev.cobertura.map((c) => [c.aspectoId, c]));
  expect(porAspecto.A1.estado).toBe('débil'); // cobertura parcial: una verificada
  expect(porAspecto.A2.estado).toBe('débil'); // cubierta por una sola fuente
  expect(porAspecto.A2.independientes).toBe(1);
  expect(porAspecto.A3.estado).toBe('débil');
  expect(ev.alertas.some((a) => a.includes('sin verificar'))).toBe(true);
  expect(ev.sugerencias.some((s) => s.includes('segunda fuente independiente para A2') || s.includes('para A1'))).toBe(true);
  expect(ev.interpretacion).toContain('no declara ninguna fuente');
  const md = exportarMarkdown(ejemploPrecargado());
  expect(md).toContain('¿Qué prácticas emergentes de ISC');
  expect(md).toContain('Programa de la asignatura ACC-0906');
  expect(md).toContain('(TecNM, s. f.)');
});

function fila(parcial: Partial<FilaFuente>): FilaFuente {
  return {
    id: 'x', referencia: 'Autor (2024). Título.', tipo: 'secundaria',
    urlOIdentificador: 'https://ejemplo.org/fuente', evidencia: 'Dato clave, p. 3.',
    aspectos: ['A1'], relevancia: 'alta', credibilidad: 'media',
    justificacion: 'Editorial académica con revisión.', cita: '(Autor, 2024)',
    verificada: true, ...parcial,
  };
}

test('límite: dos verificadas independientes cubren; duplicado con rastreo no suma', () => {
  const base: Matriz = {
    pregunta: '¿Pregunta?',
    aspectos: [{ id: 'A1', texto: 'aspecto único' }],
    filas: [
      fila({ id: 'a', urlOIdentificador: 'https://ejemplo.org/uno' }),
      fila({ id: 'b', tipo: 'primaria', urlOIdentificador: 'https://otro.org/dos' }),
    ],
  };
  expect(evaluarMatriz(base).cobertura[0].estado).toBe('cubierto');
  const conDuplicado: Matriz = {
    ...base,
    filas: [
      fila({ id: 'a', urlOIdentificador: 'https://ejemplo.org/uno' }),
      fila({ id: 'b', urlOIdentificador: 'https://EJEMPLO.org/uno?utm_source=redes&fbclid=xyz' }),
    ],
  };
  const ev = evaluarMatriz(conDuplicado);
  expect(ev.cobertura[0].independientes).toBe(1);
  expect(ev.cobertura[0].estado).toBe('débil');
  expect(ev.duplicados).toHaveLength(1);
  // Matriz vacía: todo sin cobertura, sin errores de cálculo.
  const vacia = evaluarMatriz(matrizVacia());
  expect(vacia.cobertura.every((c) => c.estado === 'sin cobertura')).toBe(true);
});

test('inválida: sin localizador, cita vacía y enlace javascript: se señalan', () => {
  const matriz: Matriz = {
    pregunta: '¿Pregunta?',
    aspectos: [{ id: 'A1', texto: 'aspecto' }],
    filas: [fila({
      evidencia: 'Afirma algo sin decir dónde.',
      cita: '',
      urlOIdentificador: 'javascript:alert(1)',
      verificada: false,
      credibilidad: 'alta',
      justificacion: '',
    })],
  };
  const ev = evaluarMatriz(matriz);
  expect(ev.alertas.some((a) => a.includes('evidencia sin localizador'))).toBe(true);
  expect(ev.alertas.some((a) => a.includes('cita vacía'))).toBe(true);
  expect(ev.alertas.some((a) => a.includes('Enlace rechazado'))).toBe(true);
  expect(ev.alertas.some((a) => a.includes('credibilidad alta sin justificación'))).toBe(true);
  // Importar JSON con tipos incorrectos o aspectos inexistentes se rechaza.
  expect(() => importarJSON('{"pregunta":1,"aspectos":[],"filas":[]}')).toThrow('Importación rechazada');
  const aspectoMalo = exportarJSON({
    pregunta: '¿P?', aspectos: [{ id: 'A1', texto: 'a' }],
    filas: [fila({ aspectos: ['A9'] })],
  });
  expect(() => importarJSON(aspectoMalo)).toThrow('aspecto inexistente');
  expect(() => importarJSON('no es json')).toThrow('no es JSON válido');
});

test('exportación segura: CSV inerte y JSON ida y vuelta con comillas y saltos', () => {
  const matriz: Matriz = {
    pregunta: '¿Pregunta?',
    aspectos: [{ id: 'A1', texto: 'aspecto' }],
    filas: [fila({
      referencia: '=SUMA(A1:A2)',
      evidencia: 'Dice "hola"\nen la p. 2.',
      cita: '(Autor, 2024)',
    })],
  };
  const csv = exportarCSV(matriz);
  expect(csv).toContain(`"'=SUMA(A1:A2)"`);
  expect(csv).toContain('""hola""');
  const recuperada = importarJSON(exportarJSON(matriz));
  expect(recuperada.filas[0].evidencia).toBe('Dice "hola"\nen la p. 2.');
  expect(recuperada.filas[0].referencia).toBe('=SUMA(A1:A2)');
});
