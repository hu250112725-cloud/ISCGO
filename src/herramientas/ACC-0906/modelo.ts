// ACC-0906: matriz de fuentes y evidencias. Todo es texto y selección:
// no se ejecuta código; los enlaces se muestran como texto.
export type TipoFuente = 'primaria' | 'secundaria' | 'terciaria' | 'instrumento-propio';
export type Juicio = 'alta' | 'media' | 'baja' | 'sin-verificar';

export interface FilaFuente {
  id: string;
  referencia: string;
  tipo: TipoFuente;
  urlOIdentificador: string;
  evidencia: string;
  aspectos: string[];
  relevancia: Juicio;
  credibilidad: Juicio;
  justificacion: string;
  cita: string;
  verificada: boolean;
}

export interface Matriz {
  pregunta: string;
  aspectos: { id: string; texto: string }[];
  filas: FilaFuente[];
}

export function ejemploPrecargado(): Matriz {
  return {
    pregunta:
      '¿Qué prácticas emergentes de ISC se documentan para el contexto local y qué evidencia las respalda?',
    aspectos: [
      { id: 'A1', texto: 'prácticas emergentes' },
      { id: 'A2', texto: 'contexto local' },
      { id: 'A3', texto: 'evidencia y límites' },
    ],
    filas: [
      {
        id: 'f1',
        referencia: 'TecNM (s. f.). Programa de la asignatura ACC-0906 Fundamentos de Investigación.',
        tipo: 'primaria',
        urlOIdentificador: 'Programa oficial ACC-0906 (TecNM)',
        evidencia: 'Temario y criterios de la asignatura, pp. 4–5: qué se espera documentar.',
        aspectos: ['A1', 'A3'],
        relevancia: 'alta',
        credibilidad: 'alta',
        justificacion: 'Documento oficial de la institución; es la fuente primaria del temario.',
        cita: '(TecNM, s. f.)',
        verificada: true,
      },
      {
        id: 'f2',
        referencia: 'Blog sin autor ni fecha sobre empleos del futuro (fila ficticia de práctica).',
        tipo: 'secundaria',
        urlOIdentificador: 'https://blog-ejemplo.invalid/empleos-del-futuro?utm_source=redes',
        evidencia: 'Afirma que habrá empleos nuevos, sin página ni sección localizada.',
        aspectos: ['A1', 'A3'],
        relevancia: 'media',
        credibilidad: 'sin-verificar',
        justificacion: '',
        cita: '',
        verificada: false,
      },
      {
        id: 'f3',
        referencia: 'Entrevista de práctica a una profesional de soporte (fila ficticia, instrumento propio).',
        tipo: 'instrumento-propio',
        urlOIdentificador: 'Notas de entrevista de práctica (sin enlace)',
        evidencia: 'Notas con fecha registrada: describe prácticas del contexto local y sus límites.',
        aspectos: ['A2'],
        relevancia: 'alta',
        credibilidad: 'media',
        justificacion: 'Testimonio directo del contexto, pero un solo testimonio no generaliza.',
        cita: '(Profesional de soporte, entrevista de práctica, s. f.)',
        verificada: true,
      },
    ],
  };
}

export function matrizVacia(): Matriz {
  const ejemplo = ejemploPrecargado();
  return { pregunta: ejemplo.pregunta, aspectos: ejemplo.aspectos, filas: [] };
}

/** Normaliza un identificador para detectar duplicados: minúsculas y sin rastreo. */
export function normalizarIdentificador(texto: string): string {
  let t = texto.trim().toLowerCase();
  t = t.replace(/([?&])(utm_[^=&]+|fbclid|gclid|mc_cid|mc_eid)=[^&]*/g, '$1');
  t = t.replace(/[?&]+$/, '').replace(/\/$/, '');
  return t;
}

function sitioDe(texto: string): string | null {
  const coincidencia = /^https?:\/\/([^/]+)/i.exec(texto.trim());
  return coincidencia ? coincidencia[1].toLowerCase() : null;
}

export function enlaceInvalido(texto: string): string | null {
  const t = texto.trim();
  if (/^[a-z][a-z0-9+.-]*:/i.test(t) && !/^https?:\/\//i.test(t)) {
    return `Enlace rechazado «${t}»: solo se aceptan enlaces http/https o un identificador en texto (DOI, ISBN o «sin enlace»).`;
  }
  return null;
}

const tieneLocalizador = (evidencia: string) =>
  /(p\.|pp\.|pág|sección|sec\.|cap\.|minuto|min\.|\d{1,2}:\d{2}|fecha)/i.test(evidencia);

const referenciaCompleta = (referencia: string) =>
  /\b(19|20)\d{2}\b/.test(referencia) ||
  /s\.\s*f\./i.test(referencia) ||
  /(tecnm|instituto|universidad|secretaría|gobierno|organización)/i.test(referencia);

/** Errores y alertas específicos de una fila (texto, nunca solo color). */
export function alertasDeFila(fila: FilaFuente): string[] {
  const alertas: string[] = [];
  const nombre = fila.referencia.trim() || fila.id;
  const enlace = enlaceInvalido(fila.urlOIdentificador);
  if (enlace) alertas.push(enlace);
  if (!fila.verificada) {
    alertas.push(
      `⚠ «${nombre}» está sin verificar: no debe citarse como hecho hasta abrir el destino exacto.`,
    );
  }
  if (fila.evidencia.trim() === '' || !tieneLocalizador(fila.evidencia)) {
    alertas.push(
      `⚠ «${nombre}»: evidencia sin localizador; indica página, sección, minuto o fecha de las notas.`,
    );
  }
  if (fila.cita.trim() === '') {
    alertas.push(`⚠ «${nombre}»: cita vacía; escribe la cita en el texto lista para pegar.`);
  }
  if (!referenciaCompleta(fila.referencia)) {
    alertas.push(
      `⚠ «${nombre}»: referencia sin año ni autor/institución explícitos; añade el año o «s. f.».`,
    );
  }
  if (fila.credibilidad === 'alta' && fila.justificacion.trim() === '') {
    alertas.push(`⚠ «${nombre}»: credibilidad alta sin justificación escrita.`);
  }
  if (fila.aspectos.length === 0) {
    alertas.push(`⚠ «${nombre}»: no cubre ningún aspecto de la pregunta.`);
  }
  return alertas;
}

export type EstadoCobertura = 'sin cobertura' | 'débil' | 'cubierto';

export interface Evaluacion {
  cobertura: { aspectoId: string; texto: string; estado: EstadoCobertura; independientes: number }[];
  alertas: string[];
  duplicados: string[];
  sugerencias: string[];
  interpretacion: string;
}

export function evaluarMatriz(matriz: Matriz): Evaluacion {
  const alertas: string[] = [];
  const duplicados: string[] = [];
  const vistos = new Map<string, string>();
  for (const fila of matriz.filas) {
    alertas.push(...alertasDeFila(fila));
    const clave = normalizarIdentificador(fila.urlOIdentificador);
    if (clave !== '' && vistos.has(clave)) {
      duplicados.push(
        `⚠ Duplicado: «${fila.referencia.trim() || fila.id}» tiene el mismo identificador normalizado que «${vistos.get(clave)}»; cuentan como una sola fuente independiente.`,
      );
    } else if (clave !== '') {
      vistos.set(clave, fila.referencia.trim() || fila.id);
    }
  }
  alertas.push(...duplicados);

  const cobertura = matriz.aspectos.map((aspecto) => {
    const candidatas = matriz.filas.filter(
      (f) =>
        f.aspectos.includes(aspecto.id) &&
        f.verificada &&
        (f.relevancia === 'alta' || f.relevancia === 'media'),
    );
    const independientesPorId = new Map<string, FilaFuente>();
    for (const fila of candidatas) {
      const clave = normalizarIdentificador(fila.urlOIdentificador) || fila.id;
      if (!independientesPorId.has(clave)) independientesPorId.set(clave, fila);
    }
    const independientes = [...independientesPorId.values()];
    let estado: EstadoCobertura;
    if (independientes.length === 0) estado = 'sin cobertura';
    else if (
      independientes.length >= 2 &&
      independientes.some(
        (f) =>
          (f.credibilidad === 'alta' || f.credibilidad === 'media') &&
          f.justificacion.trim() !== '',
      )
    ) estado = 'cubierto';
    else estado = 'débil';
    return { aspectoId: aspecto.id, texto: aspecto.texto, estado, independientes: independientes.length };
  });

  for (const c of cobertura) {
    if (c.estado === 'sin cobertura') {
      alertas.push(`⚠ Aspecto ${c.aspectoId} (${c.texto}) sin cobertura: ninguna fila verificada lo respalda.`);
    } else if (c.estado === 'débil' && c.independientes === 1) {
      alertas.push(`⚠ Aspecto ${c.aspectoId} (${c.texto}) sostenido por una sola fuente independiente.`);
    }
  }
  if (matriz.filas.length >= 2) {
    if (new Set(matriz.filas.map((f) => f.tipo)).size === 1) {
      alertas.push('⚠ Todas las fuentes son del mismo tipo: falta triangulación.');
    }
    const sitios = matriz.filas.map((f) => sitioDe(f.urlOIdentificador)).filter(Boolean);
    if (sitios.length >= 2 && new Set(sitios).size === 1) {
      alertas.push('⚠ Todas las fuentes con enlace son del mismo sitio: falta triangulación.');
    }
  }

  const sugerencias: string[] = [];
  for (const c of cobertura) {
    if (c.estado === 'sin cobertura') {
      sugerencias.push(`Busca una primera fuente verificada para ${c.aspectoId} (${c.texto}).`);
    } else if (c.estado === 'débil') {
      sugerencias.push(`Busca una segunda fuente independiente para ${c.aspectoId} (${c.texto}).`);
    }
  }
  if (matriz.filas.some((f) => !f.verificada)) {
    sugerencias.push('Verifica o retira/degrada la fila sin verificar: no debe citarse como hecho.');
  }
  if (matriz.filas.some((f) => !tieneLocalizador(f.evidencia))) {
    sugerencias.push('Localiza la evidencia (página, sección o minuto) en las filas señaladas.');
  }
  if (sugerencias.length === 0) {
    sugerencias.push('La matriz cubre todos los aspectos; revisa que cada cita esté lista para el informe.');
  }
  const resumen = cobertura
    .map((c) => `${c.aspectoId} (${c.texto}): ${c.estado} con ${c.independientes} fuente(s) independiente(s)`)
    .join('; ');
  const interpretacion =
    `Estado de la matriz (no del tema): ${resumen}. ` +
    `Siguiente acción sugerida: ${sugerencias[0]} ` +
    'La herramienta no declara ninguna fuente «verdadera»: el juicio final es tuyo y queda argumentado en cada fila.';
  return { cobertura, alertas, duplicados, sugerencias, interpretacion };
}

// --- Exportación segura e importación validada ---
const escaparCeldaCSV = (texto: string) => {
  let t = texto;
  if (/^[=+\-@]/.test(t.trimStart())) t = `'${t}`; // fórmula inerte en hojas de cálculo
  return `"${t.replace(/"/g, '""')}"`;
};

export function exportarCSV(matriz: Matriz): string {
  const encabezado = [
    'referencia', 'tipo', 'urlOIdentificador', 'evidencia', 'aspectos',
    'relevancia', 'credibilidad', 'justificacion', 'cita', 'verificada',
  ];
  const filas = matriz.filas.map((f) =>
    [
      f.referencia, f.tipo, f.urlOIdentificador, f.evidencia, f.aspectos.join(' '),
      f.relevancia, f.credibilidad, f.justificacion, f.cita, f.verificada ? 'sí' : 'no',
    ].map(escaparCeldaCSV).join(','),
  );
  return [encabezado.map(escaparCeldaCSV).join(','), ...filas].join('\n');
}

const escaparMarkdown = (texto: string) => texto.replace(/\|/g, '\\|').replace(/\n/g, ' ');

export function exportarMarkdown(matriz: Matriz): string {
  const lineas = [
    `# Matriz de fuentes y evidencias`,
    '',
    `**Pregunta:** ${matriz.pregunta}`,
    '',
    `**Aspectos:** ${matriz.aspectos.map((a) => `${a.id} ${a.texto}`).join('; ')}`,
    '',
    '| Referencia | Tipo | Evidencia localizada | Aspectos | Relevancia | Credibilidad | Cita | Verificada |',
    '|---|---|---|---|---|---|---|---|',
    ...matriz.filas.map((f) =>
      `| ${[f.referencia, f.tipo, f.evidencia, f.aspectos.join(', '), f.relevancia, f.credibilidad, f.cita, f.verificada ? 'sí' : 'no']
        .map(escaparMarkdown).join(' | ')} |`,
    ),
  ];
  return lineas.join('\n');
}

export function exportarJSON(matriz: Matriz): string {
  return JSON.stringify({ version: 1, matriz }, null, 2);
}

const TIPOS: TipoFuente[] = ['primaria', 'secundaria', 'terciaria', 'instrumento-propio'];
const JUICIOS: Juicio[] = ['alta', 'media', 'baja', 'sin-verificar'];

export function importarJSON(texto: string): Matriz {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error('Importación rechazada: el texto no es JSON válido. Se conserva tu matriz actual.');
  }
  const raiz = datos as { version?: unknown; matriz?: unknown };
  const m = (raiz && typeof raiz === 'object' && 'matriz' in raiz ? raiz.matriz : datos) as Matriz;
  const invalida = (detalle: string) =>
    new Error(`Importación rechazada: ${detalle}. Se conserva tu matriz actual.`);
  if (!m || typeof m !== 'object') throw invalida('falta el objeto de la matriz');
  if (typeof m.pregunta !== 'string') throw invalida('la pregunta debe ser texto');
  if (!Array.isArray(m.aspectos) || m.aspectos.some(
    (a) => !a || typeof a.id !== 'string' || typeof a.texto !== 'string',
  )) throw invalida('los aspectos deben ser una lista de {id, texto}');
  if (!Array.isArray(m.filas)) throw invalida('las filas deben ser una lista');
  const idsAspectos = new Set(m.aspectos.map((a) => a.id));
  for (const [i, f] of m.filas.entries()) {
    const camposTexto = ['id', 'referencia', 'urlOIdentificador', 'evidencia', 'justificacion', 'cita'] as const;
    for (const campo of camposTexto) {
      if (typeof f?.[campo] !== 'string') throw invalida(`la fila ${i + 1} tiene «${campo}» con tipo incorrecto`);
    }
    if (!TIPOS.includes(f.tipo)) throw invalida(`la fila ${i + 1} tiene un tipo de fuente no reconocido`);
    if (!JUICIOS.includes(f.relevancia) || !JUICIOS.includes(f.credibilidad)) {
      throw invalida(`la fila ${i + 1} tiene un juicio no reconocido`);
    }
    if (typeof f.verificada !== 'boolean') throw invalida(`la fila ${i + 1} tiene «verificada» con tipo incorrecto`);
    if (!Array.isArray(f.aspectos) || f.aspectos.some((a) => typeof a !== 'string' || !idsAspectos.has(a))) {
      throw invalida(`la fila ${i + 1} cita un aspecto inexistente`);
    }
    const enlace = enlaceInvalido(f.urlOIdentificador);
    if (enlace) throw invalida(enlace);
  }
  return m;
}
