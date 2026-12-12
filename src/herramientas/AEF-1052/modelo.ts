// AEF-1052: histogramas y varianza poblacional vs. muestral. Parser propio, sin eval.
export const DATOS_EJEMPLO = '118, 124, 128, 132, 135, 138, 140, 142, 145, 150, 155, 168';

export function parsearDatos(texto: string): number[] {
  const tokens = texto.split(/[\s,;]+/).filter((t) => t !== '');
  if (tokens.length === 0) throw new Error('Escribe al menos un número.');
  if (tokens.length > 200) {
    throw new Error(`Demasiados valores (${tokens.length}): el máximo es 200.`);
  }
  return tokens.map((token, i) => {
    if (!/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(token)) {
      throw new Error(`«${token}» no es un número (posición ${i + 1}): separa los datos con comas o espacios y usa punto para decimales.`);
    }
    const valor = Number(token);
    if (!Number.isFinite(valor) || Math.abs(valor) > 1e9) {
      throw new Error(`El valor «${token}» (posición ${i + 1}) está fuera de rango: el valor absoluto máximo es 1e9.`);
    }
    return valor;
  });
}

export interface Medidas {
  n: number;
  media: number;
  mediana: number;
  modas: number[];
  rango: number;
  varianzaPoblacional: number;
  desviacionPoblacional: number;
  varianzaMuestral: number | null; // null cuando n = 1 (no definida)
  desviacionMuestral: number | null;
  razon: number | null; // s²/σ² = n/(n−1)
}

export function medidas(datos: number[]): Medidas {
  if (datos.length === 0) throw new Error('Escribe al menos un número.');
  const n = datos.length;
  const ordenados = [...datos].sort((a, b) => a - b);
  const media = datos.reduce((a, b) => a + b, 0) / n;
  const mediana =
    n % 2 === 1 ? ordenados[(n - 1) / 2] : (ordenados[n / 2 - 1] + ordenados[n / 2]) / 2;
  const frecuencias = new Map<number, number>();
  for (const v of datos) frecuencias.set(v, (frecuencias.get(v) ?? 0) + 1);
  const maxFrecuencia = Math.max(...frecuencias.values());
  const modas =
    maxFrecuencia <= 1
      ? []
      : [...frecuencias.entries()].filter(([, f]) => f === maxFrecuencia).map(([v]) => v)
          .sort((a, b) => a - b);
  const sumaCuadrados = datos.reduce((a, v) => a + (v - media) ** 2, 0);
  const varianzaPoblacional = sumaCuadrados / n;
  const varianzaMuestral = n > 1 ? sumaCuadrados / (n - 1) : null;
  return {
    n,
    media,
    mediana,
    modas,
    rango: ordenados[n - 1] - ordenados[0],
    varianzaPoblacional,
    desviacionPoblacional: Math.sqrt(varianzaPoblacional),
    varianzaMuestral,
    desviacionMuestral: varianzaMuestral === null ? null : Math.sqrt(varianzaMuestral),
    razon: n > 1 && varianzaPoblacional > 0 ? n / (n - 1) : null,
  };
}

export interface Clase {
  desde: number;
  hasta: number;
  ultima: boolean;
  puntoMedio: number;
  frecuencia: number;
  relativa: number;
  acumulada: number;
}

export interface Histograma {
  clases: Clase[];
  ancho: number;
  origen: number;
  mediaAgrupada: number;
}

export function clasesSugeridasSturges(n: number): number {
  if (n <= 1) return 1;
  return Math.max(1, Math.min(20, Math.round(1 + 3.322 * Math.log10(n))));
}

export function validarClases(texto: string): number {
  const t = texto.trim();
  if (!/^\d+$/.test(t)) {
    throw new Error(`El número de clases «${texto}» no es un entero: escribe un entero entre 1 y 20.`);
  }
  const k = Number(t);
  if (k < 1 || k > 20) {
    throw new Error(`Número de clases ${k} fuera de rango: debe estar entre 1 y 20.`);
  }
  return k;
}

export function validarAncho(texto: string): number {
  const t = texto.trim();
  if (!/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(t)) {
    throw new Error(`El ancho de clase «${texto}» no es un número positivo.`);
  }
  const ancho = Number(t);
  if (!(ancho > 0)) {
    throw new Error(`Ancho de clase ${ancho} rechazado: debe ser mayor que cero.`);
  }
  return ancho;
}

export function validarOrigen(texto: string): number {
  const t = texto.trim();
  if (!/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(t)) {
    throw new Error(`El origen de la primera clase «${texto}» no es un número.`);
  }
  return Number(t);
}

/** Histograma con ancho y origen dados: intervalos [a, b), última clase cerrada. */
export function histogramaPorAncho(datos: number[], ancho: number, origen: number): Histograma {
  if (!(ancho > 0)) throw new Error(`Ancho de clase ${ancho} rechazado: debe ser mayor que cero.`);
  const min = Math.min(...datos);
  const max = Math.max(...datos);
  if (origen > min) {
    throw new Error(
      `El origen ${origen} deja fuera el dato mínimo ${min}: el origen debe ser menor o igual que el mínimo.`,
    );
  }
  const recorrido = (max - origen) / ancho;
  // Si el máximo cae justo en un borde, la última clase cerrada lo incluye.
  let cantidad = Math.ceil(recorrido - 1e-9);
  if (cantidad < 1) cantidad = 1;
  if (cantidad > 50) {
    throw new Error(
      `El ancho ${ancho} generaría ${cantidad} clases: el máximo es 50; usa un ancho mayor.`,
    );
  }
  const clases: Clase[] = [];
  let acumulada = 0;
  for (let i = 0; i < cantidad; i++) {
    const desde = origen + i * ancho;
    const hasta = desde + ancho;
    const ultima = i === cantidad - 1;
    const frecuencia = datos.filter(
      (v) => v >= desde && (ultima ? v <= hasta + 1e-9 : v < hasta),
    ).length;
    acumulada += frecuencia;
    clases.push({
      desde, hasta, ultima,
      puntoMedio: (desde + hasta) / 2,
      frecuencia,
      relativa: frecuencia / datos.length,
      acumulada,
    });
  }
  const mediaAgrupada =
    clases.reduce((a, c) => a + c.puntoMedio * c.frecuencia, 0) / datos.length;
  return { clases, ancho, origen, mediaAgrupada };
}

/** Histograma con k clases: ancho = (máx − origen)/k desde el origen dado (o el mínimo). */
export function histogramaPorClases(datos: number[], k: number, origen?: number): Histograma {
  if (!Number.isInteger(k) || k < 1 || k > 20) {
    throw new Error(`Número de clases ${k} fuera de rango: debe ser un entero entre 1 y 20.`);
  }
  const min = Math.min(...datos);
  const max = Math.max(...datos);
  const inicio = origen ?? min;
  if (max === min) {
    // Datos constantes: una clase útil, sin dividir entre un rango cero.
    return histogramaPorAncho(datos, 1, Math.min(inicio, min));
  }
  const ancho = (max - inicio) / k;
  if (!(ancho > 0)) {
    throw new Error(`El origen ${inicio} no permite ${k} clases hasta el máximo ${max}.`);
  }
  return histogramaPorAncho(datos, ancho, inicio);
}

export interface Analisis {
  datos: number[];
  medidas: Medidas;
  histograma: Histograma;
  interpretacion: string;
}

export function analizar(
  textoDatos: string,
  criterio: { tipo: 'clases'; clases: string; origen: string } | { tipo: 'ancho'; ancho: string; origen: string },
): Analisis {
  const datos = parsearDatos(textoDatos);
  const m = medidas(datos);
  const origen = validarOrigen(criterio.origen);
  const histograma =
    criterio.tipo === 'clases'
      ? histogramaPorClases(datos, validarClases(criterio.clases), origen)
      : histogramaPorAncho(datos, validarAncho(criterio.ancho), origen);
  let interpretacion: string;
  if (m.n === 1) {
    interpretacion =
      'Con un solo dato, la varianza poblacional es 0 y la muestral no está definida (n−1 = 0): una muestra de uno no dice nada de la dispersión.';
  } else if (m.varianzaPoblacional === 0) {
    interpretacion =
      'Todos los datos son iguales: dispersión nula, ambas varianzas son 0 y el histograma se reduce a una clase útil.';
  } else {
    const porcentaje = ((m.n / (m.n - 1) - 1) * 100).toFixed(1);
    interpretacion =
      `s² es ${porcentaje} % mayor que σ² porque divide entre n−1 = ${m.n - 1} en vez de n = ${m.n}: ` +
      'la varianza muestral estima la de la población y corrige el sesgo de usar la media muestral; ' +
      'la poblacional describe exactamente el conjunto completo que tienes. ' +
      `La media agrupada por puntos medios (${histograma.mediaAgrupada.toFixed(2)}) es cercana a la media exacta (${m.media.toFixed(2)}), pero no idéntica: agrupar pierde información.`;
  }
  return { datos, medidas: m, histograma, interpretacion };
}
