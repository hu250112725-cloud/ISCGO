// Vinculador ACA-0910: trazabilidad objetivo→resultado→conclusión y lista de
// defensa. Sin eval, sin red, sin datos personales: el ejemplo es ficticio.
export type TipoLista = 'objetivos' | 'resultados' | 'conclusiones';

export interface Elemento {
  id: string;
  texto: string;
  vinculos: string[]; // resultados→objetivos que responde; conclusiones→resultados que la apoyan
}
export interface Manuales {
  limitaciones: boolean;
  apartados: boolean[]; // I–V del informe (3.1)
  ensayo: boolean; // presentación oral (3.2)
}
export interface Estado {
  objetivos: Elemento[];
  resultados: Elemento[];
  conclusiones: Elemento[];
  manuales: Manuales;
}

export const MAX_ELEMENTOS = 8;
export const APARTADOS = ['I', 'II', 'III', 'IV', 'V'] as const;

export const EJEMPLO: Estado = {
  objetivos: [
    { id: 'O1', texto: 'Medir el tiempo de registro antes y después del prototipo', vinculos: [] },
    { id: 'O2', texto: 'Describir la satisfacción de las personas usuarias con el registro', vinculos: [] },
    { id: 'O3', texto: 'Estimar el costo de operación mensual del prototipo', vinculos: [] },
  ],
  resultados: [
    { id: 'R1', texto: 'Tiempo medio simulado: 13.5 → 7.5 min (n = 10 pares)', vinculos: ['O1'] },
    { id: 'R2', texto: 'Encuesta simulada de satisfacción: 8 de 10 respuestas favorables', vinculos: ['O2'] },
  ],
  conclusiones: [
    { id: 'C1', texto: 'El prototipo redujo el tiempo medio de registro en los datos simulados', vinculos: ['R1'] },
    { id: 'C2', texto: 'El prototipo es barato de operar', vinculos: [] },
  ],
  manuales: { limitaciones: false, apartados: [false, false, false, false, false], ensayo: false },
};

export const ESTADO_VACIO: Estado = {
  objetivos: [],
  resultados: [],
  conclusiones: [],
  manuales: { limitaciones: false, apartados: [false, false, false, false, false], ensayo: false },
};

const PREFIJO: Record<TipoLista, string> = { objetivos: 'O', resultados: 'R', conclusiones: 'C' };
const NOMBRE: Record<TipoLista, string> = {
  objetivos: 'objetivo',
  resultados: 'resultado',
  conclusiones: 'conclusión',
};

export function validarTexto(id: string, texto: string): string {
  const t = texto.trim();
  if (t.length < 3) {
    throw new Error(`${id} necesita al menos 3 caracteres; se conservó el texto anterior.`);
  }
  if (t.length > 240) {
    throw new Error(`${id} supera los 240 caracteres (${t.length}); se conservó el texto anterior.`);
  }
  return t;
}

export function agregarElemento(estado: Estado, tipo: TipoLista, texto: string): Estado {
  const lista = estado[tipo];
  if (lista.length >= MAX_ELEMENTOS) {
    throw new Error(
      `La lista de ${tipo} ya tiene ${MAX_ELEMENTOS} elementos, el máximo; elimina uno antes de agregar otro.`,
    );
  }
  const usados = new Set(lista.map((e) => e.id));
  let n = 1;
  while (usados.has(`${PREFIJO[tipo]}${n}`)) n++;
  const id = `${PREFIJO[tipo]}${n}`;
  const limpio = validarTexto(id, texto);
  return { ...estado, [tipo]: [...lista, { id, texto: limpio, vinculos: [] }] };
}

export function editarTexto(estado: Estado, tipo: TipoLista, id: string, texto: string): Estado {
  const limpio = validarTexto(id, texto);
  return {
    ...estado,
    [tipo]: estado[tipo].map((e) => (e.id === id ? { ...e, texto: limpio } : e)),
  };
}

export function alternarVinculo(
  estado: Estado,
  tipo: 'resultados' | 'conclusiones',
  id: string,
  destino: string,
): Estado {
  const destinoExiste =
    tipo === 'resultados'
      ? estado.objetivos.some((o) => o.id === destino)
      : estado.resultados.some((r) => r.id === destino);
  if (!destinoExiste) {
    throw new Error(`El vínculo ${id} → ${destino} apunta a un elemento inexistente.`);
  }
  return {
    ...estado,
    [tipo]: estado[tipo].map((e) =>
      e.id === id
        ? {
            ...e,
            vinculos: e.vinculos.includes(destino)
              ? e.vinculos.filter((v) => v !== destino)
              : [...e.vinculos, destino],
          }
        : e,
    ),
  };
}

export function eliminarElemento(
  estado: Estado,
  tipo: TipoLista,
  id: string,
  confirmado: boolean,
): { estado: Estado; vinculosRetirados: string[] } {
  const elemento = estado[tipo].find((e) => e.id === id);
  if (!elemento) throw new Error(`No existe el ${NOMBRE[tipo]} ${id}.`);
  // Vínculos que se perderían: los propios y los que apuntan a este elemento.
  const entrantes: string[] =
    tipo === 'objetivos'
      ? estado.resultados.filter((r) => r.vinculos.includes(id)).map((r) => `${r.id} → ${id}`)
      : tipo === 'resultados'
        ? estado.conclusiones.filter((c) => c.vinculos.includes(id)).map((c) => `${c.id} → ${id}`)
        : [];
  const salientes = elemento.vinculos.map((v) => `${id} → ${v}`);
  const afectados = [...entrantes, ...salientes];
  if (afectados.length > 0 && !confirmado) {
    throw new Error(
      `${id} tiene vínculos (${afectados.join(', ')}). Confirma la eliminación para retirarlos; sin confirmar no se borra nada.`,
    );
  }
  const nuevo: Estado = {
    ...estado,
    [tipo]: estado[tipo].filter((e) => e.id !== id),
    resultados:
      tipo === 'objetivos'
        ? estado.resultados.map((r) => ({ ...r, vinculos: r.vinculos.filter((v) => v !== id) }))
        : estado.resultados,
    conclusiones:
      tipo === 'resultados'
        ? estado.conclusiones.map((c) => ({ ...c, vinculos: c.vinculos.filter((v) => v !== id) }))
        : estado.conclusiones,
  };
  return { estado: nuevo, vinculosRetirados: afectados };
}

// ---------- Análisis ----------
export interface Aviso {
  tipo: 'objetivo-sin-resultado' | 'resultado-huerfano' | 'conclusion-sin-evidencia' | 'solo-huerfanos';
  texto: string;
}
export interface RenglonDefensa {
  texto: string;
  listo: boolean;
  accion: string;
}
export interface Analisis {
  objetivosCubiertos: string[];
  objetivosSinResultado: string[];
  resultadosHuerfanos: string[];
  conclusionesEvidenciadas: string[];
  conclusionesSinEvidencia: string[];
  avisos: Aviso[];
  defensa: RenglonDefensa[];
  interpretacion: string;
}

export function analizar(estado: Estado): Analisis {
  const cubiertos = estado.objetivos
    .filter((o) => estado.resultados.some((r) => r.vinculos.includes(o.id)))
    .map((o) => o.id);
  const sinResultado = estado.objetivos.filter((o) => !cubiertos.includes(o.id)).map((o) => o.id);
  const huerfanos = estado.resultados.filter((r) => r.vinculos.length === 0).map((r) => r.id);
  const evidenciadas = estado.conclusiones.filter((c) => c.vinculos.length > 0).map((c) => c.id);
  const sinEvidencia = estado.conclusiones.filter((c) => c.vinculos.length === 0).map((c) => c.id);
  const soloHuerfanos = estado.conclusiones
    .filter((c) => c.vinculos.length > 0 && c.vinculos.every((v) => huerfanos.includes(v)))
    .map((c) => c.id);

  const avisos: Aviso[] = [
    ...sinResultado.map((id) => ({
      tipo: 'objetivo-sin-resultado' as const,
      texto: `⚠ ${id} no tiene ningún resultado que lo responda.`,
    })),
    ...huerfanos.map((id) => ({
      tipo: 'resultado-huerfano' as const,
      texto: `⚠ ${id} es un resultado huérfano: no responde a ningún objetivo.`,
    })),
    ...sinEvidencia.map((id) => ({
      tipo: 'conclusion-sin-evidencia' as const,
      texto: `⚠ ${id} no tiene evidencia: ningún resultado la apoya.`,
    })),
    ...soloHuerfanos.map((id) => ({
      tipo: 'solo-huerfanos' as const,
      texto: `⚠ ${id} se apoya solo en resultados huérfanos, que no responden a ningún objetivo.`,
    })),
  ];

  const sinObjetivos = estado.objetivos.length === 0;
  const defensa: RenglonDefensa[] = [
    {
      texto: 'Objetivos cubiertos por resultados',
      listo: !sinObjetivos && sinResultado.length === 0,
      accion: sinObjetivos
        ? 'Sin objetivos: agrega al menos un objetivo para empezar.'
        : sinResultado.length === 0
          ? 'Todos los objetivos tienen resultado.'
          : `Resolver ${sinResultado.join(', ')} o retirarlo con justificación escrita.`,
    },
    {
      texto: 'Conclusiones con evidencia',
      listo: estado.conclusiones.length > 0 && sinEvidencia.length === 0 && soloHuerfanos.length === 0,
      accion:
        estado.conclusiones.length === 0
          ? 'Sin conclusiones todavía: escribe al menos una apoyada en un resultado.'
          : sinEvidencia.length + soloHuerfanos.length === 0
            ? 'Todas las conclusiones tienen evidencia vinculada a objetivos.'
            : `Retirar o evidenciar ${[...sinEvidencia, ...soloHuerfanos].join(', ')}.`,
    },
    {
      texto: 'Limitaciones declaradas',
      listo: estado.manuales.limitaciones,
      accion: estado.manuales.limitaciones
        ? 'Limitaciones declaradas.'
        : 'Declara las limitaciones del estudio y marca la casilla.',
    },
    ...APARTADOS.map((apartado, i) => ({
      texto: `Apartado ${apartado} del informe (3.1) completo`,
      listo: estado.manuales.apartados[i] ?? false,
      accion: estado.manuales.apartados[i]
        ? `Apartado ${apartado} completo.`
        : `Completa el apartado ${apartado} del informe y marca la casilla.`,
    })),
    {
      texto: 'Presentación oral ensayada (3.2)',
      listo: estado.manuales.ensayo,
      accion: estado.manuales.ensayo
        ? 'Presentación ensayada.'
        : 'Ensaya la presentación oral y marca la casilla.',
    },
  ];

  const pendientes = [...sinResultado, ...sinEvidencia];
  const interpretacion = sinObjetivos
    ? 'Sin objetivos: agrega objetivos, resultados y conclusiones para comprobar la trazabilidad antes de defender.'
    : `${cubiertos.length} de ${estado.objetivos.length} objetivos tienen resultado; ` +
      `${sinEvidencia.length} conclusión${sinEvidencia.length === 1 ? '' : 'es'} no tiene${sinEvidencia.length === 1 ? '' : 'n'} evidencia. ` +
      (pendientes.length > 0
        ? `Antes de defender, resuelve ${pendientes.join(' y ')} o retíralos con justificación escrita.`
        : 'La trazabilidad está completa; revisa la lista de defensa.');

  return {
    objetivosCubiertos: cubiertos,
    objetivosSinResultado: sinResultado,
    resultadosHuerfanos: huerfanos,
    conclusionesEvidenciadas: evidenciadas,
    conclusionesSinEvidencia: sinEvidencia,
    avisos,
    defensa,
    interpretacion,
  };
}

// ---------- Exportación / importación ----------
function escaparCelda(texto: string): string {
  return texto.replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

export function exportarMarkdown(estado: Estado): string {
  const analisis = analizar(estado);
  const lineas: string[] = ['# Matriz de trazabilidad', ''];
  lineas.push(`| Objetivo | ${estado.resultados.map((r) => r.id).join(' | ') || '—'} |`);
  lineas.push(`| --- | ${estado.resultados.map(() => '---').join(' | ') || '---'} |`);
  for (const o of estado.objetivos) {
    const celdas = estado.resultados.map((r) => (r.vinculos.includes(o.id) ? 'sí' : '—'));
    lineas.push(`| ${o.id}: ${escaparCelda(o.texto)} | ${celdas.join(' | ') || '—'} |`);
  }
  lineas.push('', '## Conclusiones y evidencia', '');
  for (const c of estado.conclusiones) {
    lineas.push(
      `- ${c.id}: ${escaparCelda(c.texto)} — evidencia: ${c.vinculos.join(', ') || 'sin evidencia'}`,
    );
  }
  lineas.push('', '## Lista de verificación de defensa', '');
  for (const r of analisis.defensa) {
    lineas.push(`- [${r.listo ? 'x' : ' '}] ${r.texto} (${r.listo ? 'listo' : 'pendiente'}): ${r.accion}`);
  }
  lineas.push('', analisis.interpretacion, '');
  return lineas.join('\n');
}

export function exportarJSON(estado: Estado): string {
  return JSON.stringify({ version: 1, ...estado }, null, 2);
}

function esObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function parsearLista(datos: unknown, tipo: TipoLista): Elemento[] {
  if (!Array.isArray(datos)) throw new Error(`Importación rechazada: «${tipo}» debe ser una lista.`);
  if (datos.length > MAX_ELEMENTOS) {
    throw new Error(`Importación rechazada: «${tipo}» tiene ${datos.length} elementos y el máximo es ${MAX_ELEMENTOS}.`);
  }
  const ids = new Set<string>();
  return datos.map((item, i) => {
    if (!esObjeto(item)) throw new Error(`Importación rechazada: ${tipo}[${i}] no es un objeto.`);
    const claves = Object.keys(item);
    const desconocida = claves.find((c) => !['id', 'texto', 'vinculos'].includes(c));
    if (desconocida) {
      throw new Error(`Importación rechazada: clave desconocida «${desconocida}» en ${tipo}[${i}].`);
    }
    const { id, texto, vinculos } = item;
    if (typeof id !== 'string' || !new RegExp(`^${PREFIJO[tipo]}\\d+$`).test(id)) {
      throw new Error(`Importación rechazada: id «${String(id)}» no válido en ${tipo}[${i}].`);
    }
    if (ids.has(id)) throw new Error(`Importación rechazada: identificador duplicado «${id}».`);
    ids.add(id);
    if (typeof texto !== 'string') throw new Error(`Importación rechazada: el texto de ${id} no es texto.`);
    const limpio = validarTexto(id, texto);
    if (!Array.isArray(vinculos) || vinculos.some((v) => typeof v !== 'string')) {
      throw new Error(`Importación rechazada: los vínculos de ${id} deben ser una lista de ids.`);
    }
    return { id, texto: limpio, vinculos: vinculos as string[] };
  });
}

export function importarJSON(texto: string): Estado {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error('Importación rechazada: el contenido no es JSON válido; no se tocó el estado actual.');
  }
  if (!esObjeto(datos)) throw new Error('Importación rechazada: se esperaba un objeto JSON.');
  const permitidas = ['version', 'objetivos', 'resultados', 'conclusiones', 'manuales'];
  const desconocida = Object.keys(datos).find((c) => !permitidas.includes(c));
  if (desconocida) {
    throw new Error(`Importación rechazada: clave desconocida «${desconocida}»; no se tocó el estado actual.`);
  }
  if (datos.version !== 1) {
    throw new Error(`Importación rechazada: versión ${String(datos.version)} no soportada (se espera 1).`);
  }
  const objetivos = parsearLista(datos.objetivos, 'objetivos');
  const resultados = parsearLista(datos.resultados, 'resultados');
  const conclusiones = parsearLista(datos.conclusiones, 'conclusiones');
  for (const r of resultados) {
    for (const v of r.vinculos) {
      if (!objetivos.some((o) => o.id === v)) {
        throw new Error(`Importación rechazada: ${r.id} vincula al objetivo inexistente ${v}.`);
      }
    }
  }
  for (const c of conclusiones) {
    for (const v of c.vinculos) {
      if (!resultados.some((r) => r.id === v)) {
        throw new Error(`Importación rechazada: ${c.id} vincula al resultado inexistente ${v}.`);
      }
    }
  }
  let manuales: Manuales = { limitaciones: false, apartados: [false, false, false, false, false], ensayo: false };
  if (datos.manuales !== undefined) {
    if (!esObjeto(datos.manuales)) throw new Error('Importación rechazada: «manuales» debe ser un objeto.');
    const m = datos.manuales;
    const desconocidaM = Object.keys(m).find((c) => !['limitaciones', 'apartados', 'ensayo'].includes(c));
    if (desconocidaM) throw new Error(`Importación rechazada: clave desconocida «${desconocidaM}» en manuales.`);
    if (
      typeof m.limitaciones !== 'boolean' ||
      typeof m.ensayo !== 'boolean' ||
      !Array.isArray(m.apartados) ||
      m.apartados.length !== 5 ||
      m.apartados.some((a) => typeof a !== 'boolean')
    ) {
      throw new Error('Importación rechazada: «manuales» tiene un formato no válido.');
    }
    manuales = {
      limitaciones: m.limitaciones,
      apartados: m.apartados as boolean[],
      ensayo: m.ensayo,
    };
  }
  return { objetivos, resultados, conclusiones, manuales };
}
