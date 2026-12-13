// AEC-1034: comparador de dos ondas senoidales.
// v(t) = A·sen(2π·f·t + φ). Parser propio, sin eval.
// Supuesto declarado: c = 3×10⁸ m/s en el vacío para λ = c/f.

export const C_VACIO = 3e8;

export interface Onda {
  amplitud: number; // V
  frecuencia: number; // Hz
  fase: number; // grados, normalizada a [−180, 180]
}

export interface OndaCalculada extends Onda {
  periodoMs: number;
  lambdaKm: number;
}

export interface Fila {
  tMs: number;
  a: number;
  b: number;
}

export interface Resultado {
  ondaA: OndaCalculada;
  ondaB: OndaCalculada;
  ventanaMs: number;
  filas: Fila[];
  razonFrecuencias: number;
  razonAmplitudes: number;
  avisos: string[];
  interpretacion: string[];
}

export class ErrorCampo extends Error {
  campo: string;
  constructor(campo: string, mensaje: string) {
    super(mensaje);
    this.campo = campo;
  }
}

function parseNumero(texto: string, campo: string, etiqueta: string, ejemplo: string): number {
  const t = texto.trim().replace(',', '.');
  if (t === '' || !/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(t) || !Number.isFinite(Number(t))) {
    throw new ErrorCampo(
      campo,
      `Escribe un número válido en ${etiqueta}, por ejemplo «${ejemplo}».`,
    );
  }
  return Number(t);
}

export function formatear(n: number, decimales = 3): string {
  const r = Number(n.toFixed(decimales));
  return String(Object.is(r, -0) ? 0 : r);
}

/** Normaliza una fase a (−180, 180]; 270° → −90°. */
export function normalizarFase(fase: number): number {
  return ((((fase + 180) % 360) + 360) % 360) - 180;
}

function parseOnda(
  nombre: 'A' | 'B',
  textos: { amplitud: string; frecuencia: string; fase: string },
  avisos: string[],
): Onda {
  const amplitud = parseNumero(
    textos.amplitud,
    `${nombre}-amplitud`,
    `la amplitud de la onda ${nombre} (V)`,
    '1.5',
  );
  if (amplitud < 0) {
    throw new ErrorCampo(
      `${nombre}-amplitud`,
      `La amplitud de la onda ${nombre} no puede ser negativa: el signo equivale a una fase de 180°, así que usa amplitud positiva y ajusta la fase.`,
    );
  }
  if (amplitud === 0) {
    throw new ErrorCampo(
      `${nombre}-amplitud`,
      `La amplitud de la onda ${nombre} es 0 V: sin amplitud no hay onda que comparar; usa entre 0.1 y 5 V.`,
    );
  }
  if (amplitud < 0.1 || amplitud > 5) {
    throw new ErrorCampo(
      `${nombre}-amplitud`,
      `La amplitud de la onda ${nombre} debe estar entre 0.1 y 5 V en esta herramienta.`,
    );
  }
  const frecuencia = parseNumero(
    textos.frecuencia,
    `${nombre}-frecuencia`,
    `la frecuencia de la onda ${nombre} (Hz)`,
    '1500',
  );
  if (frecuencia <= 0 || frecuencia < 100 || frecuencia > 10000) {
    throw new ErrorCampo(
      `${nombre}-frecuencia`,
      `La frecuencia de la onda ${nombre} debe estar entre 100 y 10 000 Hz en esta herramienta (0 o negativa no define un periodo).`,
    );
  }
  let fase = parseNumero(textos.fase, `${nombre}-fase`, `la fase de la onda ${nombre} (°)`, '90');
  if (fase < -180 || fase > 180) {
    const normalizada = normalizarFase(fase);
    avisos.push(
      `La fase de la onda ${nombre} (${formatear(fase)}°) se normalizó a ${formatear(normalizada)}°, que representa la misma onda.`,
    );
    fase = normalizada;
  }
  return { amplitud, frecuencia, fase };
}

export function valorEn(onda: Onda, tMs: number): number {
  const t = tMs / 1000;
  return onda.amplitud * Math.sin(2 * Math.PI * onda.frecuencia * t + (onda.fase * Math.PI) / 180);
}

function calculada(onda: Onda): OndaCalculada {
  return {
    ...onda,
    periodoMs: 1000 / onda.frecuencia,
    lambdaKm: C_VACIO / onda.frecuencia / 1000,
  };
}

export function comparar(
  textosA: { amplitud: string; frecuencia: string; fase: string },
  textosB: { amplitud: string; frecuencia: string; fase: string },
): Resultado {
  const avisos: string[] = [];
  const ondaA = calculada(parseOnda('A', textosA, avisos));
  const ondaB = calculada(parseOnda('B', textosB, avisos));
  // Ventana: dos periodos de la onda más lenta, ciclos completos siempre.
  const ventanaMs = 2 * Math.max(ondaA.periodoMs, ondaB.periodoMs);
  const filas: Fila[] = [];
  for (let i = 0; i <= 16; i++) {
    const tMs = (ventanaMs * i) / 16;
    filas.push({ tMs, a: valorEn(ondaA, tMs), b: valorEn(ondaB, tMs) });
  }
  const razonFrecuencias = ondaB.frecuencia / ondaA.frecuencia;
  const razonAmplitudes = ondaB.amplitud / ondaA.amplitud;

  const interpretacion: string[] = [
    `Onda A: T = ${formatear(ondaA.periodoMs)} ms y λ = c/f ≈ ${formatear(ondaA.lambdaKm)} km en el vacío (c = 3×10⁸ m/s). ` +
      `Onda B: T = ${formatear(ondaB.periodoMs)} ms y λ ≈ ${formatear(ondaB.lambdaKm)} km.`,
  ];
  const diferenciaFase = Math.abs(normalizarFase(ondaB.fase - ondaA.fase));
  if (
    ondaA.amplitud === ondaB.amplitud &&
    ondaA.frecuencia === ondaB.frecuencia &&
    Math.abs(diferenciaFase - 180) < 1e-9
  ) {
    interpretacion.push(
      'Las dos ondas tienen igual amplitud y frecuencia con fases opuestas (180° de diferencia): son ondas opuestas que se cancelarían al sumarse en cada instante.',
    );
  } else if (razonFrecuencias === 2 && razonAmplitudes === 2) {
    interpretacion.push(
      'B tiene el doble de amplitud y el doble de frecuencia que A: sus picos son el doble de altos y completa dos ciclos en el tiempo en que A completa uno; su longitud de onda es la mitad.',
    );
  } else {
    interpretacion.push(
      `La frecuencia de B es ${formatear(razonFrecuencias)} veces la de A y su amplitud es ${formatear(razonAmplitudes)} veces la de A: ` +
        (razonFrecuencias > 1
          ? 'B completa más ciclos en la misma ventana y su λ es menor. '
          : razonFrecuencias < 1
            ? 'B completa menos ciclos en la misma ventana y su λ es mayor. '
            : 'ambas completan los mismos ciclos y tienen la misma λ. ') +
        (razonAmplitudes > 1
          ? 'Los picos de B son más altos.'
          : razonAmplitudes < 1
            ? 'Los picos de B son más bajos.'
            : 'Los picos de ambas tienen la misma altura.'),
    );
  }
  if (ondaA.fase !== 0 || ondaB.fase !== 0) {
    interpretacion.push(
      `La fase desplaza la onda en el tiempo sin cambiar amplitud, periodo ni λ: A va a ${formatear(ondaA.fase)}° y B a ${formatear(ondaB.fase)}°.`,
    );
  }

  return {
    ondaA,
    ondaB,
    ventanaMs,
    filas,
    razonFrecuencias,
    razonAmplitudes,
    avisos,
    interpretacion,
  };
}
