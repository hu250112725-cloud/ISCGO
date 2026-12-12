// Evaluación recursiva SCC-1019: repertorio cerrado de funciones sobre listas,
// sin eval ni código arbitrario. Toda función del repertorio tiene caso base,
// así que la recursión sin caso base no es seleccionable por construcción.
export type FuncionId = 'suma' | 'producto' | 'longitud' | 'reversa' | 'mapDoble';

export interface Definicion {
  id: FuncionId;
  nombre: string;
  casoBase: string;
  casoRecursivo: string;
}

export const FUNCIONES: Definicion[] = [
  { id: 'suma', nombre: 'suma', casoBase: 'suma [] = 0', casoRecursivo: 'suma (x:xs) = x + suma xs' },
  { id: 'producto', nombre: 'producto', casoBase: 'producto [] = 1', casoRecursivo: 'producto (x:xs) = x * producto xs' },
  { id: 'longitud', nombre: 'longitud', casoBase: 'longitud [] = 0', casoRecursivo: 'longitud (x:xs) = 1 + longitud xs' },
  { id: 'reversa', nombre: 'reversa', casoBase: 'reversa [] = []', casoRecursivo: 'reversa (x:xs) = reversa xs ++ [x]' },
  { id: 'mapDoble', nombre: 'mapDoble', casoBase: 'mapDoble [] = []', casoRecursivo: 'mapDoble (x:xs) = (2*x) : mapDoble xs' },
];

export const MAX_ELEMENTOS = 8;
export const MAX_PASOS = 50;
export const MAX_PROFUNDIDAD = 9; // 8 elementos + caso base

export interface Paso {
  tipo: 'llamada' | 'retorno';
  llamada: string;
  expresionPendiente: string;
  retorno: string | null;
  explicacion: string;
}
export interface Traza {
  pasos: Paso[];
  resultado: string;
  lista: number[];
}

export function parseLista(texto: string): number[] {
  const t = texto.trim().replace(/^\[/, '').replace(/\]$/, '').trim();
  if (t === '') return [];
  const partes = t.split(',').map((p) => p.trim());
  if (partes.length > MAX_ELEMENTOS) {
    throw new Error(
      `La lista tiene ${partes.length} elementos y el máximo es ${MAX_ELEMENTOS} (profundidad máxima ${MAX_PROFUNDIDAD} con el caso base). Quita ${partes.length - MAX_ELEMENTOS}.`,
    );
  }
  return partes.map((p, i) => {
    if (!/^-?\d+$/.test(p)) {
      throw new Error(`El elemento ${i + 1} («${p}») no es un entero; escribe enteros separados por comas, por ejemplo 3, 5, 2.`);
    }
    const v = Number(p);
    if (v < -99 || v > 99) {
      throw new Error(`El elemento ${i + 1} (${v}) está fuera del rango −99 a 99.`);
    }
    return v;
  });
}

function textoLista(lista: number[]): string {
  return `[${lista.join(',')}]`;
}

// Valor de la función sobre un sufijo, calculado iterativamente para la traza.
function valor(id: FuncionId, lista: number[]): string {
  switch (id) {
    case 'suma':
      return String(lista.reduce((a, b) => a + b, 0));
    case 'producto':
      return String(lista.reduce((a, b) => a * b, 1));
    case 'longitud':
      return String(lista.length);
    case 'reversa':
      return textoLista([...lista].reverse());
    case 'mapDoble':
      return textoLista(lista.map((x) => 2 * x));
  }
}

function expresionPendiente(id: FuncionId, nombre: string, prefijo: number[], sufijo: number[]): string {
  // Expresión que queda esperando el retorno de la llamada sobre `sufijo`,
  // dado el prefijo ya consumido.
  if (prefijo.length === 0) return `${nombre} ${textoLista(sufijo)}`;
  switch (id) {
    case 'suma':
      return `${prefijo.join(' + ')} + ${nombre} ${textoLista(sufijo)}`;
    case 'producto':
      return `${prefijo.join(' * ')} * ${nombre} ${textoLista(sufijo)}`;
    case 'longitud':
      return `${prefijo.map(() => '1').join(' + ')} + ${nombre} ${textoLista(sufijo)}`;
    case 'reversa':
      return `${nombre} ${textoLista(sufijo)} ++ [${[...prefijo].reverse().join(',')}]`;
    case 'mapDoble':
      return `[${prefijo.map((x) => 2 * x).join(',')}] ++ ${nombre} ${textoLista(sufijo)}`;
  }
}

export function generarTraza(funcionId: string, texto: string): Traza {
  const definicion = FUNCIONES.find((f) => f.id === funcionId);
  if (!definicion) {
    throw new Error('Función no reconocida del repertorio cerrado (suma, producto, longitud, reversa, mapDoble).');
  }
  const lista = parseLista(texto);
  const nombre = definicion.nombre;
  const pasos: Paso[] = [];

  // Descenso: llamadas hasta el caso base.
  for (let i = 0; i <= lista.length; i++) {
    const sufijo = lista.slice(i);
    const esBase = sufijo.length === 0;
    pasos.push({
      tipo: 'llamada',
      llamada: `${nombre} ${textoLista(sufijo)}`,
      expresionPendiente: expresionPendiente(definicion.id, nombre, lista.slice(0, i), sufijo),
      retorno: null,
      explicacion: esBase
        ? `Se alcanzó el caso base: ${definicion.casoBase}. Ya no hay más llamadas; ahora los retornos deshacen la pila.`
        : `${nombre} ${textoLista(sufijo)} se descompone en cabeza ${sufijo[0]} y cola ${textoLista(sufijo.slice(1))} según «${definicion.casoRecursivo}», y espera el resultado de la llamada recursiva.`,
    });
  }
  // Ascenso: retornos desde el caso base hasta la llamada inicial.
  for (let i = lista.length; i >= 0; i--) {
    const sufijo = lista.slice(i);
    const retorno = valor(definicion.id, sufijo);
    const esBase = sufijo.length === 0;
    pasos.push({
      tipo: 'retorno',
      llamada: `${nombre} ${textoLista(sufijo)}`,
      expresionPendiente:
        i === 0
          ? `resultado final: ${retorno}`
          : expresionPendiente(definicion.id, nombre, lista.slice(0, i), sufijo),
      retorno,
      explicacion: esBase
        ? `El caso base retorna ${retorno} sin llamar a nadie más.`
        : `Con el retorno de la cola ya conocido, ${nombre} ${textoLista(sufijo)} retorna ${retorno}${i === 0 ? ': es el resultado final' : ' y se lo entrega a la llamada que esperaba'}.`,
    });
  }
  if (pasos.length > MAX_PASOS) {
    throw new Error(`La traza superaría el límite de ${MAX_PASOS} pasos.`);
  }
  return { pasos, resultado: valor(definicion.id, lista), lista };
}
