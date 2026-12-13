// AED-1026: pilas (LIFO) y colas (FIFO). Parser propio, sin eval.
// Representación simulada: arreglo acotado con cima/frente como índices
// (índices circulares en la cola), por eso insertar y extraer son O(1).
export type Modo = 'ambas' | 'pila' | 'cola';

export interface Estado {
  pila: string[]; // base → cima
  cola: string[]; // frente → final
  capacidad: number;
  salidasPila: string[];
  salidasCola: string[];
  historial: string[];
}

export function ejemploPrecargado(): Estado {
  return { pila: [], cola: [], capacidad: 5, salidasPila: [], salidasCola: [], historial: [] };
}

export function validarValor(texto: string): string {
  const t = texto.trim();
  if (t === '') throw new Error('Escribe un valor para insertar: el campo está vacío.');
  if (/\s/.test(t)) {
    throw new Error(`«${t}» no es válido: el valor no puede llevar espacios.`);
  }
  if (/^-?\d+$/.test(t)) {
    const n = Number(t);
    if (n < -999 || n > 999) {
      throw new Error(`El entero ${n} está fuera de rango: usa un entero entre −999 y 999 o una etiqueta corta.`);
    }
    return String(n);
  }
  if (/^[A-Za-z][A-Za-z0-9_-]{0,7}$/.test(t)) return t;
  throw new Error(
    `«${t}» no es un entero ni una etiqueta válida: usa un entero entre −999 y 999 o una etiqueta de hasta 8 caracteres sin espacios (por ejemplo A o T3).`,
  );
}

export const describirPila = (pila: string[]) =>
  `[${pila.join(', ')}] cima: ${pila.at(-1) ?? '—'}`;
export const describirCola = (cola: string[]) =>
  `[${cola.join(', ')}] frente: ${cola[0] ?? '—'}, final: ${cola.at(-1) ?? '—'}`;

export interface ResultadoOperacion {
  estado: Estado;
  mensaje: string;
  aceptado: boolean;
}

function registrar(estado: Estado, mensaje: string, aceptado: boolean): ResultadoOperacion {
  return {
    estado: { ...estado, historial: [...estado.historial, mensaje] },
    mensaje,
    aceptado,
  };
}

export function insertar(estado: Estado, textoValor: string, modo: Modo): ResultadoOperacion {
  let valor: string;
  try {
    valor = validarValor(textoValor);
  } catch (e) {
    return registrar(estado, `⚠ ${e instanceof Error ? e.message : 'Valor no válido.'} No se modificó ninguna estructura.`, false);
  }
  const llenaPila = modo !== 'cola' && estado.pila.length >= estado.capacidad;
  const llenaCola = modo !== 'pila' && estado.cola.length >= estado.capacidad;
  if (llenaPila || llenaCola) {
    const cual = llenaPila && llenaCola ? 'la pila y la cola ya tienen' : llenaPila ? 'la pila ya tiene' : 'la cola ya tiene';
    return registrar(
      estado,
      `⚠ Desbordamiento: ${cual} ${estado.capacidad}/${estado.capacidad} elementos; extrae uno o amplía la capacidad. No se insertó ${valor} ni se perdió ningún elemento.`,
      false,
    );
  }
  const pila = modo === 'cola' ? estado.pila : [...estado.pila, valor];
  const cola = modo === 'pila' ? estado.cola : [...estado.cola, valor];
  const antes = `pila [${estado.pila.join(', ')}] → [${pila.join(', ')}]; cola [${estado.cola.join(', ')}] → [${cola.join(', ')}]`;
  return registrar(
    { ...estado, pila, cola },
    `Insertar ${valor} aceptado (${antes}). Pila ${pila.length}/${estado.capacidad}, ${describirPila(pila)}; cola ${cola.length}/${estado.capacidad}, ${describirCola(cola)}.`,
    true,
  );
}

export function extraer(estado: Estado, modo: Modo): ResultadoOperacion {
  const vaciaPila = modo !== 'cola' && estado.pila.length === 0;
  const vaciaCola = modo !== 'pila' && estado.cola.length === 0;
  if (vaciaPila || vaciaCola) {
    const cual = vaciaPila && vaciaCola ? 'la pila y la cola están vacías' : vaciaPila ? 'la pila está vacía' : 'la cola está vacía';
    return registrar(
      estado,
      `⚠ Subdesbordamiento: no hay elementos que extraer (${cual}). El estado queda como estaba.`,
      false,
    );
  }
  const salePila = modo === 'cola' ? null : estado.pila.at(-1) ?? null;
  const saleCola = modo === 'pila' ? null : estado.cola[0] ?? null;
  const pila = modo === 'cola' ? estado.pila : estado.pila.slice(0, -1);
  const cola = modo === 'pila' ? estado.cola : estado.cola.slice(1);
  const partes: string[] = [];
  if (salePila !== null) partes.push(`de la pila sale ${salePila} (LIFO: el último en entrar)`);
  if (saleCola !== null) partes.push(`de la cola sale ${saleCola} (FIFO: el primero en entrar)`);
  return registrar(
    {
      ...estado,
      pila,
      cola,
      salidasPila: salePila === null ? estado.salidasPila : [...estado.salidasPila, salePila],
      salidasCola: saleCola === null ? estado.salidasCola : [...estado.salidasCola, saleCola],
    },
    `Extraer aceptado: ${partes.join('; ')}. Pila ${pila.length}/${estado.capacidad}, ${describirPila(pila)}; cola ${cola.length}/${estado.capacidad}, ${describirCola(cola)}.`,
    true,
  );
}

export function verCimaFrente(estado: Estado, modo: Modo): ResultadoOperacion {
  const vaciaPila = modo !== 'cola' && estado.pila.length === 0;
  const vaciaCola = modo !== 'pila' && estado.cola.length === 0;
  if (vaciaPila || vaciaCola) {
    return registrar(
      estado,
      '⚠ Subdesbordamiento: no hay elementos que ver (estructura vacía). El estado queda como estaba.',
      false,
    );
  }
  const partes: string[] = [];
  if (modo !== 'cola') partes.push(`cima de la pila: ${estado.pila.at(-1)}`);
  if (modo !== 'pila') partes.push(`frente de la cola: ${estado.cola[0]}`);
  return registrar(
    estado,
    `Ver sin retirar: ${partes.join('; ')}. El tamaño no cambia (pila ${estado.pila.length}/${estado.capacidad}, cola ${estado.cola.length}/${estado.capacidad}).`,
    true,
  );
}

export function cambiarCapacidad(estado: Estado, texto: string): ResultadoOperacion {
  const t = texto.trim();
  if (!/^-?\d+$/.test(t)) {
    return registrar(estado, `⚠ Capacidad «${texto}» rechazada: debe ser un entero entre 1 y 10. Se conserva la capacidad ${estado.capacidad}.`, false);
  }
  const capacidad = Number(t);
  if (capacidad < 1 || capacidad > 10) {
    return registrar(estado, `⚠ Capacidad ${capacidad} rechazada: debe estar entre 1 y 10. Se conserva la capacidad ${estado.capacidad}.`, false);
  }
  const tamano = Math.max(estado.pila.length, estado.cola.length);
  if (capacidad < tamano) {
    return registrar(
      estado,
      `⚠ Capacidad ${capacidad} rechazada: es menor que el tamaño actual (${tamano} elementos); extrae elementos antes de reducirla. No se perdió ningún elemento.`,
      false,
    );
  }
  return registrar(
    { ...estado, capacidad },
    `Capacidad cambiada a ${capacidad}: pila ${estado.pila.length}/${capacidad}, cola ${estado.cola.length}/${capacidad}.`,
    true,
  );
}

/** Secuencia guiada precargada: insertar 10, 20, 30 y extraer tres veces (pasos 0–6). */
export const SECUENCIA_GUIADA: { operacion: string; valor?: string }[] = [
  { operacion: 'insertar', valor: '10' },
  { operacion: 'insertar', valor: '20' },
  { operacion: 'insertar', valor: '30' },
  { operacion: 'extraer' },
  { operacion: 'extraer' },
  { operacion: 'extraer' },
];

export function aplicarPasoGuiado(estado: Estado, paso: number): ResultadoOperacion {
  const accion = SECUENCIA_GUIADA[paso];
  if (!accion) {
    return registrar(estado, 'Ya estás en el último paso guiado (paso 6 de 6): no hay más pasos que avanzar.', false);
  }
  return accion.operacion === 'insertar'
    ? insertar(estado, accion.valor ?? '', 'ambas')
    : extraer(estado, 'ambas');
}
