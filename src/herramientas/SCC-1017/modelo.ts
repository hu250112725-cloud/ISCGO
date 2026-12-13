// SCC-1017: método de bisección con catálogo seguro de funciones.
// Nunca se evalúa texto del usuario: las funciones están fijas en código.

export interface FuncionCatalogo {
  id: string;
  etiqueta: string;
  sugerido: { a: string; b: string };
  f: (x: number) => number;
}

export const FUNCIONES: FuncionCatalogo[] = [
  { id: 'cubica', etiqueta: 'f(x) = x³ − x − 2', sugerido: { a: '1', b: '2' }, f: (x) => x ** 3 - x - 2 },
  { id: 'raiz2', etiqueta: 'f(x) = x² − 2', sugerido: { a: '1', b: '2' }, f: (x) => x ** 2 - 2 },
  { id: 'coseno', etiqueta: 'f(x) = cos x − x', sugerido: { a: '0', b: '1' }, f: (x) => Math.cos(x) - x },
  { id: 'lineal', etiqueta: 'f(x) = x − 2', sugerido: { a: '2', b: '5' }, f: (x) => x - 2 },
  { id: 'sin-raiz', etiqueta: 'f(x) = x² + 1', sugerido: { a: '-1', b: '1' }, f: (x) => x ** 2 + 1 },
];

export const MAX_ITERACIONES = 200;

export interface Iteracion {
  n: number;
  /** Intervalo conservado después de evaluar el punto medio. */
  a: number;
  b: number;
  m: number;
  fm: number;
  /** Cota de error del punto medio del intervalo conservado: (b − a)/2. */
  cota: number;
  decision: string;
}

export interface Resultado {
  tipo: 'iteraciones' | 'raiz-en-extremo';
  funcionId: string;
  etiqueta: string;
  fa: number;
  fb: number;
  iteraciones: Iteracion[];
  intervaloFinal: { a: number; b: number };
  puntoMedio: number;
  cota: number;
  raizExacta: number | null;
  avisoTope: boolean;
  mensaje: string;
}

export function parseNumero(texto: string, etiqueta: string): number {
  const t = texto.trim().replace(',', '.');
  if (t === '' || !/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(t)) {
    throw new Error(`Escribe un número finito en ${etiqueta}, por ejemplo 1.5.`);
  }
  const v = Number(t);
  if (!Number.isFinite(v)) {
    throw new Error(`Escribe un número finito en ${etiqueta}, por ejemplo 1.5.`);
  }
  return v;
}

export function formatear(n: number, decimales = 6): string {
  const r = Number(n.toFixed(decimales));
  return String(Object.is(r, -0) ? 0 : r);
}

export function biseccion(
  funcionId: string,
  aTexto: string,
  bTexto: string,
  tolTexto: string,
): Resultado {
  const funcion = FUNCIONES.find((f) => f.id === funcionId);
  if (!funcion) throw new Error('Función no reconocida del catálogo seguro.');
  let a = parseNumero(aTexto, 'el extremo izquierdo a');
  let b = parseNumero(bTexto, 'el extremo derecho b');
  const tol = parseNumero(tolTexto, 'la tolerancia');
  if (a >= b) {
    throw new Error('El extremo izquierdo debe ser menor que el derecho (a < b).');
  }
  if (tol <= 0) {
    throw new Error('La tolerancia debe ser positiva (tol > 0).');
  }
  const fa = funcion.f(a);
  const fb = funcion.f(b);
  if (!Number.isFinite(fa) || !Number.isFinite(fb)) {
    throw new Error('Los extremos son demasiado grandes: f no da un valor finito ahí; acorta el intervalo.');
  }
  if (fa === 0 || fb === 0) {
    const raiz = fa === 0 ? a : b;
    return {
      tipo: 'raiz-en-extremo',
      funcionId,
      etiqueta: funcion.etiqueta,
      fa,
      fb,
      iteraciones: [],
      intervaloFinal: { a: raiz, b: raiz },
      puntoMedio: raiz,
      cota: 0,
      raizExacta: raiz,
      avisoTope: false,
      mensaje: `Raíz exacta en el extremo ${fa === 0 ? 'izquierdo' : 'derecho'}: f(${formatear(raiz)}) = 0, sin necesidad de iterar.`,
    };
  }
  if (fa * fb > 0) {
    throw new Error(
      `No hay cambio de signo en [${formatear(a)}, ${formatear(b)}]: f(a) = ${formatear(fa)} y f(b) = ${formatear(fb)} tienen el mismo signo; bisección no garantiza una raíz ahí.`,
    );
  }

  const iteraciones: Iteracion[] = [];
  let signoA = Math.sign(fa);
  let avisoTope = false;
  while ((b - a) / 2 > tol) {
    if (iteraciones.length >= MAX_ITERACIONES) {
      avisoTope = true;
      break;
    }
    const m = (a + b) / 2;
    if (m === a || m === b) {
      avisoTope = true;
      break;
    }
    const fm = funcion.f(m);
    let decision: string;
    if (fm === 0) {
      iteraciones.push({
        n: iteraciones.length + 1,
        a: m,
        b: m,
        m,
        fm,
        cota: 0,
        decision: 'f(m) = 0: m es raíz exacta; se para.',
      });
      a = m;
      b = m;
      break;
    }
    if (Math.sign(fm) === signoA) {
      decision = `f(m) tiene el signo de f(a): la raíz queda en la mitad derecha [m, b]; se descarta [a, m].`;
      a = m;
      signoA = Math.sign(fm);
    } else {
      decision = `f(m) tiene el signo de f(b): la raíz queda en la mitad izquierda [a, m]; se descarta [m, b].`;
      b = m;
    }
    iteraciones.push({
      n: iteraciones.length + 1,
      a,
      b,
      m,
      fm,
      cota: (b - a) / 2,
      decision,
    });
  }

  const puntoMedio = (a + b) / 2;
  const cota = (b - a) / 2;
  const mensaje = avisoTope
    ? `Se alcanzó el tope de seguridad de ${MAX_ITERACIONES} iteraciones sin cumplir la tolerancia; la raíz sigue en [${formatear(a)}, ${formatear(b)}] con cota ${formatear(cota, 10)}.`
    : iteraciones.length === 0
      ? `El intervalo inicial ya cumple la tolerancia: la raíz está en [${formatear(a)}, ${formatear(b)}]; el punto medio ${formatear(puntoMedio)} dista de ella a lo sumo la cota ${formatear(cota, 10)} ≤ ${formatear(tol, 10)}.`
      : `Tras ${iteraciones.length} iteraciones, la raíz está en [${formatear(a)}, ${formatear(b)}]; la aproximación es el punto medio ${formatear(puntoMedio)} y dista de la raíz a lo sumo la cota garantizada ${formatear(cota, 10)} ≤ ${formatear(tol, 10)}. La cota es una garantía; el error real es desconocido en general y suele ser menor.`;

  return {
    tipo: 'iteraciones',
    funcionId,
    etiqueta: funcion.etiqueta,
    fa,
    fb,
    iteraciones,
    intervaloFinal: { a, b },
    puntoMedio,
    cota,
    raizExacta: a === b ? a : null,
    avisoTope,
    mensaje,
  };
}
