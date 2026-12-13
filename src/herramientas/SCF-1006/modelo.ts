// SCF-1006: movimiento rectilíneo con aceleración constante.
// x(t) = x₀ + v₀·t + ½·a·t², v(t) = v₀ + a·t. Parser propio, sin eval.

export interface Parametros {
  x0: number;
  v0: number;
  a: number;
  tMax: number;
}

export interface Fila {
  t: number;
  x: number;
  v: number;
}

export interface Resultado {
  parametros: Parametros;
  filas: Fila[];
  xFinal: number;
  vFinal: number;
  desplazamiento: number;
  areaVt: number;
  tiempoDetencion: number | null;
  interpretacion: string[];
}

export class ErrorCampo extends Error {
  campo: string;
  constructor(campo: string, mensaje: string) {
    super(mensaje);
    this.campo = campo;
  }
}

interface Definicion {
  campo: keyof Parametros;
  etiqueta: string;
  unidad: string;
  min: number;
  max: number;
  ejemplo: string;
}

const DEFINICIONES: Definicion[] = [
  { campo: 'x0', etiqueta: 'x₀', unidad: 'm', min: -1000, max: 1000, ejemplo: '0' },
  { campo: 'v0', etiqueta: 'v₀', unidad: 'm/s', min: -100, max: 100, ejemplo: '2.5' },
  { campo: 'a', etiqueta: 'a', unidad: 'm/s²', min: -50, max: 50, ejemplo: '1.5' },
  { campo: 'tMax', etiqueta: 't máximo', unidad: 's', min: 0, max: 60, ejemplo: '4' },
];

export function parseParametros(textos: Record<keyof Parametros, string>): Parametros {
  const valores = {} as Parametros;
  for (const d of DEFINICIONES) {
    const t = (textos[d.campo] ?? '').trim().replace(',', '.');
    if (t === '' || !/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(t) || !Number.isFinite(Number(t))) {
      throw new ErrorCampo(
        d.campo,
        `Escribe un número finito en ${d.etiqueta} (${d.unidad}), por ejemplo ${d.ejemplo}.`,
      );
    }
    const v = Number(t);
    if (d.campo === 'tMax' && v < 0) {
      throw new ErrorCampo(
        d.campo,
        'El tiempo no puede ser negativo en esta simulación; usa t ≥ 0 s.',
      );
    }
    if (v < d.min || v > d.max) {
      throw new ErrorCampo(
        d.campo,
        `${d.etiqueta} debe estar entre ${d.min} y ${d.max} ${d.unidad} en esta herramienta.`,
      );
    }
    valores[d.campo] = v;
  }
  return valores;
}

export function posicion(p: Parametros, t: number): number {
  return p.x0 + p.v0 * t + 0.5 * p.a * t * t;
}

export function velocidad(p: Parametros, t: number): number {
  return p.v0 + p.a * t;
}

export function formatear(n: number): string {
  const r = Math.round(n * 1000) / 1000;
  return String(Object.is(r, -0) ? 0 : r);
}

function sentido(v: number): string {
  if (v > 0) return 'avanza (v > 0)';
  if (v < 0) return 'retrocede (v < 0)';
  return 'está detenido (v = 0)';
}

export function simular(textos: Record<keyof Parametros, string>): Resultado {
  const p = parseParametros(textos);
  const intervalos =
    p.tMax === 0 ? 0 : Number.isInteger(p.tMax) && p.tMax <= 10 ? p.tMax : 10;
  const filas: Fila[] = [];
  for (let i = 0; i <= intervalos; i++) {
    const t = intervalos === 0 ? 0 : (p.tMax * i) / intervalos;
    filas.push({ t, x: posicion(p, t), v: velocidad(p, t) });
  }
  const xFinal = posicion(p, p.tMax);
  const vFinal = velocidad(p, p.tMax);
  const desplazamiento = xFinal - p.x0;
  const areaVt = ((p.v0 + vFinal) / 2) * p.tMax;
  const tiempoDetencion =
    p.a !== 0 && -p.v0 / p.a > 0 && -p.v0 / p.a < p.tMax ? -p.v0 / p.a : null;

  const interpretacion: string[] = [];
  if (p.tMax === 0) {
    interpretacion.push(
      `Con t = 0 s no hay avance: el móvil sigue en x = ${formatear(p.x0)} m con v = ${formatear(p.v0)} m/s.`,
    );
  } else {
    interpretacion.push(
      `En ${formatear(p.tMax)} s el desplazamiento es Δx = ${formatear(desplazamiento)} m ` +
        `(de x = ${formatear(p.x0)} m a x = ${formatear(xFinal)} m) y la velocidad final es ` +
        `${formatear(vFinal)} m/s: al final el móvil ${sentido(vFinal)}.`,
    );
    interpretacion.push(
      `El área bajo la gráfica v-t (trapecio) es (${formatear(p.v0)} + ${formatear(vFinal)})/2 · ` +
        `${formatear(p.tMax)} = ${formatear(areaVt)} m, igual al desplazamiento Δx.`,
    );
  }
  if (p.a === 0) {
    interpretacion.push(
      'Como a = 0, es movimiento rectilíneo uniforme: v es constante y la gráfica x-t es una recta.',
    );
  } else if (tiempoDetencion !== null) {
    interpretacion.push(
      `La aceleración tiene signo contrario a v₀: el móvil frena, se detiene en ` +
        `t = ${formatear(tiempoDetencion)} s y después cambia de sentido.`,
    );
  } else if (p.v0 !== 0 && Math.sign(p.a) === Math.sign(p.v0)) {
    interpretacion.push(
      'La aceleración tiene el mismo signo que la velocidad: el móvil acelera (su rapidez crece) y la pendiente de x-t se hace más pronunciada.',
    );
  } else if (p.v0 !== 0) {
    interpretacion.push(
      'La aceleración tiene signo contrario a la velocidad: el móvil frena (su rapidez disminuye) sin llegar a detenerse en este intervalo.',
    );
  } else {
    interpretacion.push(
      `Parte del reposo y la aceleración lo pone en movimiento: ${sentido(vFinal)} al final.`,
    );
  }

  return {
    parametros: p,
    filas,
    xFinal,
    vFinal,
    desplazamiento,
    areaVt,
    tiempoDetencion,
    interpretacion,
  };
}
