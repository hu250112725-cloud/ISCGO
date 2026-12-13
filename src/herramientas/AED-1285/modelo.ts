// Visualizador de pseudocódigo AED-1285: catálogo cerrado, sin eval.
export interface Paso {
  linea: number;
  variables: Record<string, number | string>;
  explicacion: string;
}
export interface Ejemplo {
  id: string;
  titulo: string;
  patron: string;
  entradas: { nombre: string; etiqueta: string; inicial: string }[];
  codigo: string[];
  ejecutar: (valores: Record<string, number>) => Paso[];
}

function entero(nombre: string, texto: string, min: number, max: number): number {
  const t = texto.trim();
  if (t === '') throw new Error(`Escribe un valor para ${nombre}.`);
  const v = Number(t);
  if (!Number.isFinite(v)) throw new Error(`${nombre} debe ser un número entero.`);
  if (!Number.isInteger(v)) throw new Error(`${nombre} debe ser un entero, sin decimales.`);
  if (v < min) throw new Error(`${nombre} debe ser mayor o igual que ${min}.`);
  if (v > max) throw new Error(`${nombre} debe ser menor o igual que ${max} para seguir la traza paso a paso.`);
  return v;
}

export const MAX_PASOS = 200;

const suma: Ejemplo = {
  id: 'suma',
  titulo: 'Suma de 1 a n (acumulador y ciclo)',
  patron: 'acumulador con ciclo «desde»',
  entradas: [{ nombre: 'n', etiqueta: 'n (entero entre 0 y 50)', inicial: '4' }],
  codigo: [
    'suma ← 0',
    'desde i ← 1 hasta n hacer',
    '    suma ← suma + i',
    'fin desde',
    'escribir suma',
  ],
  ejecutar: ({ n }) => {
    const pasos: Paso[] = [
      { linea: 0, variables: { n, suma: 0, i: '—' }, explicacion: 'suma empieza en 0: todavía no se suma ningún número.' },
    ];
    let suma = 0;
    for (let i = 1; i <= n; i++) {
      const antes = suma;
      suma += i;
      pasos.push({
        linea: 2,
        variables: { n, i, suma },
        explicacion: `Con i = ${i}, suma pasa de ${antes} a ${suma} porque se le suma ${i}.`,
      });
      if (pasos.length > MAX_PASOS) throw new Error(`Se alcanzó el límite de ${MAX_PASOS} pasos.`);
    }
    if (n === 0) {
      pasos.push({
        linea: 4,
        variables: { n, i: '—', suma },
        explicacion:
          'Como n = 0, el ciclo no se ejecuta ni una vez y suma se conserva en 0. La salida es 0.',
      });
    } else {
      const ultimo = pasos[pasos.length - 1];
      ultimo.explicacion += ` El ciclo terminó: la salida es suma = ${suma}, la suma de 1 a ${n}.`;
    }
    return pasos;
  },
};

const parImpar: Ejemplo = {
  id: 'par-impar',
  titulo: 'Par o impar (decisión simple)',
  patron: 'decisión simple',
  entradas: [{ nombre: 'n', etiqueta: 'n (entero entre 0 y 999)', inicial: '7' }],
  codigo: [
    'si n mod 2 = 0 entonces',
    '    escribir "par"',
    'si no',
    '    escribir "impar"',
    'fin si',
  ],
  ejecutar: ({ n }): Paso[] => {
    const resto = n % 2;
    const esPar = resto === 0;
    return [
      {
        linea: 0,
        variables: { n, 'n mod 2': resto },
        explicacion: `Se evalúa la condición: ${n} mod 2 = ${resto}, así que la condición es ${esPar ? 'verdadera' : 'falsa'}.`,
      },
      {
        linea: esPar ? 1 : 3,
        variables: { n, salida: esPar ? 'par' : 'impar' },
        explicacion: `Se ejecuta solo la rama ${esPar ? 'del «entonces»' : 'del «si no»'} y la salida es «${esPar ? 'par' : 'impar'}».`,
      },
    ];
  },
};

const mayor: Ejemplo = {
  id: 'mayor',
  titulo: 'Mayor de dos números (decisión doble)',
  patron: 'decisión doble',
  entradas: [
    { nombre: 'a', etiqueta: 'a (entero entre -999 y 999)', inicial: '3' },
    { nombre: 'b', etiqueta: 'b (entero entre -999 y 999)', inicial: '9' },
  ],
  codigo: [
    'si a > b entonces',
    '    mayor ← a',
    'si no',
    '    mayor ← b',
    'fin si',
    'escribir mayor',
  ],
  ejecutar: ({ a, b }): Paso[] => {
    const ganaA = a > b;
    const mayor = ganaA ? a : b;
    return [
      {
        linea: 0,
        variables: { a, b },
        explicacion: `Se compara: ¿${a} > ${b}? La condición es ${ganaA ? 'verdadera' : 'falsa'}${a === b ? ' (son iguales, por eso se toma la rama del «si no»)' : ''}.`,
      },
      {
        linea: ganaA ? 1 : 3,
        variables: { a, b, mayor },
        explicacion: `mayor recibe el valor de ${ganaA ? 'a' : 'b'}, es decir ${mayor}.`,
      },
      {
        linea: 5,
        variables: { a, b, mayor },
        explicacion: `La salida es mayor = ${mayor}.`,
      },
    ];
  },
};

export const EJEMPLOS: Ejemplo[] = [suma, parImpar, mayor];

const RANGOS: Record<string, [number, number]> = {
  suma: [0, 50],
  'par-impar': [0, 999],
  mayor: [-999, 999],
};

export function generarTraza(ejemploId: string, textos: Record<string, string>): Paso[] {
  const ejemplo = EJEMPLOS.find((e) => e.id === ejemploId);
  if (!ejemplo) throw new Error('Ejemplo no reconocido del catálogo.');
  const [min, max] = RANGOS[ejemploId];
  const valores: Record<string, number> = {};
  for (const entrada of ejemplo.entradas) {
    valores[entrada.nombre] = entero(entrada.nombre, textos[entrada.nombre] ?? '', min, max);
  }
  return ejemplo.ejecutar(valores);
}

export function acumulados(pasos: Paso[]): number[] {
  return pasos.map((p) => p.variables.suma).filter((v): v is number => typeof v === 'number');
}
