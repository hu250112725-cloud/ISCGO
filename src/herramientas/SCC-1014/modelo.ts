// SCC-1014: máquina abstracta tipo 8086 (subconjunto didáctico, 16 bits).
// Parser propio con repertorio cerrado; nunca eval ni código arbitrario.
// No afirma equivalencia con x86-64, ARM ni microcontroladores.
export type Registro = 'AX' | 'BX' | 'CX' | 'DX';

export type Operando =
  | { tipo: 'registro'; registro: Registro }
  | { tipo: 'inmediato'; valor: number }
  | { tipo: 'memoria'; direccion: number }
  | { tipo: 'memoriaBx' }
  | { tipo: 'etiqueta'; nombre: string };

export interface Instruccion {
  texto: string;
  mnemonico: string;
  operandos: Operando[];
  etiqueta?: string;
}

export interface EstadoMaquina {
  registros: Record<Registro, number>;
  sp: number;
  ip: number;
  zf: 0 | 1;
  sf: 0 | 1;
  cf: 0 | 1;
  memoria: Record<number, number>;
  pila: number[];
  puertoEntrada: Record<number, number>;
  puertoSalida: Record<number, number>;
  salida: string;
  pasos: number;
  detenido: boolean;
  mensaje: string;
}

export const MAX_PASOS = 500;
const MODULO = 65536;
const SP_INICIAL = 0xfffe;

export function programaSuma(repeticiones: number): string {
  return [
    'MOV AX, 0',
    `MOV CX, ${repeticiones}`,
    'ciclo: ADD AX, CX',
    'DEC CX',
    'JNZ ciclo',
    'PUSH AX',
    'POP BX',
    'HLT',
  ].join('\n');
}

export interface ProgramaPrecargado {
  id: string;
  titulo: string;
  texto: string;
  memoriaInicial: Record<number, number>;
  puertoEntrada: Record<number, number>;
  nota: string;
}
export const PROGRAMAS: ProgramaPrecargado[] = [
  {
    id: 'suma',
    titulo: 'Unidad 2 · Suma 1..5 con ciclo y pila',
    texto: programaSuma(5),
    memoriaInicial: {},
    puertoEntrada: {},
    nota: 'Resultado esperado: AX = 15, BX = 15, CX = 0, ZF = 1 y pila vacía.',
  },
  {
    id: 'direccionamiento',
    titulo: 'Unidad 1 · Direccionamiento indirecto [BX]',
    texto: ['MOV BX, 100', 'MOV AX, [BX]', 'MOV [101], AX', 'HLT'].join('\n'),
    memoriaInicial: { 100: 42 },
    puertoEntrada: {},
    nota: 'memoria[100] = 42 se lee con [BX] y se copia a memoria[101].',
  },
  {
    id: 'procedimiento',
    titulo: 'Unidad 3 · Procedimiento con CALL/RET',
    texto: ['MOV AX, 3', 'CALL doble', 'HLT', 'doble: ADD AX, AX', 'RET'].join('\n'),
    memoriaInicial: {},
    puertoEntrada: {},
    nota: 'CALL guarda la dirección de retorno en la pila; RET la recupera. AX termina en 6.',
  },
  {
    id: 'puerto',
    titulo: 'Unidad 4 · Puerto simulado y salida de texto',
    texto: ['IN AX, 1', 'MOV [200], AX', 'OUT 2, AX', 'INT 1', 'HLT'].join('\n'),
    memoriaInicial: {},
    puertoEntrada: { 1: 65 },
    nota: 'El puerto de entrada 1 entrega 65 («A»); se guarda en memoria[200], sale por el puerto 2 y el servicio INT 1 lo imprime.',
  },
];

const MNEMONICOS = [
  'MOV', 'ADD', 'SUB', 'INC', 'DEC', 'CMP', 'AND', 'OR', 'XOR', 'SHL', 'SHR',
  'JMP', 'JZ', 'JE', 'JNZ', 'JNE', 'LOOP', 'CALL', 'RET', 'PUSH', 'POP',
  'IN', 'OUT', 'INT', 'HLT',
];
const REGISTROS: Registro[] = ['AX', 'BX', 'CX', 'DX'];

export function validarCeldaMemoria(direccionTexto: string, valorTexto: string): { direccion: number; valor: number } {
  const direccion = numeroAcotado(direccionTexto, 'La dirección de memoria');
  const valor = numeroAcotado(valorTexto, 'El valor de memoria');
  return { direccion, valor };
}
function numeroAcotado(texto: string, que: string): number {
  const t = texto.trim();
  const v = /^0x[0-9a-fA-F]+$/.test(t) ? parseInt(t, 16) : /^\d+$/.test(t) ? Number(t) : NaN;
  if (!Number.isInteger(v) || v < 0 || v > 65535) {
    throw new Error(`${que} debe ser un entero entre 0 y 65535 (decimal o 0x…) y se encontró «${texto}».`);
  }
  return v;
}

function analizarOperando(texto: string, linea: number): Operando {
  const t = texto.trim();
  const mayus = t.toUpperCase();
  if ((REGISTROS as string[]).includes(mayus)) return { tipo: 'registro', registro: mayus as Registro };
  if (mayus === 'SP' || mayus === 'IP') {
    throw new Error(`Línea ${linea}: ${mayus} se muestra en la tabla pero no es operando del repertorio acotado; usa AX, BX, CX o DX.`);
  }
  if (t.startsWith('[') && t.endsWith(']')) {
    const dentro = t.slice(1, -1).trim();
    if (dentro.toUpperCase() === 'BX') return { tipo: 'memoriaBx' };
    return { tipo: 'memoria', direccion: numeroAcotado(dentro, `Línea ${linea}: la dirección de memoria`) };
  }
  if (/^\d+$/.test(t) || /^0x[0-9a-fA-F]+$/i.test(t)) {
    return { tipo: 'inmediato', valor: numeroAcotado(t, `Línea ${linea}: el inmediato`) };
  }
  if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) return { tipo: 'etiqueta', nombre: t.toLowerCase() };
  throw new Error(
    `Línea ${linea}: operando inválido «${t}». Se admite registro (AX–DX), inmediato 0–65535, memoria [dir] o [BX], y etiquetas en saltos/CALL.`,
  );
}

export function analizarPrograma(texto: string): Instruccion[] {
  const lineas = texto.split('\n').map((l) => l.trim()).filter((l) => l !== '');
  if (lineas.length === 0) throw new Error('El programa está vacío: escribe al menos HLT.');
  if (lineas.length > 64) throw new Error(`Programa demasiado largo: ${lineas.length} líneas, máximo 64 en el editor acotado.`);
  const etiquetas = new Map<string, number>();
  const instrucciones: Instruccion[] = lineas.map((linea, i) => {
    const n = i + 1;
    let resto = linea;
    let etiqueta: string | undefined;
    const mEtiqueta = /^([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*)$/.exec(linea);
    if (mEtiqueta) {
      etiqueta = mEtiqueta[1].toLowerCase();
      if (etiquetas.has(etiqueta)) throw new Error(`Línea ${n}: etiqueta duplicada «${etiqueta}».`);
      etiquetas.set(etiqueta, i);
      resto = mEtiqueta[2].trim();
      if (resto === '') throw new Error(`Línea ${n}: la etiqueta «${etiqueta}:» debe llevar una instrucción en la misma línea.`);
    }
    const espacio = resto.search(/\s/);
    const mnemonico = (espacio === -1 ? resto : resto.slice(0, espacio)).toUpperCase();
    const textoOperandos = espacio === -1 ? '' : resto.slice(espacio + 1).trim();
    if (!MNEMONICOS.includes(mnemonico)) {
      throw new Error(
        `Línea ${n}: mnemónico «${mnemonico}» fuera del repertorio acotado (${MNEMONICOS.join(', ')}). No se ejecutó nada.`,
      );
    }
    const operandos = textoOperandos === ''
      ? []
      : textoOperandos.split(',').map((o) => analizarOperando(o, n));
    validarOperandos(mnemonico, operandos, n);
    return {
      texto: `${etiqueta ? `${etiqueta}: ` : ''}${mnemonico}${textoOperandos ? ` ${textoOperandos}` : ''}`,
      mnemonico,
      operandos,
      etiqueta,
    };
  });
  for (const [i, instr] of instrucciones.entries()) {
    for (const op of instr.operandos) {
      if (op.tipo === 'etiqueta' && !etiquetas.has(op.nombre)) {
        throw new Error(
          `Línea ${i + 1}: etiqueta inexistente «${op.nombre}» en ${instr.mnemonico}. Etiquetas definidas: ${[...etiquetas.keys()].join(', ') || 'ninguna'}.`,
        );
      }
    }
  }
  return instrucciones;
}

function validarOperandos(mnemonico: string, ops: Operando[], linea: number): void {
  const error = (formato: string) => {
    throw new Error(`Línea ${linea}: operandos inválidos para ${mnemonico}. Formato esperado: ${formato}.`);
  };
  const esDestino = (o?: Operando) => o?.tipo === 'registro' || o?.tipo === 'memoria' || o?.tipo === 'memoriaBx';
  const esFuente = (o?: Operando) => esDestino(o) || o?.tipo === 'inmediato';
  switch (mnemonico) {
    case 'HLT':
    case 'RET':
      if (ops.length !== 0) error(`${mnemonico} (sin operandos)`);
      break;
    case 'MOV':
    case 'ADD':
    case 'SUB':
    case 'AND':
    case 'OR':
    case 'XOR':
      if (ops.length !== 2 || !esDestino(ops[0]) || !esFuente(ops[1])) error(`${mnemonico} destino, fuente`);
      if (ops[0].tipo !== 'registro' && ops[1].tipo !== 'registro' && ops[1].tipo !== 'inmediato') {
        error(`${mnemonico} destino, fuente (no memoria a memoria)`);
      }
      break;
    case 'CMP':
      if (ops.length !== 2 || !esFuente(ops[0]) || !esFuente(ops[1])) error('CMP a, b');
      break;
    case 'INC':
    case 'DEC':
      if (ops.length !== 1 || !esDestino(ops[0])) error(`${mnemonico} destino`);
      break;
    case 'SHL':
    case 'SHR':
      if (ops.length !== 2 || !esDestino(ops[0]) || ops[1].tipo !== 'inmediato') {
        error(`${mnemonico} destino, desplazamiento inmediato`);
      }
      break;
    case 'JMP':
    case 'JZ':
    case 'JE':
    case 'JNZ':
    case 'JNE':
    case 'LOOP':
    case 'CALL':
      if (ops.length !== 1 || ops[0].tipo !== 'etiqueta') error(`${mnemonico} etiqueta`);
      break;
    case 'PUSH':
      if (ops.length !== 1 || !esFuente(ops[0])) error('PUSH fuente');
      break;
    case 'POP':
      if (ops.length !== 1 || !esDestino(ops[0])) error('POP destino');
      break;
    case 'IN':
      if (ops.length !== 2 || ops[0].tipo !== 'registro' || ops[1].tipo !== 'inmediato') error('IN registro, puerto');
      break;
    case 'OUT':
      if (ops.length !== 2 || ops[0].tipo !== 'inmediato' || !esFuente(ops[1])) error('OUT puerto, fuente');
      break;
    case 'INT':
      if (ops.length !== 1 || ops[0].tipo !== 'inmediato') error('INT servicio (solo 1: salida de texto simulada)');
      break;
    default:
      error(mnemonico);
  }
}

export function estadoInicial(
  memoriaInicial: Record<number, number> = {},
  puertoEntrada: Record<number, number> = {},
): EstadoMaquina {
  for (const [dir, valor] of Object.entries(memoriaInicial)) {
    numeroAcotado(dir, 'La dirección de memoria inicial');
    numeroAcotado(String(valor), 'El valor de memoria inicial');
  }
  return {
    registros: { AX: 0, BX: 0, CX: 0, DX: 0 },
    sp: SP_INICIAL,
    ip: 0,
    zf: 0,
    sf: 0,
    cf: 0,
    memoria: { ...memoriaInicial },
    pila: [],
    puertoEntrada: { ...puertoEntrada },
    puertoSalida: {},
    salida: '',
    pasos: 0,
    detenido: false,
    mensaje: 'Listo: pulsa Paso para ejecutar la primera instrucción.',
  };
}

function clonar(e: EstadoMaquina): EstadoMaquina {
  return {
    ...e,
    registros: { ...e.registros },
    memoria: { ...e.memoria },
    pila: [...e.pila],
    puertoEntrada: { ...e.puertoEntrada },
    puertoSalida: { ...e.puertoSalida },
  };
}
function leer(e: EstadoMaquina, op: Operando): number {
  switch (op.tipo) {
    case 'registro': return e.registros[op.registro];
    case 'inmediato': return op.valor;
    case 'memoria': return e.memoria[op.direccion] ?? 0;
    case 'memoriaBx': return e.memoria[e.registros.BX] ?? 0;
    default: throw new Error('Una etiqueta no se puede leer como dato.');
  }
}
function escribir(e: EstadoMaquina, op: Operando, valor: number): void {
  const v = ((valor % MODULO) + MODULO) % MODULO;
  if (op.tipo === 'registro') e.registros[op.registro] = v;
  else if (op.tipo === 'memoria') e.memoria[op.direccion] = v;
  else if (op.tipo === 'memoriaBx') e.memoria[e.registros.BX] = v;
  else throw new Error('Destino de escritura inválido.');
}
function nombreOperando(op: Operando): string {
  switch (op.tipo) {
    case 'registro': return op.registro;
    case 'inmediato': return String(op.valor);
    case 'memoria': return `memoria[${op.direccion}]`;
    case 'memoriaBx': return 'memoria[BX]';
    default: return op.nombre;
  }
}
function banderas(e: EstadoMaquina, resultado: number): void {
  const v = ((resultado % MODULO) + MODULO) % MODULO;
  e.zf = v === 0 ? 1 : 0;
  e.sf = v >= 32768 ? 1 : 0;
}

/** Ejecuta una instrucción. Lanza error específico sin mutar el estado si no se puede. */
export function paso(estado: EstadoMaquina, programa: Instruccion[]): EstadoMaquina {
  if (estado.detenido) return estado;
  const e = clonar(estado);
  if (e.pasos >= MAX_PASOS) {
    e.detenido = true;
    e.mensaje = `Límite de ${MAX_PASOS} pasos alcanzado: la ejecución se detiene con aviso (revisa ciclos sin salida). Se conserva el último estado.`;
    return e;
  }
  const instr = programa[e.ip];
  if (!instr) {
    e.detenido = true;
    e.mensaje = `IP = ${e.ip} quedó fuera del programa sin HLT; la máquina se detiene y se conserva el último estado. Agrega HLT.`;
    return e;
  }
  const etiquetas = new Map<string, number>();
  programa.forEach((p, i) => {
    if (p.etiqueta) etiquetas.set(p.etiqueta, i);
  });
  const destinoEtiqueta = () => {
    const op = instr.operandos[0];
    if (op.tipo !== 'etiqueta' || !etiquetas.has(op.nombre)) {
      throw new Error(`Etiqueta inexistente en «${instr.texto}».`);
    }
    return etiquetas.get(op.nombre)!;
  };
  const ipAntes = e.ip;
  let siguiente = e.ip + 1;
  let detalle = '';
  const [a, b] = instr.operandos;

  switch (instr.mnemonico) {
    case 'MOV': {
      const v = leer(e, b);
      escribir(e, a, v);
      detalle = `${nombreOperando(a)} ← ${v}`;
      break;
    }
    case 'ADD':
    case 'SUB':
    case 'AND':
    case 'OR':
    case 'XOR': {
      const va = leer(e, a);
      const vb = leer(e, b);
      let r: number;
      if (instr.mnemonico === 'ADD') { r = va + vb; e.cf = r > 65535 ? 1 : 0; }
      else if (instr.mnemonico === 'SUB') { r = va - vb; e.cf = va < vb ? 1 : 0; }
      else if (instr.mnemonico === 'AND') { r = va & vb; e.cf = 0; }
      else if (instr.mnemonico === 'OR') { r = va | vb; e.cf = 0; }
      else { r = va ^ vb; e.cf = 0; }
      escribir(e, a, r);
      banderas(e, r);
      const simbolo = { ADD: '+', SUB: '−', AND: 'AND', OR: 'OR', XOR: 'XOR' }[instr.mnemonico];
      detalle = `${nombreOperando(a)} = ${va} ${simbolo} ${vb} = ${leer(e, a)} (módulo 65536); ZF = ${e.zf}, SF = ${e.sf}, CF = ${e.cf}`;
      break;
    }
    case 'CMP': {
      const va = leer(e, a);
      const vb = leer(e, b);
      e.cf = va < vb ? 1 : 0;
      banderas(e, va - vb);
      detalle = `compara ${va} con ${vb} sin guardar el resultado; ZF = ${e.zf} (${va === vb ? 'iguales' : 'distintos'}), CF = ${e.cf}`;
      break;
    }
    case 'INC':
    case 'DEC': {
      const va = leer(e, a);
      const r = instr.mnemonico === 'INC' ? va + 1 : va - 1;
      escribir(e, a, r);
      banderas(e, r); // INC/DEC no tocan CF, como en 8086.
      detalle = `${nombreOperando(a)} pasa de ${va} a ${leer(e, a)}; ZF = ${e.zf}`;
      break;
    }
    case 'SHL':
    case 'SHR': {
      const va = leer(e, a);
      const n = (b as { valor: number }).valor;
      if (n > 16) throw new Error(`Desplazamiento ${n} fuera de rango: en registros de 16 bits usa 0 a 16.`);
      let r: number;
      if (instr.mnemonico === 'SHL') {
        e.cf = n === 0 ? e.cf : (((va >> (16 - n)) & 1) as 0 | 1);
        r = va << n;
      } else {
        e.cf = n === 0 ? e.cf : (((va >> (n - 1)) & 1) as 0 | 1);
        r = va >> n;
      }
      escribir(e, a, r);
      banderas(e, r);
      detalle = `${nombreOperando(a)} ${instr.mnemonico === 'SHL' ? '<<' : '>>'} ${n}: de ${va} a ${leer(e, a)}; CF = ${e.cf} (último bit que salió)`;
      break;
    }
    case 'JMP':
      siguiente = destinoEtiqueta();
      detalle = `salto a «${(a as { nombre: string }).nombre}»`;
      break;
    case 'JZ':
    case 'JE':
      if (e.zf === 1) { siguiente = destinoEtiqueta(); detalle = 'ZF = 1: se toma el salto'; }
      else detalle = 'ZF = 0: no se salta';
      break;
    case 'JNZ':
    case 'JNE':
      if (e.zf === 0) { siguiente = destinoEtiqueta(); detalle = 'ZF = 0: se toma el salto'; }
      else detalle = 'ZF = 1: no se salta';
      break;
    case 'LOOP': {
      e.registros.CX = (e.registros.CX - 1 + MODULO) % MODULO;
      if (e.registros.CX !== 0) {
        siguiente = destinoEtiqueta();
        detalle = `CX baja a ${e.registros.CX} y se repite el ciclo`;
      } else {
        detalle = 'CX llega a 0 y el ciclo termina';
      }
      break;
    }
    case 'CALL': {
      const retorno = e.ip + 1;
      e.sp = (e.sp - 2 + MODULO) % MODULO;
      e.memoria[e.sp] = retorno;
      e.pila.push(retorno);
      siguiente = destinoEtiqueta();
      detalle = `guarda la dirección de retorno ${retorno} en la pila (SP = ${e.sp}) y salta al procedimiento`;
      break;
    }
    case 'RET': {
      const retorno = e.pila.pop();
      if (retorno === undefined) {
        throw new Error('RET sin retorno: la pila está vacía, no hay dirección guardada por un CALL. Se conserva el último estado válido.');
      }
      delete e.memoria[e.sp];
      e.sp = (e.sp + 2) % MODULO;
      siguiente = retorno;
      detalle = `recupera la dirección de retorno ${retorno} de la pila (SP = ${e.sp})`;
      break;
    }
    case 'PUSH': {
      const v = leer(e, a);
      e.sp = (e.sp - 2 + MODULO) % MODULO;
      e.memoria[e.sp] = v;
      e.pila.push(v);
      detalle = `apila ${v} (SP baja a ${e.sp}; la pila crece hacia direcciones menores)`;
      break;
    }
    case 'POP': {
      const v = e.pila.pop();
      if (v === undefined) {
        throw new Error('POP con pila vacía: no hay ningún valor apilado que recuperar. Se conserva el último estado válido.');
      }
      delete e.memoria[e.sp];
      e.sp = (e.sp + 2) % MODULO;
      escribir(e, a, v);
      detalle = `${nombreOperando(a)} ← ${v} desapilado (SP sube a ${e.sp})`;
      break;
    }
    case 'IN': {
      const puerto = (b as { valor: number }).valor;
      const v = e.puertoEntrada[puerto] ?? 0;
      escribir(e, a, v);
      detalle = `${nombreOperando(a)} ← ${v} desde el puerto simulado de entrada ${puerto}`;
      break;
    }
    case 'OUT': {
      const puerto = (a as { valor: number }).valor;
      const v = leer(e, b);
      e.puertoSalida[puerto] = v;
      detalle = `envía ${v} al puerto simulado de salida ${puerto}`;
      break;
    }
    case 'INT': {
      const servicio = (a as { valor: number }).valor;
      if (servicio !== 1) {
        throw new Error(`Servicio INT ${servicio} no simulado: solo existe INT 1 (salida de texto con el valor de AX). Se conserva el último estado válido.`);
      }
      const v = e.registros.AX;
      const caracter = v >= 32 && v <= 126 ? String.fromCharCode(v) : `[${v}]`;
      e.salida += caracter;
      detalle = `servicio simulado de salida: imprime «${caracter}» (AX = ${v})`;
      break;
    }
    case 'HLT': {
      e.detenido = true;
      e.pasos++;
      e.mensaje = `HLT: máquina detenida tras ${e.pasos} pasos. AX = ${e.registros.AX}, BX = ${e.registros.BX}, CX = ${e.registros.CX}, DX = ${e.registros.DX}, ZF = ${e.zf}, pila ${e.pila.length === 0 ? 'vacía' : `con ${e.pila.length} valor(es)`}.`;
      return e;
    }
    default:
      throw new Error(`Mnemónico no admitido: ${instr.mnemonico}.`);
  }
  e.ip = siguiente;
  e.pasos++;
  e.mensaje = `IP ${ipAntes}: «${instr.texto}» → ${detalle}. IP pasa a ${siguiente}.`;
  return e;
}

/** Ejecuta hasta HLT o hasta el límite de pasos (con aviso, sin congelar). */
export function ejecutarTodo(estado: EstadoMaquina, programa: Instruccion[]): EstadoMaquina {
  let e = estado;
  while (!e.detenido) e = paso(e, programa);
  return e;
}
