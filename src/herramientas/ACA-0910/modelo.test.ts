import { expect, test } from 'vitest';
import {
  EJEMPLO,
  ESTADO_VACIO,
  agregarElemento,
  analizar,
  eliminarElemento,
  exportarJSON,
  exportarMarkdown,
  importarJSON,
  validarTexto,
} from './modelo';

test('normal: ejemplo precargado deja O3 sin resultado y C2 sin evidencia', () => {
  const a = analizar(EJEMPLO);
  expect(a.objetivosCubiertos).toEqual(['O1', 'O2']);
  expect(a.objetivosSinResultado).toEqual(['O3']);
  expect(a.conclusionesEvidenciadas).toEqual(['C1']);
  expect(a.conclusionesSinEvidencia).toEqual(['C2']);
  expect(a.interpretacion).toContain('2 de 3 objetivos');
  expect(a.interpretacion).toContain('resuelve O3 y C2');
  const pendientes = a.defensa.filter((r) => !r.listo);
  expect(pendientes.some((r) => r.accion.includes('Resolver O3'))).toBe(true);
  expect(pendientes.some((r) => r.accion.includes('evidenciar C2'))).toBe(true);
});

test('límite: listas vacías sin avisos, cadena completa cubierta y tope de 8', () => {
  const vacio = analizar(ESTADO_VACIO);
  expect(vacio.avisos).toEqual([]);
  expect(vacio.defensa[0].accion).toContain('Sin objetivos');

  const completo = analizar({
    objetivos: [{ id: 'O1', texto: 'Objetivo único', vinculos: [] }],
    resultados: [{ id: 'R1', texto: 'Resultado único', vinculos: ['O1'] }],
    conclusiones: [{ id: 'C1', texto: 'Conclusión única', vinculos: ['R1'] }],
    manuales: { limitaciones: true, apartados: [true, true, true, true, true], ensayo: true },
  });
  expect(completo.avisos).toEqual([]);
  expect(completo.defensa.every((r) => r.listo)).toBe(true);

  let estado = ESTADO_VACIO;
  for (let i = 1; i <= 8; i++) estado = agregarElemento(estado, 'objetivos', `Objetivo ${i}`);
  expect(estado.objetivos).toHaveLength(8);
  expect(() => agregarElemento(estado, 'objetivos', 'Objetivo 9')).toThrow('máximo');
});

test('inválida: texto corto/largo, importación con duplicados o vínculo inexistente, eliminar sin confirmar', () => {
  expect(() => validarTexto('O2', 'ab')).toThrow('al menos 3 caracteres');
  expect(() => validarTexto('O2', 'x'.repeat(241))).toThrow('240 caracteres');

  const duplicado = JSON.parse(exportarJSON(EJEMPLO)) as { objetivos: unknown[] };
  duplicado.objetivos.push({ id: 'O1', texto: 'Repetido', vinculos: [] });
  expect(() => importarJSON(JSON.stringify(duplicado))).toThrow('identificador duplicado');

  const huerfanoVinculo = JSON.parse(exportarJSON(EJEMPLO)) as {
    resultados: { vinculos: string[] }[];
  };
  huerfanoVinculo.resultados[0].vinculos = ['O9'];
  expect(() => importarJSON(JSON.stringify(huerfanoVinculo))).toThrow('objetivo inexistente O9');

  const claveExtra = JSON.parse(exportarJSON(EJEMPLO)) as Record<string, unknown>;
  claveExtra.sorpresa = true;
  expect(() => importarJSON(JSON.stringify(claveExtra))).toThrow('clave desconocida');

  expect(() => eliminarElemento(EJEMPLO, 'objetivos', 'O1', false)).toThrow('Confirma la eliminación');
  const trasBorrar = eliminarElemento(EJEMPLO, 'objetivos', 'O1', true);
  expect(trasBorrar.vinculosRetirados).toContain('R1 → O1');
  expect(trasBorrar.estado.resultados[0].vinculos).toEqual([]);

  // Exportación Markdown escapa el separador de tabla.
  const conBarra = agregarElemento(ESTADO_VACIO, 'objetivos', 'antes | después');
  expect(exportarMarkdown(conBarra)).toContain('antes \\| después');
  // Ida y vuelta JSON válida.
  expect(importarJSON(exportarJSON(EJEMPLO))).toEqual(EJEMPLO);
});
