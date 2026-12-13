// SCB-1001: simulador de respaldo y restauración con registros ficticios.
// Operaciones predefinidas sobre el modelo; sin eval ni bases reales.
export interface Registro {
  id: number;
  producto: string;
  existencias: number;
}
export interface Respaldo {
  id: string;
  tipo: 'completo' | 'incremental';
  momento: string;
  baseId?: string;
  snapshot: Registro[];
  cambiosIncluidos: string[];
  vacio: boolean;
  secuencia: number;
}
export interface Evento {
  momento: string;
  tipo: string;
  descripcion: string;
  afectados: string;
  estadoResultante: string;
  esPuntoRestauracion?: boolean;
}
interface Cambio {
  momento: string;
  descripcion: string;
  secuencia: number;
}
export interface EstadoRespaldo {
  registros: Registro[];
  disponible: boolean;
  momentoFalla?: string;
  respaldos: Respaldo[];
  eventos: Evento[];
  cambios: Cambio[];
  tiempo: number;
  secuencia: number;
  cambiosDesdeUltimoRespaldo: string[];
  pasoGuiado: number;
  mensaje: string;
}

const INICIALES: Registro[] = [
  { id: 1, producto: 'Teclado', existencias: 10 },
  { id: 2, producto: 'Mouse', existencias: 25 },
  { id: 3, producto: 'Monitor', existencias: 4 },
];

export const PASOS_GUIADOS = [
  'T1 · venta: Mouse 25 → 24',
  'T2 · entrada: Monitor 4 → 6 y alta de Cable (50)',
];

function resumen(registros: Registro[]): string {
  return registros.map((r) => `${r.producto} ${r.existencias}`).join(', ') || 'sin registros';
}
function clonar(e: EstadoRespaldo): EstadoRespaldo {
  return JSON.parse(JSON.stringify(e)) as EstadoRespaldo;
}

/** Estado T0 sin ningún respaldo todavía. */
export function estadoBase(): EstadoRespaldo {
  return {
    registros: INICIALES.map((r) => ({ ...r })),
    disponible: true,
    respaldos: [],
    eventos: [
      {
        momento: 'T0',
        tipo: 'estado inicial',
        descripcion: 'Inventario ficticio inicial con 3 registros.',
        afectados: 'Teclado, Mouse, Monitor',
        estadoResultante: resumen(INICIALES),
      },
    ],
    cambios: [],
    tiempo: 0,
    secuencia: 0,
    cambiosDesdeUltimoRespaldo: [],
    pasoGuiado: 0,
    mensaje: 'T0: estado inicial. Toma primero un respaldo completo (B0).',
  };
}

/** Ejemplo precargado: T0 con el respaldo completo B0 ya tomado. */
export function estadoPrecargado(): EstadoRespaldo {
  return respaldoCompleto(estadoBase());
}

function exigirDisponible(e: EstadoRespaldo, accion: string): void {
  if (!e.disponible) {
    throw new Error(
      `La base está no disponible por la falla simulada (${e.momentoFalla}): no se puede ${accion}. Restaura desde un respaldo para recuperarla.`,
    );
  }
}

export function respaldoCompleto(estado: EstadoRespaldo): EstadoRespaldo {
  exigirDisponible(estado, 'tomar un respaldo');
  const e = clonar(estado);
  const id = `B${e.respaldos.length}`;
  e.respaldos.push({
    id,
    tipo: 'completo',
    momento: `T${e.tiempo}`,
    snapshot: e.registros.map((r) => ({ ...r })),
    cambiosIncluidos: [...e.cambiosDesdeUltimoRespaldo],
    vacio: false,
    secuencia: e.secuencia,
  });
  e.cambiosDesdeUltimoRespaldo = [];
  e.eventos.push({
    momento: `T${e.tiempo}`,
    tipo: 'respaldo completo',
    descripcion: `Respaldo completo ${id}: copia de los ${e.registros.length} registros.`,
    afectados: e.registros.map((r) => r.producto).join(', '),
    estadoResultante: resumen(e.registros),
  });
  e.mensaje = `Respaldo completo ${id} tomado en T${e.tiempo}. Un respaldo solo sirve si la restauración está probada.`;
  return e;
}

export function respaldoIncremental(estado: EstadoRespaldo): EstadoRespaldo {
  exigirDisponible(estado, 'tomar un respaldo');
  const completo = [...estado.respaldos].reverse().find((r) => r.tipo === 'completo');
  if (!completo) {
    throw new Error(
      'Respaldo incremental sin respaldo completo previo: un incremental solo guarda los cambios desde el último respaldo, así que primero toma un respaldo completo.',
    );
  }
  const e = clonar(estado);
  const id = `B${e.respaldos.length}`;
  const cambios = [...e.cambiosDesdeUltimoRespaldo];
  e.respaldos.push({
    id,
    tipo: 'incremental',
    momento: `T${e.tiempo}`,
    baseId: completo.id,
    snapshot: e.registros.map((r) => ({ ...r })),
    cambiosIncluidos: cambios,
    vacio: cambios.length === 0,
    secuencia: e.secuencia,
  });
  e.cambiosDesdeUltimoRespaldo = [];
  e.eventos.push({
    momento: `T${e.tiempo}`,
    tipo: 'respaldo incremental',
    descripcion:
      cambios.length === 0
        ? `Respaldo incremental ${id} vacío: no hubo cambios desde el respaldo anterior.`
        : `Respaldo incremental ${id} sobre ${completo.id}: solo el cambio «${cambios.join('; ')}».`,
    afectados: cambios.length === 0 ? 'ninguno' : cambios.join('; '),
    estadoResultante: resumen(e.registros),
  });
  e.mensaje =
    cambios.length === 0
      ? `Respaldo incremental ${id} registrado vacío: restaurar con él da el mismo estado que ${completo.id}.`
      : `Respaldo incremental ${id} tomado: guarda solo los cambios desde el respaldo anterior y se restaura aplicando ${completo.id} + ${id}.`;
  return e;
}

export function aplicarCambioGuiado(estado: EstadoRespaldo): EstadoRespaldo {
  exigirDisponible(estado, 'aplicar cambios');
  if (estado.pasoGuiado >= PASOS_GUIADOS.length) {
    throw new Error('Ya se aplicaron los dos cambios guiados (T1 y T2). Puedes simular la falla o reiniciar.');
  }
  const e = clonar(estado);
  e.tiempo++;
  e.secuencia++;
  let descripcion: string;
  let afectados: string;
  if (e.pasoGuiado === 0) {
    const mouse = e.registros.find((r) => r.producto === 'Mouse')!;
    mouse.existencias = 24;
    descripcion = 'Venta: Mouse 25 → 24.';
    afectados = 'Mouse';
  } else {
    const monitor = e.registros.find((r) => r.producto === 'Monitor')!;
    monitor.existencias = 6;
    e.registros.push({ id: 4, producto: 'Cable', existencias: 50 });
    descripcion = 'Entrada: Monitor 4 → 6 y alta de Cable con 50.';
    afectados = 'Monitor, Cable';
  }
  e.pasoGuiado++;
  e.cambios.push({ momento: `T${e.tiempo}`, descripcion, secuencia: e.secuencia });
  e.cambiosDesdeUltimoRespaldo.push(descripcion);
  e.eventos.push({
    momento: `T${e.tiempo}`,
    tipo: 'cambio',
    descripcion,
    afectados,
    estadoResultante: resumen(e.registros),
  });
  e.mensaje = `T${e.tiempo}: ${descripcion} Si restauras a un punto anterior, este cambio se perderá.`;
  return e;
}

export function simularFalla(estado: EstadoRespaldo): EstadoRespaldo {
  if (!estado.disponible) throw new Error('La base ya está no disponible por la falla simulada anterior.');
  const e = clonar(estado);
  e.tiempo++;
  e.disponible = false;
  e.momentoFalla = `T${e.tiempo}`;
  e.eventos.push({
    momento: `T${e.tiempo}`,
    tipo: 'falla simulada',
    descripcion: 'Falla simulada: la base queda no disponible.',
    afectados: 'toda la base',
    estadoResultante: 'no disponible',
  });
  e.mensaje = `Falla simulada en T${e.tiempo}: la base no está disponible. Solo un respaldo previo permite restaurarla.`;
  return e;
}

/** Cambios posteriores al respaldo que se perderían al restaurar a ese punto. */
export function cambiosQueSePerderian(estado: EstadoRespaldo, respaldoId: string): string[] {
  const respaldo = estado.respaldos.find((r) => r.id === respaldoId);
  if (!respaldo) return [];
  return estado.cambios
    .filter((c) => c.secuencia > respaldo.secuencia)
    .map((c) => `${c.momento}: ${c.descripcion}`);
}

export function restaurar(estado: EstadoRespaldo, respaldoId: string): EstadoRespaldo {
  if (estado.respaldos.length === 0) {
    throw new Error('No se puede restaurar: primero toma un respaldo. Sin respaldo previo no hay punto al que volver.');
  }
  const respaldo = estado.respaldos.find((r) => r.id === respaldoId);
  if (!respaldo) {
    throw new Error(`Respaldo inexistente: «${respaldoId}». Respaldos disponibles: ${estado.respaldos.map((r) => r.id).join(', ')}.`);
  }
  if (!estado.disponible && estado.momentoFalla) {
    const tRespaldo = Number(respaldo.momento.slice(1));
    const tFalla = Number(estado.momentoFalla.slice(1));
    if (tRespaldo > tFalla) {
      throw new Error(
        `No se puede restaurar a ${respaldo.id} (${respaldo.momento}): es un punto posterior a la falla (${estado.momentoFalla}). Elige un respaldo anterior a la falla.`,
      );
    }
  }
  const perdidos = cambiosQueSePerderian(estado, respaldoId);
  const e = clonar(estado);
  const cadena =
    respaldo.tipo === 'incremental' ? `${respaldo.baseId} + ${respaldo.id}` : respaldo.id;
  e.registros = respaldo.snapshot.map((r) => ({ ...r }));
  e.disponible = true;
  e.momentoFalla = undefined;
  e.cambios = e.cambios.filter((c) => c.secuencia <= respaldo.secuencia);
  e.cambiosDesdeUltimoRespaldo = [];
  e.eventos.push({
    momento: respaldo.momento,
    tipo: 'restauración (punto de restauración)',
    descripcion: `Restaurado al punto ${respaldo.momento} aplicando ${cadena}.`,
    afectados: perdidos.length ? `se pierden: ${perdidos.join('; ')}` : 'ninguno',
    estadoResultante: resumen(e.registros),
    esPuntoRestauracion: true,
  });
  const integridad = verificarIntegridad(e);
  e.mensaje =
    `Restauración a ${respaldo.momento} aplicando ${cadena}: se recuperaron ${e.registros.length} registros (${resumen(e.registros)}). ` +
    (perdidos.length
      ? `Se perdieron los cambios posteriores al punto restaurado: ${perdidos.join('; ')}. `
      : 'No se perdió ningún cambio posterior. ') +
    `Integridad: ${integridad.mensaje} Para perder menos harían falta respaldos más frecuentes o registro de transacciones/archivado continuo, según el DBMS.`;
  return e;
}

export interface Integridad {
  ok: boolean;
  conteo: number;
  suma: number;
  mensaje: string;
}
export function verificarIntegridad(estado: EstadoRespaldo): Integridad {
  if (!estado.disponible) {
    return {
      ok: false,
      conteo: 0,
      suma: 0,
      mensaje:
        'verificación de integridad fallida: la base está no disponible por la falla, así que no se puede comprobar nada hasta restaurar desde un respaldo.',
    };
  }
  const conteo = estado.registros.length;
  const suma = estado.registros.reduce((s, r) => s + r.existencias, 0);
  const idsUnicos = new Set(estado.registros.map((r) => r.id)).size === conteo;
  const ok = idsUnicos && estado.registros.every((r) => r.existencias >= 0);
  return {
    ok,
    conteo,
    suma,
    mensaje: ok
      ? `integridad «ok»: ${conteo} registros, suma de existencias ${suma}, sin ids duplicados ni existencias negativas.`
      : 'verificación de integridad fallida: hay ids duplicados o existencias negativas; revisa el último respaldo.',
  };
}
