// Comparador de recorridos SCC-1012: BFS, DFS y A* de repertorio cerrado,
// sin eval. Modelo declarado: costo 1 por paso ortogonal, vecinos en orden
// derecha, abajo, izquierda, arriba; A* con h = distancia Manhattan
// (×1 admisible; ×2 solo exploración, sin garantía de óptimo) y desempate
// por mayor g.
export type Algoritmo = 'BFS' | 'DFS' | 'A*';
export const ALGORITMOS: Algoritmo[] = ['BFS', 'DFS', 'A*'];

export interface Posicion {
  fila: number;
  columna: number;
}
export interface NodoExpandido extends Posicion {
  orden: number;
  g: number;
  h: number;
  f: number;
}
export interface ResultadoBusqueda {
  algoritmo: Algoritmo;
  expandidos: NodoExpandido[];
  camino: Posicion[] | null; // null = sin camino
  pasosCamino: number | null;
  optimo: boolean | null; // contra el óptimo BFS; null si sin camino
}

export const LABERINTO_INICIAL: string[] = ['S....', '###..', '.....', '.###.', 'G....'];
export const MIN_LADO = 3;
export const MAX_LADO = 8;

const VECINOS: [number, number][] = [
  [0, 1], // derecha
  [1, 0], // abajo
  [0, -1], // izquierda
  [-1, 0], // arriba
];

function clave(p: Posicion): string {
  return `${p.fila},${p.columna}`;
}

export function validarLaberinto(rejilla: string[]): { inicio: Posicion; meta: Posicion } {
  const filas = rejilla.length;
  if (filas < MIN_LADO || filas > MAX_LADO) {
    throw new Error(`La rejilla tiene ${filas} filas; debe tener entre ${MIN_LADO} y ${MAX_LADO}.`);
  }
  const columnas = rejilla[0].length;
  if (columnas < MIN_LADO || columnas > MAX_LADO) {
    throw new Error(`La rejilla tiene ${columnas} columnas; debe tener entre ${MIN_LADO} y ${MAX_LADO}.`);
  }
  let inicio: Posicion | null = null;
  let meta: Posicion | null = null;
  rejilla.forEach((filaTexto, f) => {
    if (filaTexto.length !== columnas) {
      throw new Error(`La fila ${f + 1} tiene ${filaTexto.length} celdas y las demás ${columnas}; la rejilla debe ser rectangular.`);
    }
    [...filaTexto].forEach((celda, c) => {
      if (!['S', 'G', '#', '.'].includes(celda)) {
        throw new Error(`Celda (${f},${c}) con símbolo «${celda}» no válido; usa S, G, # o .`);
      }
      if (celda === 'S') {
        if (inicio) throw new Error('Hay dos inicios (S); debe haber exactamente uno.');
        inicio = { fila: f, columna: c };
      }
      if (celda === 'G') {
        if (meta) throw new Error('Hay dos metas (G); debe haber exactamente una.');
        meta = { fila: f, columna: c };
      }
    });
  });
  if (!inicio) throw new Error('Falta el inicio (S) en la rejilla.');
  if (!meta) throw new Error('Falta la meta (G) en la rejilla.');
  if (clave(inicio) === clave(meta)) throw new Error('El inicio y la meta no pueden ser la misma celda.');
  return { inicio, meta };
}

function vecinosLibres(rejilla: string[], p: Posicion): Posicion[] {
  const resultado: Posicion[] = [];
  for (const [df, dc] of VECINOS) {
    const q = { fila: p.fila + df, columna: p.columna + dc };
    if (
      q.fila >= 0 &&
      q.fila < rejilla.length &&
      q.columna >= 0 &&
      q.columna < rejilla[0].length &&
      rejilla[q.fila][q.columna] !== '#'
    ) {
      resultado.push(q);
    }
  }
  return resultado;
}

function reconstruir(padres: Map<string, Posicion>, inicio: Posicion, meta: Posicion): Posicion[] {
  const camino: Posicion[] = [meta];
  while (clave(camino[0]) !== clave(inicio)) {
    camino.unshift(padres.get(clave(camino[0])) as Posicion);
  }
  return camino;
}

export function buscar(
  rejilla: string[],
  algoritmo: Algoritmo,
  factorHeuristica: 1 | 2 = 1,
): ResultadoBusqueda {
  const { inicio, meta } = validarLaberinto(rejilla);
  const h = (p: Posicion) =>
    factorHeuristica * (Math.abs(p.fila - meta.fila) + Math.abs(p.columna - meta.columna));
  const padres = new Map<string, Posicion>();
  const gDe = new Map<string, number>([[clave(inicio), 0]]);
  const expandidos: NodoExpandido[] = [];
  let alcanzado = false;

  function registrar(p: Posicion): void {
    const g = gDe.get(clave(p)) as number;
    expandidos.push({ ...p, orden: expandidos.length + 1, g, h: h(p), f: g + h(p) });
  }

  if (algoritmo === 'BFS') {
    const visitados = new Set([clave(inicio)]);
    const cola: Posicion[] = [inicio];
    while (cola.length > 0) {
      const p = cola.shift() as Posicion;
      registrar(p);
      if (clave(p) === clave(meta)) {
        alcanzado = true;
        break;
      }
      for (const q of vecinosLibres(rejilla, p)) {
        if (!visitados.has(clave(q))) {
          visitados.add(clave(q));
          padres.set(clave(q), p);
          gDe.set(clave(q), (gDe.get(clave(p)) as number) + 1);
          cola.push(q);
        }
      }
    }
  } else if (algoritmo === 'DFS') {
    // Pila: se apilan los vecinos en orden inverso para explorar primero
    // la derecha; visitado al apilar.
    const visitados = new Set([clave(inicio)]);
    const pila: Posicion[] = [inicio];
    while (pila.length > 0) {
      const p = pila.pop() as Posicion;
      registrar(p);
      if (clave(p) === clave(meta)) {
        alcanzado = true;
        break;
      }
      for (const q of [...vecinosLibres(rejilla, p)].reverse()) {
        if (!visitados.has(clave(q))) {
          visitados.add(clave(q));
          padres.set(clave(q), p);
          gDe.set(clave(q), (gDe.get(clave(p)) as number) + 1);
          pila.push(q);
        }
      }
    }
  } else {
    // A*: menor f; desempate por mayor g y luego orden de inserción.
    interface Entrada {
      p: Posicion;
      f: number;
      g: number;
      insercion: number;
    }
    const abiertos: Entrada[] = [{ p: inicio, f: h(inicio), g: 0, insercion: 0 }];
    const cerrados = new Set<string>();
    let contador = 0;
    while (abiertos.length > 0) {
      abiertos.sort((a, b) => a.f - b.f || b.g - a.g || a.insercion - b.insercion);
      const actual = abiertos.shift() as Entrada;
      if (cerrados.has(clave(actual.p))) continue;
      cerrados.add(clave(actual.p));
      registrar(actual.p);
      if (clave(actual.p) === clave(meta)) {
        alcanzado = true;
        break;
      }
      for (const q of vecinosLibres(rejilla, actual.p)) {
        const gNuevo = actual.g + 1;
        if (gNuevo < (gDe.get(clave(q)) ?? Infinity)) {
          gDe.set(clave(q), gNuevo);
          padres.set(clave(q), actual.p);
          contador++;
          abiertos.push({ p: q, f: gNuevo + h(q), g: gNuevo, insercion: contador });
        }
      }
    }
  }

  const camino = alcanzado ? reconstruir(padres, inicio, meta) : null;
  return {
    algoritmo,
    expandidos,
    camino,
    pasosCamino: camino ? camino.length - 1 : null,
    optimo: null, // lo fija comparar() contra BFS
  };
}

export function comparar(rejilla: string[], factorHeuristica: 1 | 2 = 1): ResultadoBusqueda[] {
  const resultados = ALGORITMOS.map((a) => buscar(rejilla, a, factorHeuristica));
  const optimo = resultados[0].pasosCamino; // BFS con costo uniforme es óptimo
  for (const r of resultados) {
    r.optimo = r.pasosCamino === null || optimo === null ? null : r.pasosCamino === optimo;
  }
  return resultados;
}

export type AccionCelda = 'pared' | 'inicio' | 'meta';

export function editarCelda(rejilla: string[], pos: Posicion, accion: AccionCelda): string[] {
  const { inicio, meta } = validarLaberinto(rejilla);
  const celda = rejilla[pos.fila]?.[pos.columna];
  if (celda === undefined) throw new Error(`La celda (${pos.fila},${pos.columna}) está fuera de la rejilla.`);
  const filas = rejilla.map((f) => [...f]);
  if (accion === 'pared') {
    if (celda === 'S') throw new Error('No se puede poner una pared sobre el inicio (S); mueve primero el inicio.');
    if (celda === 'G') throw new Error('No se puede poner una pared sobre la meta (G); mueve primero la meta.');
    filas[pos.fila][pos.columna] = celda === '#' ? '.' : '#';
  } else {
    const simbolo = accion === 'inicio' ? 'S' : 'G';
    const otro = accion === 'inicio' ? meta : inicio;
    if (clave(pos) === clave(otro)) {
      throw new Error(
        accion === 'inicio'
          ? 'El inicio no puede coincidir con la meta (G).'
          : 'La meta no puede coincidir con el inicio (S).',
      );
    }
    if (celda === '#') {
      throw new Error(`No se puede poner ${accion === 'inicio' ? 'el inicio' : 'la meta'} sobre una pared; primero quita la pared.`);
    }
    const anterior = accion === 'inicio' ? inicio : meta;
    filas[anterior.fila][anterior.columna] = '.';
    filas[pos.fila][pos.columna] = simbolo;
  }
  const nueva = filas.map((f) => f.join(''));
  validarLaberinto(nueva);
  return nueva;
}

export function redimensionar(rejilla: string[], filas: number, columnas: number): string[] {
  if (!Number.isInteger(filas) || filas < MIN_LADO || filas > MAX_LADO) {
    throw new Error(`El número de filas debe estar entre ${MIN_LADO} y ${MAX_LADO}.`);
  }
  if (!Number.isInteger(columnas) || columnas < MIN_LADO || columnas > MAX_LADO) {
    throw new Error(`El número de columnas debe estar entre ${MIN_LADO} y ${MAX_LADO}.`);
  }
  const { inicio, meta } = validarLaberinto(rejilla);
  if (inicio.fila >= filas || inicio.columna >= columnas) {
    throw new Error('Al reducir la rejilla el inicio (S) quedaría fuera; muévelo antes de reducir.');
  }
  if (meta.fila >= filas || meta.columna >= columnas) {
    throw new Error('Al reducir la rejilla la meta (G) quedaría fuera; muévela antes de reducir.');
  }
  const nueva: string[] = [];
  for (let f = 0; f < filas; f++) {
    let filaTexto = '';
    for (let c = 0; c < columnas; c++) filaTexto += rejilla[f]?.[c] ?? '.';
    nueva.push(filaTexto);
  }
  validarLaberinto(nueva);
  return nueva;
}
