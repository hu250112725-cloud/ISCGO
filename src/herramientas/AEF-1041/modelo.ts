// AEF-1041: tablas de verdad. Parser propio (descenso recursivo), sin eval.
// Repertorio acotado: variables p, q, r, s y operadores ¬ ∧ ∨ → ↔ ⊕.
export type CodigoError =
  | 'expresion_vacia' | 'simbolo_no_valido' | 'parentesis_sin_cerrar'
  | 'parentesis_sobra' | 'variable_no_declarada' | 'demasiadas_variables'
  | 'falta_operando' | 'falta_operador' | 'parentesis_vacios' | 'demasiado_larga';

export class ErrorLogica extends Error {
  codigo: CodigoError;
  constructor(codigo: CodigoError, mensaje: string) {
    super(mensaje);
    this.codigo = codigo;
  }
}

type Nodo =
  | { tipo: 'variable'; nombre: string }
  | { tipo: 'negacion'; hijo: Nodo }
  | { tipo: 'binario'; operador: string; izquierdo: Nodo; derecho: Nodo };

interface Token { simbolo: string; posicion: number }

const VARIABLES = ['p', 'q', 'r', 's'];
const SIMBOLOS = '¬∧∨→↔⊕()~!&|^';

function validarYTokenizar(texto: string): Token[] {
  if (texto.trim() === '') {
    throw new ErrorLogica('expresion_vacia', 'La expresión está vacía: escribe algo como p → q.');
  }
  if (texto.length > 100) {
    throw new ErrorLogica('demasiado_larga', 'La expresión es demasiado larga: máximo 100 caracteres.');
  }
  // 1) Símbolos no válidos (antes que variables, según la especificación).
  const letras: { letra: string; posicion: number }[] = [];
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (/\s/.test(c) || SIMBOLOS.includes(c)) continue;
    if (c === '-' && texto[i + 1] === '>') { i++; continue; }
    if (c === '<' && texto[i + 1] === '-' && texto[i + 2] === '>') { i += 2; continue; }
    if (/[A-Za-z]/.test(c)) { letras.push({ letra: c, posicion: i + 1 }); continue; }
    throw new ErrorLogica(
      'simbolo_no_valido',
      `Símbolo no válido «${c}» en la posición ${i + 1}: usa solo p, q, r, s, ¬ ∧ ∨ → ↔ ⊕ y paréntesis.`,
    );
  }
  // 2) Demasiadas variables distintas, 3) variable no declarada.
  const distintas = [...new Set(letras.map((l) => l.letra))];
  if (distintas.length > 4) {
    throw new ErrorLogica(
      'demasiadas_variables',
      `Demasiadas variables (${distintas.length}): el máximo es 4 (p, q, r, s), es decir, 16 filas.`,
    );
  }
  for (const { letra, posicion } of letras) {
    if (!VARIABLES.includes(letra)) {
      throw new ErrorLogica(
        'variable_no_declarada',
        `Variable no declarada «${letra}» en la posición ${posicion}: solo puedes usar p, q, r y s en minúscula.`,
      );
    }
  }
  // Tokenizar normalizando alias de teclado.
  const tokens: Token[] = [];
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (/\s/.test(c)) continue;
    if (texto.startsWith('<->', i)) { tokens.push({ simbolo: '↔', posicion: i + 1 }); i += 2; continue; }
    if (texto.startsWith('->', i)) { tokens.push({ simbolo: '→', posicion: i + 1 }); i++; continue; }
    const alias: Record<string, string> = { '~': '¬', '!': '¬', '&': '∧', '|': '∨', '^': '⊕' };
    tokens.push({ simbolo: alias[c] ?? c, posicion: i + 1 });
  }
  return tokens;
}

class Parser {
  private i = 0;
  constructor(private tokens: Token[]) {}
  private actual(): Token | undefined { return this.tokens[this.i]; }
  private consumir(simbolo?: string): Token | undefined {
    const t = this.actual();
    if (t && (simbolo === undefined || t.simbolo === simbolo)) { this.i++; return t; }
    return undefined;
  }
  parsear(): Nodo {
    const nodo = this.iff();
    const resto = this.actual();
    if (resto) {
      if (resto.simbolo === ')') {
        throw new ErrorLogica('parentesis_sobra',
          `Sobra un paréntesis de cierre en la posición ${resto.posicion}: no tiene su paréntesis de apertura.`);
      }
      throw new ErrorLogica('falta_operador',
        `Falta un operador antes de «${resto.simbolo}» (posición ${resto.posicion}): escribe por ejemplo p ∧ q.`);
    }
    return nodo;
  }
  // Precedencia de menor a mayor: ↔, → (derecha), ∨, ⊕, ∧, ¬.
  private iff(): Nodo {
    let n = this.implicacion();
    while (this.consumir('↔')) n = { tipo: 'binario', operador: '↔', izquierdo: n, derecho: this.implicacion() };
    return n;
  }
  private implicacion(): Nodo {
    const n = this.disyuncion();
    if (this.consumir('→')) {
      return { tipo: 'binario', operador: '→', izquierdo: n, derecho: this.implicacion() };
    }
    return n;
  }
  private disyuncion(): Nodo { return this.binarioIzquierda('∨', () => this.xor()); }
  private xor(): Nodo { return this.binarioIzquierda('⊕', () => this.conjuncion()); }
  private conjuncion(): Nodo { return this.binarioIzquierda('∧', () => this.unario()); }
  private binarioIzquierda(operador: string, siguiente: () => Nodo): Nodo {
    let n = siguiente();
    while (this.consumir(operador)) {
      n = { tipo: 'binario', operador, izquierdo: n, derecho: siguiente() };
    }
    return n;
  }
  private unario(): Nodo {
    if (this.consumir('¬')) return { tipo: 'negacion', hijo: this.unario() };
    return this.atomo();
  }
  private atomo(): Nodo {
    const t = this.actual();
    if (!t) {
      throw new ErrorLogica('falta_operando',
        'Falta un operando al final de la expresión: después de un operador debe venir una variable o un paréntesis.');
    }
    if (VARIABLES.includes(t.simbolo)) { this.i++; return { tipo: 'variable', nombre: t.simbolo }; }
    if (t.simbolo === '(') {
      this.i++;
      const siguiente = this.actual();
      if (siguiente?.simbolo === ')') {
        throw new ErrorLogica('parentesis_vacios',
          `Paréntesis vacíos en la posición ${t.posicion}: escribe una expresión dentro.`);
      }
      const nodo = this.iff();
      if (!this.consumir(')')) {
        throw new ErrorLogica('parentesis_sin_cerrar',
          `Paréntesis sin cerrar: el que abre en la posición ${t.posicion} necesita su «)».`);
      }
      return nodo;
    }
    throw new ErrorLogica('falta_operando',
      `Falta un operando antes de «${t.simbolo}» (posición ${t.posicion}): un operador binario necesita una expresión a cada lado.`);
  }
}

export function formatear(nodo: Nodo): string {
  if (nodo.tipo === 'variable') return nodo.nombre;
  if (nodo.tipo === 'negacion') {
    return nodo.hijo.tipo === 'binario' ? `¬${formatear(nodo.hijo)}` : `¬${formatear(nodo.hijo)}`;
  }
  return `(${formatear(nodo.izquierdo)} ${nodo.operador} ${formatear(nodo.derecho)})`;
}

function evaluar(nodo: Nodo, valores: Record<string, boolean>): boolean {
  if (nodo.tipo === 'variable') return valores[nodo.nombre];
  if (nodo.tipo === 'negacion') return !evaluar(nodo.hijo, valores);
  const a = evaluar(nodo.izquierdo, valores);
  const b = evaluar(nodo.derecho, valores);
  switch (nodo.operador) {
    case '∧': return a && b;
    case '∨': return a || b;
    case '⊕': return a !== b;
    case '→': return !a || b;
    default: return a === b; // ↔
  }
}

function variablesDe(nodo: Nodo, acc = new Set<string>()): string[] {
  if (nodo.tipo === 'variable') acc.add(nodo.nombre);
  else if (nodo.tipo === 'negacion') variablesDe(nodo.hijo, acc);
  else { variablesDe(nodo.izquierdo, acc); variablesDe(nodo.derecho, acc); }
  return VARIABLES.filter((v) => acc.has(v));
}

/** Subexpresiones compuestas en postorden, sin duplicar. */
function subexpresiones(nodo: Nodo): Nodo[] {
  const lista: Nodo[] = [];
  const vistos = new Set<string>();
  const visitar = (n: Nodo) => {
    if (n.tipo === 'negacion') visitar(n.hijo);
    else if (n.tipo === 'binario') { visitar(n.izquierdo); visitar(n.derecho); }
    if (n.tipo !== 'variable') {
      const texto = formatear(n);
      if (!vistos.has(texto)) { vistos.add(texto); lista.push(n); }
    }
  };
  visitar(nodo);
  return lista;
}

function asignaciones(variables: string[]): Record<string, boolean>[] {
  const filas: Record<string, boolean>[] = [];
  const total = 2 ** variables.length;
  for (let f = 0; f < total; f++) {
    const fila: Record<string, boolean> = {};
    variables.forEach((v, j) => {
      fila[v] = Math.floor(f / 2 ** (variables.length - 1 - j)) % 2 === 0;
    });
    filas.push(fila);
  }
  return filas;
}

export type Clasificacion = 'tautología' | 'contradicción' | 'contingencia';
export function clasificar(columna: boolean[]): { tipo: Clasificacion; verdaderas: number; total: number } {
  const verdaderas = columna.filter(Boolean).length;
  const tipo: Clasificacion =
    verdaderas === columna.length ? 'tautología' : verdaderas === 0 ? 'contradicción' : 'contingencia';
  return { tipo, verdaderas, total: columna.length };
}

export interface AnalisisUna {
  expresion: string;
  variables: string[];
  subexpresiones: string[];
  filas: { valores: Record<string, boolean>; pasos: boolean[]; resultado: boolean }[];
  clasificacion: ReturnType<typeof clasificar>;
  resumen: string;
}

export function analizarUna(texto: string): AnalisisUna {
  const nodo = new Parser(validarYTokenizar(texto)).parsear();
  const variables = variablesDe(nodo);
  const subs = subexpresiones(nodo);
  const filas = asignaciones(variables).map((valores) => ({
    valores,
    pasos: subs.map((s) => evaluar(s, valores)),
    resultado: evaluar(nodo, valores),
  }));
  const clasificacion = clasificar(filas.map((f) => f.resultado));
  const expresion = formatear(nodo);
  const { tipo, verdaderas, total } = clasificacion;
  let resumen: string;
  if (tipo === 'tautología') {
    resumen = `${expresion} es una tautología: es verdadera en las ${total} filas, pase lo que pase con ${variables.join(', ')}.`;
  } else if (tipo === 'contradicción') {
    resumen = `${expresion} es una contradicción: es falsa en las ${total} filas; ninguna asignación la hace verdadera.`;
  } else {
    resumen = `${expresion} es una contingencia: verdadera en ${verdaderas} de ${total} filas.`;
    if (verdaderas <= 2) {
      const condiciones = filas.filter((f) => f.resultado)
        .map((f) => variables.map((v) => `${v}=${f.valores[v] ? 'V' : 'F'}`).join(' y '));
      resumen += ` Solo cuando ${condiciones.join(' o cuando ')}.`;
    }
  }
  return { expresion, variables, subexpresiones: subs.map(formatear), filas, clasificacion, resumen };
}

export interface AnalisisComparacion {
  expresionA: string;
  expresionB: string;
  variables: string[];
  subexpresionesA: string[];
  subexpresionesB: string[];
  filas: {
    valores: Record<string, boolean>;
    pasosA: boolean[]; pasosB: boolean[];
    a: boolean; b: boolean; coinciden: boolean;
  }[];
  equivalentes: boolean;
  difieren: number;
  contraejemplo: number; // índice de fila o -1
  clasificacionA: ReturnType<typeof clasificar>;
  clasificacionB: ReturnType<typeof clasificar>;
  resumen: string;
}

export function analizarComparacion(textoA: string, textoB: string): AnalisisComparacion {
  let nodoA: Nodo;
  let nodoB: Nodo;
  try { nodoA = new Parser(validarYTokenizar(textoA)).parsear(); }
  catch (e) { if (e instanceof ErrorLogica) e.message = `Expresión A: ${e.message}`; throw e; }
  try { nodoB = new Parser(validarYTokenizar(textoB)).parsear(); }
  catch (e) { if (e instanceof ErrorLogica) e.message = `Expresión B: ${e.message}`; throw e; }
  const variables = VARIABLES.filter(
    (v) => variablesDe(nodoA).includes(v) || variablesDe(nodoB).includes(v),
  );
  const subsA = subexpresiones(nodoA);
  const subsB = subexpresiones(nodoB);
  const filas = asignaciones(variables).map((valores) => {
    const a = evaluar(nodoA, valores);
    const b = evaluar(nodoB, valores);
    return {
      valores,
      pasosA: subsA.map((s) => evaluar(s, valores)),
      pasosB: subsB.map((s) => evaluar(s, valores)),
      a, b, coinciden: a === b,
    };
  });
  const difieren = filas.filter((f) => !f.coinciden).length;
  const contraejemplo = filas.findIndex((f) => !f.coinciden);
  const expresionA = formatear(nodoA);
  const expresionB = formatear(nodoB);
  let resumen: string;
  if (difieren === 0) {
    resumen = `Son equivalentes: ${expresionA} y ${expresionB} coinciden en las ${filas.length} filas (dan el mismo valor en las ${filas.length} combinaciones de ${variables.join(' y ')}).`;
    if (expresionA === '(p → q)' && expresionB === '(¬p ∨ q)') {
      resumen += ' Es la equivalencia de la implicación: «si p, entonces q» equivale a «no p o q».';
    }
  } else {
    const f = filas[contraejemplo];
    const asignacion = variables.map((v) => `${v}=${f.valores[v] ? 'V' : 'F'}`).join(' y ');
    resumen = `No son equivalentes: difieren en ${difieren} de ${filas.length} filas. Contraejemplo: con ${asignacion}, ${expresionA} es ${f.a ? 'V' : 'F'} y ${expresionB} es ${f.b ? 'V' : 'F'}.`;
  }
  return {
    expresionA, expresionB, variables,
    subexpresionesA: subsA.map(formatear), subexpresionesB: subsB.map(formatear),
    filas, equivalentes: difieren === 0, difieren, contraejemplo,
    clasificacionA: clasificar(filas.map((f) => f.a)),
    clasificacionB: clasificar(filas.map((f) => f.b)),
    resumen,
  };
}
