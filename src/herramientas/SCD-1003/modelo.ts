// SCD-1003: procesador didáctico fetch-decode-execute con parser propio.
// Repertorio cerrado; nunca eval ni código arbitrario.
export type Registro = 'R1' | 'R2' | 'R3';
export type Fase = 'fetch' | 'decode' | 'execute' | 'detenido';

export interface Instruccion {
  texto: string;
  operacion: string;
  destino?: Registro;
  fuenteA?: Registro;
  fuenteB?: Registro;
  direccion?: number;
  valor?: number;
}

export interface EstadoCpu {
  pc: number;
  ir: string | null;
  fase: Fase;
  registros: Record<Registro, number>;
  z: 0 | 1;
  memoria: number[];
  pasos: number;
  ejecutadas: number;
  mensaje: string;
  detenido: boolean;
  motivoDetencion?: string;
}

export const MAX_PASOS = 200;
export const PROGRAMA_PRECARGADO = [
  'LOAD R1, [10]',
  'LOAD R2, [11]',
  'ADD R3, R1, R2',
  'STORE [12], R3',
  'HALT',
].join('\n');
export const DATOS_PRECARGADOS: Record<number, number> = { 10: 7, 11: 5 };

const OPERACIONES = ['LOAD', 'STORE', 'ADD', 'SUB', 'LOADI', 'JMP', 'JZ', 'HALT'];

function registro(texto: string, linea: number, formato: string): Registro {
  const r = texto.trim().toUpperCase();
  if (r === 'R1' || r === 'R2' || r === 'R3') return r;
  if (/^R\d+$/.test(r)) {
    throw new Error(`Línea ${linea}: registro inexistente «${r}»; solo existen R1, R2 y R3. Formato esperado: ${formato}.`);
  }
  throw new Error(`Línea ${linea}: se esperaba un registro (R1, R2 o R3) y se encontró «${texto.trim()}». Formato esperado: ${formato}.`);
}
function direccion(texto: string, linea: number, formato: string): number {
  const m = /^\[\s*(-?\d+)\s*\]$/.exec(texto.trim());
  if (!m) {
    throw new Error(`Línea ${linea}: la dirección debe ir entre corchetes, p. ej. [10]. Formato esperado: ${formato}.`);
  }
  const d = Number(m[1]);
  if (d < 0 || d > 15) {
    throw new Error(`Línea ${linea}: dirección [${d}] fuera de rango; la memoria tiene celdas 0 a 15.`);
  }
  return d;
}
function entero(texto: string, linea: number, que: string, min: number, max: number): number {
  const t = texto.trim();
  if (!/^-?\d+$/.test(t)) {
    throw new Error(`Línea ${linea}: ${que} debe ser un entero y se encontró «${t || '(vacío)'}».`);
  }
  const v = Number(t);
  if (v < min || v > max) {
    throw new Error(`Línea ${linea}: ${que} = ${v} está fuera del rango ${min} a ${max}.`);
  }
  return v;
}

export function analizarPrograma(texto: string): Instruccion[] {
  const lineas = texto.split('\n').map((l) => l.trim()).filter((l) => l !== '');
  if (lineas.length === 0) throw new Error('El programa está vacío: escribe al menos una instrucción, p. ej. HALT.');
  if (lineas.length > 16) {
    throw new Error(`El programa tiene ${lineas.length} instrucciones y la memoria admite máximo 16 (una por línea).`);
  }
  return lineas.map((linea, i) => {
    const n = i + 1;
    const espacio = linea.search(/\s/);
    const operacion = (espacio === -1 ? linea : linea.slice(0, espacio)).toUpperCase();
    const resto = espacio === -1 ? '' : linea.slice(espacio + 1).trim();
    const operandos = resto === '' ? [] : resto.split(',').map((o) => o.trim());
    if (!OPERACIONES.includes(operacion)) {
      throw new Error(
        `Línea ${n}: instrucción no reconocida «${operacion}»: el repertorio didáctico admite LOAD, STORE, ADD, SUB, LOADI, JMP, JZ y HALT. No se ejecutó nada.`,
      );
    }
    const exige = (cantidad: number, formato: string) => {
      if (operandos.length !== cantidad || operandos.some((o) => o === '')) {
        throw new Error(`Línea ${n}: operando faltante o de más en «${linea}». Formato esperado: ${formato}.`);
      }
    };
    switch (operacion) {
      case 'HALT':
        exige(0, 'HALT');
        return { texto: 'HALT', operacion };
      case 'LOAD': {
        exige(2, 'LOAD Rn, [dir]');
        const destino = registro(operandos[0], n, 'LOAD Rn, [dir]');
        const dir = direccion(operandos[1], n, 'LOAD Rn, [dir]');
        return { texto: `LOAD ${destino}, [${dir}]`, operacion, destino, direccion: dir };
      }
      case 'STORE': {
        exige(2, 'STORE [dir], Rn');
        const dir = direccion(operandos[0], n, 'STORE [dir], Rn');
        const fuenteA = registro(operandos[1], n, 'STORE [dir], Rn');
        return { texto: `STORE [${dir}], ${fuenteA}`, operacion, fuenteA, direccion: dir };
      }
      case 'ADD':
      case 'SUB': {
        exige(3, `${operacion} Rn, Ra, Rb`);
        const destino = registro(operandos[0], n, `${operacion} Rn, Ra, Rb`);
        const fuenteA = registro(operandos[1], n, `${operacion} Rn, Ra, Rb`);
        const fuenteB = registro(operandos[2], n, `${operacion} Rn, Ra, Rb`);
        return { texto: `${operacion} ${destino}, ${fuenteA}, ${fuenteB}`, operacion, destino, fuenteA, fuenteB };
      }
      case 'LOADI': {
        exige(2, 'LOADI Rn, valor');
        const destino = registro(operandos[0], n, 'LOADI Rn, valor');
        const valor = entero(operandos[1], n, 'el valor inmediato', -9999, 9999);
        return { texto: `LOADI ${destino}, ${valor}`, operacion, destino, valor };
      }
      default: {
        // JMP / JZ: destino es una dirección de instrucción 0-15.
        exige(1, `${operacion} dir`);
        const dir = entero(operandos[0], n, 'la dirección de salto', 0, 15);
        return { texto: `${operacion} ${dir}`, operacion, direccion: dir };
      }
    }
  });
}

export function estadoInicial(datos: Record<number, number> = DATOS_PRECARGADOS): EstadoCpu {
  const memoria = new Array<number>(16).fill(0);
  for (const [dir, valor] of Object.entries(datos)) {
    const d = Number(dir);
    if (!Number.isInteger(d) || d < 0 || d > 15) {
      throw new Error(`Dirección de dato ${dir} fuera de rango: la memoria tiene celdas 0 a 15.`);
    }
    if (!Number.isInteger(valor) || valor < -9999 || valor > 9999) {
      throw new Error(`El dato en [${d}] debe ser un entero entre -9999 y 9999.`);
    }
    memoria[d] = valor;
  }
  return {
    pc: 0,
    ir: null,
    fase: 'fetch',
    registros: { R1: 0, R2: 0, R3: 0 },
    z: 0,
    memoria,
    pasos: 0,
    ejecutadas: 0,
    mensaje: 'Listo: pulsa Paso para hacer fetch de la instrucción en la dirección 0.',
    detenido: false,
  };
}

export function registroDestino(instr: Instruccion | undefined): Registro | undefined {
  return instr?.destino;
}

function clonar(e: EstadoCpu): EstadoCpu {
  return { ...e, registros: { ...e.registros }, memoria: [...e.memoria] };
}

/** Avanza una fase (fetch, decode o execute). No muta el estado recibido. */
export function paso(estado: EstadoCpu, programa: Instruccion[]): EstadoCpu {
  if (estado.detenido) return estado;
  const e = clonar(estado);
  if (e.pasos >= MAX_PASOS) {
    e.detenido = true;
    e.fase = 'detenido';
    e.motivoDetencion = `Límite de ${MAX_PASOS} pasos alcanzado; revisa los saltos, puede haber un bucle infinito. Se conserva el último estado.`;
    e.mensaje = e.motivoDetencion;
    return e;
  }
  e.pasos++;
  const instr = programa[e.pc];
  if (e.fase === 'fetch') {
    if (!instr) {
      e.detenido = true;
      e.fase = 'detenido';
      e.motivoDetencion = `PC = ${e.pc} quedó fuera del programa (0 a ${programa.length - 1}) sin HALT; el ciclo se detiene y se conserva el último estado. Agrega HALT o corrige el salto.`;
      e.mensaje = e.motivoDetencion;
      return e;
    }
    e.ir = instr.texto;
    e.fase = 'decode';
    e.mensaje = `Fetch: por el bus de direcciones se pide la celda ${e.pc} y por el bus de datos llega «${instr.texto}» al registro de instrucción (IR). PC sigue en ${e.pc} hasta ejecutar.`;
    return e;
  }
  if (!instr) {
    e.detenido = true;
    e.fase = 'detenido';
    e.motivoDetencion = `PC = ${e.pc} quedó fuera del programa sin HALT; se conserva el último estado.`;
    e.mensaje = e.motivoDetencion;
    return e;
  }
  if (e.fase === 'decode') {
    e.fase = 'execute';
    e.mensaje = `Decode: la unidad de control interpreta «${instr.texto}» (${describir(instr)}) y prepara los operandos. Todavía no cambia ningún registro.`;
    return e;
  }
  // execute
  const pcAntes = e.pc;
  let siguiente = e.pc + 1;
  let detalle = '';
  switch (instr.operacion) {
    case 'LOAD': {
      const v = e.memoria[instr.direccion!];
      e.registros[instr.destino!] = v;
      detalle = `${instr.destino} ← memoria[${instr.direccion}] = ${v} (el dato viaja por el bus de datos)`;
      break;
    }
    case 'STORE': {
      const v = e.registros[instr.fuenteA!];
      e.memoria[instr.direccion!] = v;
      detalle = `memoria[${instr.direccion}] ← ${instr.fuenteA} = ${v} (la dirección va por el bus de direcciones y el valor por el de datos)`;
      break;
    }
    case 'ADD':
    case 'SUB': {
      const a = e.registros[instr.fuenteA!];
      const b = e.registros[instr.fuenteB!];
      const r = instr.operacion === 'ADD' ? a + b : a - b;
      e.registros[instr.destino!] = r;
      e.z = r === 0 ? 1 : 0;
      detalle = `${instr.destino} = ${a} ${instr.operacion === 'ADD' ? '+' : '−'} ${b} = ${r}; la bandera Z queda en ${e.z}${r === 0 ? ' porque el resultado es cero' : ''}`;
      break;
    }
    case 'LOADI': {
      e.registros[instr.destino!] = instr.valor!;
      detalle = `${instr.destino} ← ${instr.valor} (valor inmediato incluido en la propia instrucción)`;
      break;
    }
    case 'JMP': {
      siguiente = instr.direccion!;
      detalle = `salto incondicional a la dirección ${siguiente}`;
      break;
    }
    case 'JZ': {
      if (e.z === 1) {
        siguiente = instr.direccion!;
        detalle = `como Z = 1, se toma el salto a la dirección ${siguiente}`;
      } else {
        detalle = `como Z = 0, no se salta y se sigue con la siguiente instrucción`;
      }
      break;
    }
    case 'HALT': {
      e.detenido = true;
      e.fase = 'detenido';
      e.ejecutadas++;
      e.mensaje = `Execute: HALT detiene el ciclo. Se ejecutaron ${e.ejecutadas} instrucciones; estado final R1 = ${e.registros.R1}, R2 = ${e.registros.R2}, R3 = ${e.registros.R3}, Z = ${e.z}.`;
      return e;
    }
    default:
      throw new Error(`Operación no admitida: ${instr.operacion}.`);
  }
  e.pc = siguiente;
  e.ejecutadas++;
  e.fase = 'fetch';
  e.mensaje = `Execute: ${detalle}; PC pasa de ${pcAntes} a ${siguiente}.`;
  return e;
}

function describir(instr: Instruccion): string {
  switch (instr.operacion) {
    case 'LOAD': return `copiar memoria[${instr.direccion}] en ${instr.destino}`;
    case 'STORE': return `guardar ${instr.fuenteA} en memoria[${instr.direccion}]`;
    case 'ADD': return `sumar ${instr.fuenteA} y ${instr.fuenteB} en ${instr.destino}`;
    case 'SUB': return `restar ${instr.fuenteB} de ${instr.fuenteA} en ${instr.destino}`;
    case 'LOADI': return `cargar el inmediato ${instr.valor} en ${instr.destino}`;
    case 'JMP': return `saltar a ${instr.direccion}`;
    case 'JZ': return `saltar a ${instr.direccion} solo si Z = 1`;
    default: return 'detener el ciclo';
  }
}

/** Avanza fases hasta completar la instrucción en curso. */
export function instruccionCompleta(estado: EstadoCpu, programa: Instruccion[]): EstadoCpu {
  let e = paso(estado, programa);
  while (!e.detenido && e.fase !== 'fetch') e = paso(e, programa);
  return e;
}

/** Ejecuta hasta HALT o hasta el límite de pasos. */
export function ejecutarTodo(estado: EstadoCpu, programa: Instruccion[]): EstadoCpu {
  let e = estado;
  while (!e.detenido) e = paso(e, programa);
  return e;
}
