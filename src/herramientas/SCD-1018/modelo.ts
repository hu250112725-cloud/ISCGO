// SCD-1018: laboratorio de compuertas virtuales.
// Circuito combinacional acotado con selectores; sin eval ni código libre.

export type TipoCompuerta = 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR';
export type Bit = 0 | 1;
/** Fuente de un terminal: entrada A/B/C, compuerta G1…G4 o sin conectar. */
export type Fuente = 'sin-conectar' | 'A' | 'B' | 'C' | 'G1' | 'G2' | 'G3' | 'G4';

export interface Compuerta {
  tipo: TipoCompuerta;
  entrada1: Fuente;
  entrada2: Fuente;
}

export interface FilaVerdad {
  a: Bit;
  b: Bit;
  c: Bit;
  f: Bit;
}

export interface Resultado {
  salida: Bit;
  /** Valores de las compuertas usadas por F, en orden de evaluación. */
  pasos: { compuerta: string; descripcion: string; valor: Bit }[];
  explicacion: string;
  tabla: FilaVerdad[];
}

export const MAX_COMPUERTAS = 4;
export const MAX_NIVELES = 2;
export const TIPOS: TipoCompuerta[] = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR'];

function operar(tipo: TipoCompuerta, x: Bit, y: Bit): Bit {
  switch (tipo) {
    case 'AND':
      return x === 1 && y === 1 ? 1 : 0;
    case 'OR':
      return x === 1 || y === 1 ? 1 : 0;
    case 'NOT':
      return x === 1 ? 0 : 1;
    case 'NAND':
      return x === 1 && y === 1 ? 0 : 1;
    case 'NOR':
      return x === 0 && y === 0 ? 1 : 0;
    case 'XOR':
      return x !== y ? 1 : 0;
  }
}

interface Evaluacion {
  valor: Bit;
  nivel: number;
  pasos: Resultado['pasos'];
}

function evaluarCompuerta(
  indice: number,
  compuertas: Compuerta[],
  entradas: Record<'A' | 'B' | 'C', Bit>,
  visitando: number[],
  memo: Map<number, Evaluacion>,
): Evaluacion {
  const etiqueta = `G${indice + 1}`;
  if (visitando.includes(indice)) {
    throw new Error(
      `Ciclo detectado: la compuerta ${etiqueta} se alimenta de sí misma (directa o indirectamente). Eso sería lógica secuencial, que queda fuera de esta herramienta combinacional.`,
    );
  }
  const guardada = memo.get(indice);
  if (guardada) return guardada;
  const compuerta = compuertas[indice];
  if (!compuerta) {
    throw new Error(`La compuerta ${etiqueta} no existe en el circuito.`);
  }
  if (!TIPOS.includes(compuerta.tipo)) {
    throw new Error(`Tipo de compuerta no reconocido en ${etiqueta}.`);
  }
  if (compuerta.tipo === 'NOT' && compuerta.entrada2 !== 'sin-conectar') {
    throw new Error(
      `La compuerta ${etiqueta} es NOT y solo usa un terminal: deja el terminal 2 «sin conectar» y usa solo el terminal 1.`,
    );
  }

  const resolverFuente = (fuente: Fuente, terminal: number): { valor: Bit; nivel: number } => {
    if (fuente === 'sin-conectar') {
      throw new Error(
        `Terminal sin conectar: el terminal ${terminal} de la compuerta ${etiqueta} (${compuerta.tipo}) está «sin conectar» y F depende de ella; elige una entrada o una compuerta anterior.`,
      );
    }
    if (fuente === 'A' || fuente === 'B' || fuente === 'C') {
      return { valor: entradas[fuente], nivel: 0 };
    }
    const otro = Number(fuente.slice(1)) - 1;
    if (otro < 0 || otro >= compuertas.length) {
      throw new Error(
        `El terminal ${terminal} de ${etiqueta} apunta a ${fuente}, que no existe en el circuito.`,
      );
    }
    const sub = evaluarCompuerta(otro, compuertas, entradas, [...visitando, indice], memo);
    return { valor: sub.valor, nivel: sub.nivel };
  };

  const t1 = resolverFuente(compuerta.entrada1, 1);
  const pasos: Resultado['pasos'] = [];
  let valor: Bit;
  let descripcion: string;
  let nivel: number;
  if (compuerta.tipo === 'NOT') {
    valor = operar('NOT', t1.valor, 0);
    descripcion = `NOT(${compuerta.entrada1}=${t1.valor})=${valor}`;
    nivel = t1.nivel + 1;
  } else {
    const t2 = resolverFuente(compuerta.entrada2, 2);
    valor = operar(compuerta.tipo, t1.valor, t2.valor);
    descripcion = `${compuerta.tipo}(${compuerta.entrada1}=${t1.valor}, ${compuerta.entrada2}=${t2.valor})=${valor}`;
    nivel = Math.max(t1.nivel, t2.nivel) + 1;
  }
  if (nivel > MAX_NIVELES) {
    throw new Error(
      `Límite de niveles: ${etiqueta} quedaría en el nivel ${nivel} y esta herramienta admite hasta ${MAX_NIVELES} niveles de compuertas.`,
    );
  }
  // Pasos de las compuertas previas en orden de evaluación, sin duplicar.
  for (const fuente of [compuerta.entrada1, compuerta.entrada2]) {
    if (fuente.startsWith('G')) {
      const sub = memo.get(Number(fuente.slice(1)) - 1);
      if (sub) {
        for (const paso of sub.pasos) {
          if (!pasos.some((p) => p.compuerta === paso.compuerta)) pasos.push(paso);
        }
      }
    }
  }
  pasos.push({ compuerta: etiqueta, descripcion, valor });
  const evaluacion: Evaluacion = { valor, nivel, pasos };
  memo.set(indice, evaluacion);
  return evaluacion;
}

export function evaluarCircuito(
  compuertas: Compuerta[],
  salida: string,
  entradas: Record<'A' | 'B' | 'C', Bit>,
): Resultado {
  if (compuertas.length > MAX_COMPUERTAS) {
    throw new Error(
      `Límite alcanzado: máximo ${MAX_COMPUERTAS} compuertas en esta herramienta.`,
    );
  }
  if (salida === '' || salida === 'sin-asignar') {
    throw new Error(
      'Salida sin compuerta asignada: elige qué compuerta produce F para ver su valor y la tabla de verdad.',
    );
  }
  const indiceSalida = Number(salida.slice(1)) - 1;
  if (!/^G[1-4]$/.test(salida) || indiceSalida >= compuertas.length) {
    throw new Error(`La salida F apunta a ${salida}, que no existe en el circuito.`);
  }
  for (const letra of ['A', 'B', 'C'] as const) {
    if (entradas[letra] !== 0 && entradas[letra] !== 1) {
      throw new Error(`La entrada ${letra} debe valer 0 o 1.`);
    }
  }

  const actual = evaluarCompuerta(indiceSalida, compuertas, entradas, [], new Map());
  const tabla: FilaVerdad[] = [];
  for (let i = 0; i < 8; i++) {
    const a = ((i >> 2) & 1) as Bit;
    const b = ((i >> 1) & 1) as Bit;
    const c = (i & 1) as Bit;
    const fila = evaluarCompuerta(indiceSalida, compuertas, { A: a, B: b, C: c }, [], new Map());
    tabla.push({ a, b, c, f: fila.valor });
  }

  return {
    salida: actual.valor,
    pasos: actual.pasos,
    explicacion: `${actual.pasos.map((p) => p.descripcion).join('; ')}; por tanto F = ${actual.valor}.`,
    tabla,
  };
}
