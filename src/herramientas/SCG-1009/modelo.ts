// Ruta crítica SCG-1009: CPM con dependencias fin-inicio, sin eval.
// Fuera de alcance v1 (declarado en la especificación): desfases, calendarios,
// nivelación de recursos y costos.
export interface ActividadEntrada {
  id: string;
  nombre: string;
  duracion: string; // texto editable; se parsea aquí
  predecesoras: string; // "C, D" o "" 
}
export interface FilaCPM {
  id: string;
  nombre: string;
  duracion: number;
  predecesoras: string[];
  es: number;
  ef: number;
  ls: number;
  lf: number;
  holgura: number;
  critica: boolean;
}
export interface ResultadoCPM {
  filas: FilaCPM[];
  duracionProyecto: number;
  rutaCritica: string[];
  interpretacion: string[];
}

export const MAX_ACTIVIDADES = 12;

export const EJEMPLO: ActividadEntrada[] = [
  { id: 'A', nombre: 'Requisitos', duracion: '3', predecesoras: '' },
  { id: 'B', nombre: 'Diseño', duracion: '4', predecesoras: 'A' },
  { id: 'C', nombre: 'Backend', duracion: '6', predecesoras: 'B' },
  { id: 'D', nombre: 'Frontend', duracion: '5', predecesoras: 'B' },
  { id: 'E', nombre: 'Pruebas', duracion: '3', predecesoras: 'C, D' },
  { id: 'F', nombre: 'Despliegue', duracion: '1', predecesoras: 'E' },
];

interface Actividad {
  id: string;
  nombre: string;
  duracion: number;
  predecesoras: string[];
}

function parsear(entradas: ActividadEntrada[]): Actividad[] {
  if (entradas.length === 0) {
    throw new Error('La tabla está vacía: agrega al menos una actividad.');
  }
  if (entradas.length > MAX_ACTIVIDADES) {
    throw new Error(`Máximo ${MAX_ACTIVIDADES} actividades; la tabla tiene ${entradas.length}.`);
  }
  const ids = new Set<string>();
  const actividades = entradas.map((e, i) => {
    const id = e.id.trim().toUpperCase();
    if (!/^[A-Z][A-Z0-9]?$/.test(id)) {
      throw new Error(`Fila ${i + 1}: el id «${e.id}» no es válido; usa una o dos letras/números, por ejemplo A o A1.`);
    }
    if (ids.has(id)) throw new Error(`Id duplicado: «${id}» aparece más de una vez; cada actividad necesita un id único.`);
    ids.add(id);
    const nombre = e.nombre.trim();
    if (nombre === '') throw new Error(`Actividad ${id}: escribe un nombre.`);
    const durTexto = e.duracion.trim();
    if (!/^-?\d+(\.\d+)?$/.test(durTexto)) {
      throw new Error(`Actividad ${id}: la duración «${e.duracion}» no es un número.`);
    }
    const duracion = Number(durTexto);
    if (duracion < 0) throw new Error(`Actividad ${id}: la duración no puede ser negativa (${duracion}); usa 0 para un hito.`);
    if (duracion > 365) throw new Error(`Actividad ${id}: la duración ${duracion} supera el máximo de 365 días.`);
    const predecesoras = e.predecesoras
      .split(',')
      .map((p) => p.trim().toUpperCase())
      .filter((p) => p !== '');
    if (predecesoras.includes(id)) {
      throw new Error(`Actividad ${id}: no puede ser predecesora de sí misma.`);
    }
    if (new Set(predecesoras).size !== predecesoras.length) {
      throw new Error(`Actividad ${id}: hay una predecesora repetida en «${e.predecesoras}».`);
    }
    return { id, nombre, duracion, predecesoras };
  });
  for (const a of actividades) {
    for (const p of a.predecesoras) {
      if (!ids.has(p)) {
        throw new Error(`Actividad ${a.id}: la predecesora «${p}» no existe en la tabla; elige ids existentes.`);
      }
    }
  }
  return actividades;
}

function ordenTopologico(actividades: Actividad[]): Actividad[] {
  const porId = new Map(actividades.map((a) => [a.id, a]));
  const estado = new Map<string, 'visitando' | 'listo'>();
  const orden: Actividad[] = [];
  const pila: string[] = [];
  function visitar(a: Actividad): void {
    const e = estado.get(a.id);
    if (e === 'listo') return;
    if (e === 'visitando') {
      const ciclo = [...pila.slice(pila.indexOf(a.id)), a.id];
      throw new Error(
        `Ciclo de dependencias: ${ciclo.join(' → ')}. Una actividad del ciclo nunca podría empezar; rompe el ciclo quitando una predecesora.`,
      );
    }
    estado.set(a.id, 'visitando');
    pila.push(a.id);
    for (const p of a.predecesoras) visitar(porId.get(p) as Actividad);
    pila.pop();
    estado.set(a.id, 'listo');
    orden.push(a);
  }
  for (const a of actividades) visitar(a);
  return orden;
}

export function calcular(entradas: ActividadEntrada[]): ResultadoCPM {
  const actividades = parsear(entradas);
  const orden = ordenTopologico(actividades);
  const es = new Map<string, number>();
  const ef = new Map<string, number>();
  for (const a of orden) {
    const inicio = a.predecesoras.length === 0 ? 0 : Math.max(...a.predecesoras.map((p) => ef.get(p) as number));
    es.set(a.id, inicio);
    ef.set(a.id, inicio + a.duracion);
  }
  const duracionProyecto = Math.max(...actividades.map((a) => ef.get(a.id) as number));
  const sucesoras = new Map<string, string[]>(actividades.map((a) => [a.id, []]));
  for (const a of actividades) {
    for (const p of a.predecesoras) (sucesoras.get(p) as string[]).push(a.id);
  }
  const ls = new Map<string, number>();
  const lf = new Map<string, number>();
  for (const a of [...orden].reverse()) {
    const sucs = sucesoras.get(a.id) as string[];
    const fin = sucs.length === 0 ? duracionProyecto : Math.min(...sucs.map((s) => ls.get(s) as number));
    lf.set(a.id, fin);
    ls.set(a.id, fin - a.duracion);
  }
  const filas: FilaCPM[] = actividades.map((a) => {
    const holgura = (ls.get(a.id) as number) - (es.get(a.id) as number);
    return {
      id: a.id,
      nombre: a.nombre,
      duracion: a.duracion,
      predecesoras: a.predecesoras,
      es: es.get(a.id) as number,
      ef: ef.get(a.id) as number,
      ls: ls.get(a.id) as number,
      lf: lf.get(a.id) as number,
      holgura,
      critica: Math.abs(holgura) < 1e-9,
    };
  });
  // Una ruta crítica: cadena de actividades críticas enlazadas (EF de la
  // predecesora = ES de la siguiente) que termina en la duración del proyecto.
  const porId = new Map(filas.map((f) => [f.id, f]));
  const finales = filas.filter((f) => f.critica && f.ef === duracionProyecto);
  let rutaCritica: string[] = [];
  if (finales.length > 0) {
    const cadena: string[] = [];
    let actual: FilaCPM | undefined = finales[0];
    while (actual) {
      cadena.unshift(actual.id);
      actual = actual.predecesoras
        .map((p) => porId.get(p) as FilaCPM)
        .find((p) => p.critica && p.ef === (porId.get(cadena[0]) as FilaCPM).es);
    }
    rutaCritica = cadena;
  }
  const criticas = filas.filter((f) => f.critica).map((f) => f.id);
  const interpretacion: string[] = [
    `El proyecto dura ${duracionProyecto} días. Ruta crítica: ${rutaCritica.join('-') || criticas.join(', ')} (holgura cero: cualquier retraso ahí mueve la fecha final).`,
  ];
  for (const f of filas.filter((x) => !x.critica)) {
    interpretacion.push(
      `${f.id} (${f.nombre}) puede retrasarse ${f.holgura} día${f.holgura === 1 ? '' : 's'} sin mover la fecha final (holgura total = LS − ES = ${f.ls} − ${f.es}).`,
    );
  }
  if (filas.every((f) => f.critica)) {
    interpretacion.push('Todas las actividades son críticas: no hay holgura en ninguna.');
  }
  return { filas, duracionProyecto, rutaCritica, interpretacion };
}
