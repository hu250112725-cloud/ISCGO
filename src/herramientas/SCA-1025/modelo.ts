// SCA-1025: subconjunto SQL interpretado por parser propio sobre una base
// ficticia en memoria. Nunca se conecta a bases reales ni usa eval.
export type Valor = string | number | null;
export type Fila = Record<string, Valor>;

export interface RestriccionCheck {
  columna: string;
  operador: string;
  valor: number;
}
export interface Tabla {
  columnas: string[];
  filas: Fila[];
  checks: RestriccionCheck[];
}
export interface Disparador {
  nombre: string;
  tablaOrigen: string;
  tablaDestino: string;
  columnas: string[];
  valores: (string | { nueva: string })[];
}
export interface EstadoBase {
  tablas: Record<string, Tabla>;
  transaccion: Record<string, Tabla> | null;
  disparadores: Disparador[];
}
export interface Resultado {
  columnas: string[];
  filas: Valor[][];
  mensaje: string;
  recortado: boolean;
  totalFilas: number;
}

export const MAX_FILAS = 100;
export const CONSULTA_GUIADA =
  'SELECT c.nombre, SUM(p.cantidad * p.precio) AS ventas FROM clientes c JOIN pedidos p ON p.cliente_id = c.id GROUP BY c.nombre ORDER BY ventas DESC';

export function estadoPrecargado(): EstadoBase {
  return {
    transaccion: null,
    disparadores: [],
    tablas: {
      clientes: {
        columnas: ['id', 'nombre', 'ciudad', 'correo'],
        checks: [],
        filas: [
          { id: 1, nombre: 'Ana', ciudad: 'CDMX', correo: 'ana@ejemplo.invalid' },
          { id: 2, nombre: 'Beto', ciudad: 'CDMX', correo: 'beto@ejemplo.invalid' },
          { id: 3, nombre: 'Cora', ciudad: 'Puebla', correo: 'cora@ejemplo.invalid' },
        ],
      },
      pedidos: {
        columnas: ['id', 'cliente_id', 'producto', 'cantidad', 'precio'],
        checks: [
          { columna: 'cantidad', operador: '>', valor: 0 },
          { columna: 'precio', operador: '>=', valor: 0 },
        ],
        filas: [
          { id: 1, cliente_id: 1, producto: 'Producto A', cantidad: 2, precio: 350 },
          { id: 2, cliente_id: 1, producto: 'Producto B', cantidad: 1, precio: 200 },
          { id: 3, cliente_id: 2, producto: 'Producto C', cantidad: 3, precio: 100 },
        ],
      },
    },
  };
}

export interface Reto {
  id: string;
  titulo: string;
  consulta: string;
  esperado: string;
  parametro?: string;
}
export const RETOS: Reto[] = [
  {
    id: 'u1',
    titulo: 'Unidad 1 · Crear tabla con CHECK',
    consulta:
      'CREATE TABLE auditoria (id INTEGER, pedido_id INTEGER, nota TEXT, CHECK (pedido_id > 0))',
    esperado: 'Se crea la tabla auditoria vacía; un pedido_id de 0 o negativo violaría el CHECK.',
  },
  {
    id: 'u2',
    titulo: 'Unidad 2 · LEFT JOIN incluyendo a Cora con 0',
    consulta:
      'SELECT c.nombre, COALESCE(SUM(p.cantidad * p.precio), 0) AS ventas FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id GROUP BY c.nombre ORDER BY ventas DESC',
    esperado: 'Ana 900, Beto 300 y Cora 0: el LEFT JOIN conserva a quien no tiene pedidos.',
  },
  {
    id: 'u3',
    titulo: 'Unidad 3 · ¿Por qué no hay GRANT?',
    consulta: 'GRANT SELECT ON clientes TO ana',
    esperado:
      'Se deniega con explicación: SQLite no tiene usuarios ni GRANT; los permisos son del archivo.',
  },
  {
    id: 'u4',
    titulo: 'Unidad 4 · Transferencia con ROLLBACK (paso 1 de 3)',
    consulta: 'BEGIN',
    esperado:
      'Después ejecuta un UPDATE y luego ROLLBACK: el cambio se deshace y la base vuelve a como estaba.',
  },
  {
    id: 'u5',
    titulo: 'Unidad 5 · Trigger de auditoría (tras crear auditoria)',
    consulta:
      "CREATE TRIGGER auditar_pedido AFTER INSERT ON pedidos BEGIN INSERT INTO auditoria (id, pedido_id, nota) VALUES (NEW.id, NEW.id, 'pedido nuevo'); END",
    esperado:
      'Al insertar un pedido nuevo se agrega una fila en auditoria. Primero crea auditoria (reto de la unidad 1).',
  },
  {
    id: 'u6',
    titulo: 'Unidad 6 · Consulta parametrizada contra inyección',
    consulta: 'SELECT nombre, ciudad FROM clientes WHERE ciudad = ?',
    parametro: 'CDMX',
    esperado:
      'Devuelve Ana y Beto. El parámetro viaja como dato, nunca como SQL: prueba con «\' OR \'1\'=\'1» y no devuelve filas.',
  },
];

// ---------- Tokenizador ----------
interface Token {
  tipo: 'palabra' | 'numero' | 'texto' | 'simbolo' | 'parametro';
  valor: string;
}
function tokenizar(sql: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < sql.length) {
    const c = sql[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === "'") {
      let j = i + 1;
      let texto = '';
      for (;;) {
        if (j >= sql.length) throw new Error('Error de sintaxis: falta la comilla de cierre de un texto.');
        if (sql[j] === "'") {
          if (sql[j + 1] === "'") { texto += "'"; j += 2; continue; }
          break;
        }
        texto += sql[j]; j++;
      }
      tokens.push({ tipo: 'texto', valor: texto });
      i = j + 1;
      continue;
    }
    if (/[0-9]/.test(c) || (c === '-' && /[0-9]/.test(sql[i + 1] ?? ''))) {
      const m = /^-?\d+(\.\d+)?/.exec(sql.slice(i));
      tokens.push({ tipo: 'numero', valor: m![0] });
      i += m![0].length;
      continue;
    }
    if (/[A-Za-z_áéíóúñ]/.test(c)) {
      const m = /^[A-Za-z_áéíóúñ][A-Za-z0-9_áéíóúñ]*/.exec(sql.slice(i));
      tokens.push({ tipo: 'palabra', valor: m![0] });
      i += m![0].length;
      continue;
    }
    if (c === '?') { tokens.push({ tipo: 'parametro', valor: '?' }); i++; continue; }
    const dos = sql.slice(i, i + 2);
    if (['>=', '<=', '<>', '!='].includes(dos)) {
      tokens.push({ tipo: 'simbolo', valor: dos }); i += 2; continue;
    }
    if ('(),.*=<>;'.includes(c)) { tokens.push({ tipo: 'simbolo', valor: c }); i++; continue; }
    throw new Error(`Error de sintaxis: carácter no admitido «${c}». Revisa la sentencia.`);
  }
  return tokens;
}

class Cursor {
  pos = 0;
  constructor(public tokens: Token[]) {}
  ver(): Token | undefined { return this.tokens[this.pos]; }
  tomar(): Token | undefined { return this.tokens[this.pos++]; }
  esPalabra(p: string): boolean {
    const t = this.ver();
    return t?.tipo === 'palabra' && t.valor.toUpperCase() === p;
  }
  esperarPalabra(p: string): void {
    if (!this.esPalabra(p)) throw new Error(`Error de sintaxis: se esperaba ${p} y se encontró ${this.describir()}.`);
    this.pos++;
  }
  esSimbolo(s: string): boolean {
    const t = this.ver();
    return t?.tipo === 'simbolo' && t.valor === s;
  }
  esperarSimbolo(s: string): void {
    if (!this.esSimbolo(s)) throw new Error(`Error de sintaxis: se esperaba «${s}» y se encontró ${this.describir()}.`);
    this.pos++;
  }
  describir(): string {
    const t = this.ver();
    return t ? `«${t.valor}»` : 'el fin de la sentencia';
  }
  identificador(que: string): string {
    const t = this.tomar();
    if (!t || t.tipo !== 'palabra') throw new Error(`Error de sintaxis: se esperaba ${que} y se encontró ${t ? `«${t.valor}»` : 'el fin de la sentencia'}.`);
    return t.valor.toLowerCase();
  }
  fin(): void {
    if (this.pos < this.tokens.length) {
      throw new Error(`Error de sintaxis: sobra ${this.describir()} al final. Una sentencia por ejecución.`);
    }
  }
}

function clonar(estado: EstadoBase): EstadoBase {
  return JSON.parse(JSON.stringify(estado)) as EstadoBase;
}
function tablaDe(estado: EstadoBase, nombre: string): Tabla {
  const t = estado.tablas[nombre];
  if (!t) {
    throw new Error(
      `Tabla inexistente: «${nombre}» no existe en la base desechable. Tablas disponibles: ${Object.keys(estado.tablas).join(', ')}.`,
    );
  }
  return t;
}
function comparar(a: Valor, operador: string, b: Valor): boolean {
  if (a === null || b === null) return false;
  switch (operador) {
    case '=': return a === b;
    case '<>': case '!=': return a !== b;
    case '>': return a > b;
    case '<': return a < b;
    case '>=': return a >= b;
    case '<=': return a <= b;
    default: throw new Error(`Operador no admitido: «${operador}».`);
  }
}

// Expresión acotada: literal, parámetro, columna [alias.columna] y producto a*b.
type Expresion =
  | { tipo: 'literal'; valor: Valor }
  | { tipo: 'columna'; alias?: string; columna: string }
  | { tipo: 'producto'; a: Expresion; b: Expresion };

function leerExpresion(cur: Cursor, parametro: string | undefined): Expresion {
  const base = leerFactor(cur, parametro);
  if (cur.esSimbolo('*')) {
    cur.tomar();
    return { tipo: 'producto', a: base, b: leerFactor(cur, parametro) };
  }
  return base;
}
function leerFactor(cur: Cursor, parametro: string | undefined): Expresion {
  const t = cur.tomar();
  if (!t) throw new Error('Error de sintaxis: falta una expresión.');
  if (t.tipo === 'numero') return { tipo: 'literal', valor: Number(t.valor) };
  if (t.tipo === 'texto') return { tipo: 'literal', valor: t.valor };
  if (t.tipo === 'parametro') {
    if (parametro === undefined) {
      throw new Error('Falta el parámetro: la consulta usa «?»; escribe su valor en el campo de parámetro.');
    }
    // El parámetro es un dato, jamás se interpreta como SQL.
    return { tipo: 'literal', valor: parametro };
  }
  if (t.tipo === 'palabra') {
    if (t.valor.toUpperCase() === 'NULL') return { tipo: 'literal', valor: null };
    if (cur.esSimbolo('.')) {
      cur.tomar();
      return { tipo: 'columna', alias: t.valor.toLowerCase(), columna: cur.identificador('el nombre de una columna') };
    }
    return { tipo: 'columna', columna: t.valor.toLowerCase() };
  }
  throw new Error(`Error de sintaxis: expresión no válida cerca de «${t.valor}».`);
}

function evaluar(expr: Expresion, fila: Fila, aliasConocidos: Map<string, string[]>): Valor {
  if (expr.tipo === 'literal') return expr.valor;
  if (expr.tipo === 'producto') {
    const a = evaluar(expr.a, fila, aliasConocidos);
    const b = evaluar(expr.b, fila, aliasConocidos);
    if (a === null || b === null) return null;
    if (typeof a !== 'number' || typeof b !== 'number') {
      throw new Error('Solo se pueden multiplicar valores numéricos.');
    }
    return a * b;
  }
  if (expr.alias) {
    const columnas = aliasConocidos.get(expr.alias);
    if (!columnas) throw new Error(`Alias desconocido: «${expr.alias}». Revisa el FROM y los JOIN.`);
    if (!columnas.includes(expr.columna)) {
      throw new Error(`Columna inexistente: «${expr.alias}.${expr.columna}». Columnas de ${expr.alias}: ${columnas.join(', ')}.`);
    }
    return fila[`${expr.alias}.${expr.columna}`] ?? null;
  }
  const conEsa = [...aliasConocidos.entries()].filter(([, cols]) => cols.includes(expr.columna));
  if (conEsa.length === 0) {
    throw new Error(`Columna inexistente: «${expr.columna}». Revisa el nombre en el SELECT/WHERE.`);
  }
  if (conEsa.length > 1) {
    throw new Error(`Columna ambigua: «${expr.columna}» existe en varias tablas; califícala con su alias, p. ej. ${conEsa[0][0]}.${expr.columna}.`);
  }
  return fila[`${conEsa[0][0]}.${expr.columna}`] ?? null;
}

interface Condicion { a: Expresion; operador: string; b: Expresion }
function leerCondiciones(cur: Cursor, parametro: string | undefined): Condicion[] {
  const lista: Condicion[] = [];
  for (;;) {
    const a = leerExpresion(cur, parametro);
    const op = cur.tomar();
    if (!op || op.tipo !== 'simbolo' || !['=', '<>', '!=', '>', '<', '>=', '<='].includes(op.valor)) {
      throw new Error(`Error de sintaxis: se esperaba un operador de comparación (=, <>, >, <, >=, <=) y se encontró ${op ? `«${op.valor}»` : 'el fin'}.`);
    }
    lista.push({ a, operador: op.valor, b: leerExpresion(cur, parametro) });
    if (cur.esPalabra('AND')) { cur.tomar(); continue; }
    return lista;
  }
}
function cumple(condiciones: Condicion[], fila: Fila, alias: Map<string, string[]>): boolean {
  return condiciones.every((c) => comparar(evaluar(c.a, fila, alias), c.operador, evaluar(c.b, fila, alias)));
}

// ---------- SELECT ----------
interface ColumnaSalida {
  nombre: string;
  expr?: Expresion;
  agregado?: 'SUM' | 'COUNT';
  exprAgregado?: Expresion;
  coalesceCero?: boolean;
}

function ejecutarSelect(estado: EstadoBase, cur: Cursor, parametro: string | undefined): Resultado {
  cur.esperarPalabra('SELECT');
  const salida: ColumnaSalida[] = [];
  let estrella = false;
  for (;;) {
    if (cur.esSimbolo('*')) { cur.tomar(); estrella = true; }
    else if (cur.esPalabra('COUNT') || cur.esPalabra('SUM') || cur.esPalabra('COALESCE')) {
      const funcion = cur.tomar()!.valor.toUpperCase();
      cur.esperarSimbolo('(');
      if (funcion === 'COALESCE') {
        const interna = cur.tomar();
        if (!interna || !['SUM', 'COUNT'].includes(interna.valor.toUpperCase())) {
          throw new Error('En este subconjunto COALESCE solo envuelve SUM o COUNT, p. ej. COALESCE(SUM(...), 0).');
        }
        cur.esperarSimbolo('(');
        const expr = interna.valor.toUpperCase() === 'COUNT' && cur.esSimbolo('*')
          ? (cur.tomar(), undefined)
          : leerExpresion(cur, parametro);
        cur.esperarSimbolo(')');
        cur.esperarSimbolo(',');
        const cero = cur.tomar();
        if (cero?.tipo !== 'numero') throw new Error('COALESCE espera un número como segundo argumento en este subconjunto.');
        cur.esperarSimbolo(')');
        salida.push({ nombre: `${interna.valor.toLowerCase()}(...)`, agregado: interna.valor.toUpperCase() as 'SUM' | 'COUNT', exprAgregado: expr, coalesceCero: true });
      } else {
        const expr = funcion === 'COUNT' && cur.esSimbolo('*')
          ? (cur.tomar(), undefined)
          : leerExpresion(cur, parametro);
        cur.esperarSimbolo(')');
        salida.push({ nombre: `${funcion.toLowerCase()}(...)`, agregado: funcion as 'SUM' | 'COUNT', exprAgregado: expr });
      }
    } else {
      const expr = leerExpresion(cur, parametro);
      salida.push({ nombre: expr.tipo === 'columna' ? expr.columna : 'valor', expr });
    }
    if (cur.esPalabra('AS')) {
      cur.tomar();
      salida[salida.length - 1].nombre = cur.identificador('un alias tras AS');
    }
    if (cur.esSimbolo(',')) { cur.tomar(); continue; }
    break;
  }
  cur.esperarPalabra('FROM');
  const nombreBase = cur.identificador('el nombre de una tabla tras FROM');
  const tablaBase = tablaDe(estado, nombreBase);
  let aliasBase = nombreBase;
  if (cur.ver()?.tipo === 'palabra' && !cur.esPalabra('JOIN') && !cur.esPalabra('LEFT') && !cur.esPalabra('WHERE') && !cur.esPalabra('GROUP') && !cur.esPalabra('ORDER') && !cur.esPalabra('LIMIT')) {
    aliasBase = cur.tomar()!.valor.toLowerCase();
  }
  const alias = new Map<string, string[]>([[aliasBase, tablaBase.columnas]]);
  let filas: Fila[] = tablaBase.filas.map((f) => {
    const fila: Fila = {};
    for (const c of tablaBase.columnas) fila[`${aliasBase}.${c}`] = f[c] ?? null;
    return fila;
  });

  while (cur.esPalabra('JOIN') || cur.esPalabra('LEFT')) {
    const izquierdo = cur.esPalabra('LEFT');
    if (izquierdo) { cur.tomar(); cur.esperarPalabra('JOIN'); }
    else cur.tomar();
    const nombreOtra = cur.identificador('el nombre de la tabla del JOIN');
    const tablaOtra = tablaDe(estado, nombreOtra);
    let aliasOtra = nombreOtra;
    if (cur.ver()?.tipo === 'palabra' && !cur.esPalabra('ON')) aliasOtra = cur.tomar()!.valor.toLowerCase();
    cur.esperarPalabra('ON');
    const condiciones = leerCondiciones(cur, parametro);
    alias.set(aliasOtra, tablaOtra.columnas);
    const nuevas: Fila[] = [];
    for (const fila of filas) {
      let hubo = false;
      for (const otra of tablaOtra.filas) {
        const combinada = { ...fila };
        for (const c of tablaOtra.columnas) combinada[`${aliasOtra}.${c}`] = otra[c] ?? null;
        if (cumple(condiciones, combinada, alias)) { nuevas.push(combinada); hubo = true; }
      }
      if (!hubo && izquierdo) {
        const combinada = { ...fila };
        for (const c of tablaOtra.columnas) combinada[`${aliasOtra}.${c}`] = null;
        nuevas.push(combinada);
      }
    }
    filas = nuevas;
  }

  if (cur.esPalabra('WHERE')) {
    cur.tomar();
    const condiciones = leerCondiciones(cur, parametro);
    filas = filas.filter((f) => cumple(condiciones, f, alias));
  }

  const grupoPor: Expresion[] = [];
  if (cur.esPalabra('GROUP')) {
    cur.tomar(); cur.esperarPalabra('BY');
    for (;;) {
      grupoPor.push(leerExpresion(cur, parametro));
      if (cur.esSimbolo(',')) { cur.tomar(); continue; }
      break;
    }
  }
  let orden: { nombre: string; descendente: boolean } | undefined;
  if (cur.esPalabra('ORDER')) {
    cur.tomar(); cur.esperarPalabra('BY');
    orden = { nombre: cur.identificador('la columna del ORDER BY'), descendente: false };
    if (cur.esPalabra('DESC')) { cur.tomar(); orden.descendente = true; }
    else if (cur.esPalabra('ASC')) cur.tomar();
  }
  let limite: number | undefined;
  if (cur.esPalabra('LIMIT')) {
    cur.tomar();
    const t = cur.tomar();
    if (t?.tipo !== 'numero' || !Number.isInteger(Number(t.valor)) || Number(t.valor) < 0) {
      throw new Error('LIMIT espera un entero mayor o igual que 0.');
    }
    limite = Number(t.valor);
  }
  cur.fin();

  const columnasSalida = estrella
    ? [...alias.entries()].flatMap(([a, cols]) => cols.map((c) => `${a}.${c}`))
    : salida.map((s) => s.nombre);
  const hayAgregado = salida.some((s) => s.agregado);

  const proyectar = (grupo: Fila[]): Valor[] => {
    if (estrella) {
      const f = grupo[0] ?? {};
      return columnasSalida.map((c) => f[c] ?? null);
    }
    return salida.map((s) => {
      if (!s.agregado) return grupo.length ? evaluar(s.expr!, grupo[0], alias) : null;
      if (s.agregado === 'COUNT') {
        const cuenta = s.exprAgregado
          ? grupo.filter((f) => evaluar(s.exprAgregado!, f, alias) !== null).length
          : grupo.length;
        return cuenta;
      }
      let suma: number | null = null;
      for (const f of grupo) {
        const v = evaluar(s.exprAgregado!, f, alias);
        if (v === null) continue;
        if (typeof v !== 'number') throw new Error('SUM solo suma valores numéricos.');
        suma = (suma ?? 0) + v;
      }
      return suma === null && s.coalesceCero ? 0 : suma;
    });
  };

  let resultado: Valor[][];
  if (grupoPor.length > 0 || hayAgregado) {
    const grupos = new Map<string, Fila[]>();
    if (grupoPor.length === 0) grupos.set('', filas);
    else {
      for (const f of filas) {
        const clave = grupoPor.map((g) => String(evaluar(g, f, alias))).join('|');
        grupos.set(clave, [...(grupos.get(clave) ?? []), f]);
      }
    }
    resultado = [...grupos.values()].map(proyectar);
  } else {
    resultado = filas.map((f) => proyectar([f]));
  }

  if (orden) {
    const idx = columnasSalida.indexOf(orden.nombre);
    if (idx < 0) throw new Error(`Columna inexistente en ORDER BY: «${orden.nombre}». Usa una columna o alias del SELECT: ${columnasSalida.join(', ')}.`);
    resultado.sort((a, b) => {
      const va = a[idx]; const vb = b[idx];
      const cmp = va === null ? -1 : vb === null ? 1 : va < vb ? -1 : va > vb ? 1 : 0;
      return orden!.descendente ? -cmp : cmp;
    });
  }
  const total = resultado.length;
  if (limite !== undefined) resultado = resultado.slice(0, limite);
  const recortado = resultado.length > MAX_FILAS;
  if (recortado) resultado = resultado.slice(0, MAX_FILAS);
  return {
    columnas: columnasSalida,
    filas: resultado,
    totalFilas: total,
    recortado,
    mensaje: total === 0
      ? 'Sin resultados: la consulta es válida pero no devolvió filas.'
      : `Consulta válida: ${total} fila${total === 1 ? '' : 's'}${recortado ? ` (se muestran las primeras ${MAX_FILAS})` : ''}.`,
  };
}

// ---------- Escrituras ----------
function validarFila(estado: EstadoBase, nombre: string, tabla: Tabla, fila: Fila): void {
  for (const check of tabla.checks) {
    const v = fila[check.columna];
    if (typeof v === 'number' && !comparar(v, check.operador, check.valor)) {
      throw new Error(
        `Violación de CHECK en ${nombre}: ${check.columna} debe cumplir ${check.columna} ${check.operador} ${check.valor} y vale ${v}. No se insertó nada.`,
      );
    }
  }
  if (nombre === 'pedidos' && fila.cliente_id !== null && fila.cliente_id !== undefined) {
    const existe = estado.tablas.clientes?.filas.some((c) => c.id === fila.cliente_id);
    if (!existe) {
      throw new Error(
        `Violación de clave foránea: pedidos.cliente_id = ${String(fila.cliente_id)} no existe en clientes.id. Revisa el cliente antes de insertar; no se insertó nada.`,
      );
    }
  }
  if (tabla.columnas.includes('id') && fila.id !== null && fila.id !== undefined) {
    if (tabla.filas.some((f) => f.id === fila.id)) {
      throw new Error(`Clave primaria duplicada: ya existe una fila con id = ${String(fila.id)} en ${nombre}.`);
    }
  }
}

function leerValores(cur: Cursor, parametro: string | undefined): Valor[] {
  cur.esperarSimbolo('(');
  const valores: Valor[] = [];
  for (;;) {
    const expr = leerExpresion(cur, parametro);
    if (expr.tipo !== 'literal') throw new Error('En VALUES solo se admiten literales (números, textos entre comillas o ?).');
    valores.push(expr.valor);
    if (cur.esSimbolo(',')) { cur.tomar(); continue; }
    break;
  }
  cur.esperarSimbolo(')');
  return valores;
}

function insertar(estado: EstadoBase, nombre: string, columnas: string[], valores: Valor[]): Fila {
  const tabla = tablaDe(estado, nombre);
  if (columnas.length !== valores.length) {
    throw new Error(`INSERT en ${nombre}: ${columnas.length} columnas pero ${valores.length} valores; deben coincidir.`);
  }
  for (const c of columnas) {
    if (!tabla.columnas.includes(c)) {
      throw new Error(`Columna inexistente: «${c}» no está en ${nombre}. Columnas: ${tabla.columnas.join(', ')}.`);
    }
  }
  const fila: Fila = {};
  for (const c of tabla.columnas) fila[c] = null;
  columnas.forEach((c, i) => { fila[c] = valores[i]; });
  validarFila(estado, nombre, tabla, fila);
  tabla.filas.push(fila);
  // Disparadores acotados: solo AFTER INSERT registrados por CREATE TRIGGER.
  for (const d of estado.disparadores.filter((x) => x.tablaOrigen === nombre)) {
    const destino = tablaDe(estado, d.tablaDestino);
    const nueva: Fila = {};
    for (const c of destino.columnas) nueva[c] = null;
    d.columnas.forEach((c, i) => {
      const v = d.valores[i];
      nueva[c] = typeof v === 'string' ? v : (fila[v.nueva] ?? null);
    });
    validarFila(estado, d.tablaDestino, destino, nueva);
    destino.filas.push(nueva);
  }
  return fila;
}

const DENEGADAS: Record<string, string> = {
  GRANT: 'Denegado: SQLite no tiene usuarios ni sentencias GRANT/REVOKE; los permisos son los del archivo de la base. En un DBMS servidor sí existirían.',
  REVOKE: 'Denegado: SQLite no tiene usuarios ni sentencias GRANT/REVOKE; los permisos son los del archivo de la base.',
  DROP: 'Denegado en la práctica: no se puede borrar tablas de la base desechable. Usa Reiniciar base para volver al estado precargado.',
  ALTER: 'Denegado en la práctica: el esquema precargado no se altera aquí; puedes crear tablas nuevas con CREATE TABLE.',
  PRAGMA: 'Denegado en la práctica: PRAGMA queda fuera del subconjunto acotado.',
  ATTACH: 'Denegado: nunca se adjuntan bases reales; solo existe la base ficticia en memoria.',
};

export interface SalidaEjecucion {
  estado: EstadoBase;
  resultado: Resultado;
}

export function ejecutar(
  estadoPrevio: EstadoBase,
  sql: string,
  parametro?: string,
): SalidaEjecucion {
  const texto = sql.trim().replace(/;$/, '');
  if (texto === '') throw new Error('Escribe una sentencia SQL antes de ejecutar.');
  const cur = new Cursor(tokenizar(texto));
  const primera = cur.ver();
  if (!primera || primera.tipo !== 'palabra') {
    throw new Error('Error de sintaxis: la sentencia debe empezar con SELECT, INSERT, UPDATE, DELETE, CREATE, BEGIN, COMMIT o ROLLBACK.');
  }
  const verbo = primera.valor.toUpperCase();
  if (DENEGADAS[verbo]) throw new Error(DENEGADAS[verbo]);

  // Se trabaja sobre una copia: si algo falla, el estado previo queda intacto.
  const estado = clonar(estadoPrevio);
  const simple = (mensaje: string): SalidaEjecucion => ({
    estado,
    resultado: { columnas: [], filas: [], totalFilas: 0, recortado: false, mensaje },
  });

  if (verbo === 'SELECT') {
    return { estado, resultado: ejecutarSelect(estado, cur, parametro) };
  }
  if (verbo === 'BEGIN') {
    cur.tomar(); cur.fin();
    if (estado.transaccion) throw new Error('Ya hay una transacción abierta: haz COMMIT o ROLLBACK antes de otro BEGIN.');
    estado.transaccion = clonar(estado).tablas;
    return simple('Transacción iniciada: los cambios siguientes se pueden deshacer con ROLLBACK o confirmar con COMMIT.');
  }
  if (verbo === 'COMMIT') {
    cur.tomar(); cur.fin();
    if (!estado.transaccion) throw new Error('No hay transacción abierta que confirmar: primero ejecuta BEGIN.');
    estado.transaccion = null;
    return simple('Transacción confirmada (COMMIT): los cambios quedan en la base desechable.');
  }
  if (verbo === 'ROLLBACK') {
    cur.tomar(); cur.fin();
    if (!estado.transaccion) throw new Error('No hay transacción abierta que deshacer: primero ejecuta BEGIN.');
    estado.tablas = estado.transaccion;
    estado.transaccion = null;
    return simple('ROLLBACK aplicado: la base volvió al estado anterior al BEGIN; los cambios de la transacción se descartaron.');
  }
  if (verbo === 'INSERT') {
    cur.tomar(); cur.esperarPalabra('INTO');
    const nombre = cur.identificador('el nombre de la tabla');
    const tabla = tablaDe(estado, nombre);
    let columnas = tabla.columnas;
    if (cur.esSimbolo('(')) {
      cur.tomar();
      columnas = [];
      for (;;) {
        columnas.push(cur.identificador('una columna'));
        if (cur.esSimbolo(',')) { cur.tomar(); continue; }
        break;
      }
      cur.esperarSimbolo(')');
    }
    cur.esperarPalabra('VALUES');
    const valores = leerValores(cur, parametro);
    cur.fin();
    insertar(estado, nombre, columnas, valores);
    return simple(`INSERT válido: se agregó 1 fila a ${nombre} (ahora tiene ${tablaDe(estado, nombre).filas.length}).`);
  }
  if (verbo === 'UPDATE') {
    cur.tomar();
    const nombre = cur.identificador('el nombre de la tabla');
    const tabla = tablaDe(estado, nombre);
    cur.esperarPalabra('SET');
    const asignaciones: { columna: string; valor: Valor }[] = [];
    for (;;) {
      const columna = cur.identificador('la columna a actualizar');
      if (!tabla.columnas.includes(columna)) {
        throw new Error(`Columna inexistente: «${columna}» no está en ${nombre}. Columnas: ${tabla.columnas.join(', ')}.`);
      }
      cur.esperarSimbolo('=');
      const expr = leerExpresion(cur, parametro);
      if (expr.tipo !== 'literal') throw new Error('En SET solo se admiten literales en este subconjunto.');
      asignaciones.push({ columna, valor: expr.valor });
      if (cur.esSimbolo(',')) { cur.tomar(); continue; }
      break;
    }
    if (!cur.esPalabra('WHERE')) {
      throw new Error('UPDATE sin WHERE actualizaría todas las filas: agrega un WHERE acotado, p. ej. WHERE id = 1.');
    }
    cur.tomar();
    const condiciones = leerCondiciones(cur, parametro);
    cur.fin();
    const alias = new Map([[nombre, tabla.columnas]]);
    let afectadas = 0;
    for (const fila of tabla.filas) {
      const vista: Fila = {};
      for (const c of tabla.columnas) vista[`${nombre}.${c}`] = fila[c];
      if (cumple(condiciones, vista, alias)) {
        const nueva = { ...fila };
        for (const a of asignaciones) nueva[a.columna] = a.valor;
        validarFila(estado, nombre, { ...tabla, filas: tabla.filas.filter((f) => f !== fila) }, nueva);
        Object.assign(fila, nueva);
        afectadas++;
      }
    }
    return simple(`UPDATE válido: ${afectadas} fila${afectadas === 1 ? '' : 's'} actualizada${afectadas === 1 ? '' : 's'} en ${nombre}.`);
  }
  if (verbo === 'DELETE') {
    cur.tomar(); cur.esperarPalabra('FROM');
    const nombre = cur.identificador('el nombre de la tabla');
    const tabla = tablaDe(estado, nombre);
    if (!cur.esPalabra('WHERE')) {
      throw new Error('DELETE sin WHERE borraría todas las filas: agrega un WHERE acotado, p. ej. WHERE id = 1.');
    }
    cur.tomar();
    const condiciones = leerCondiciones(cur, parametro);
    cur.fin();
    const alias = new Map([[nombre, tabla.columnas]]);
    const antes = tabla.filas.length;
    tabla.filas = tabla.filas.filter((fila) => {
      const vista: Fila = {};
      for (const c of tabla.columnas) vista[`${nombre}.${c}`] = fila[c];
      return !cumple(condiciones, vista, alias);
    });
    return simple(`DELETE válido: se borraron ${antes - tabla.filas.length} fila(s) de ${nombre}.`);
  }
  if (verbo === 'CREATE') {
    cur.tomar();
    if (cur.esPalabra('TABLE')) {
      cur.tomar();
      const nombre = cur.identificador('el nombre de la tabla nueva');
      if (estado.tablas[nombre]) throw new Error(`La tabla «${nombre}» ya existe. Elige otro nombre o reinicia la base.`);
      cur.esperarSimbolo('(');
      const columnas: string[] = [];
      const checks: RestriccionCheck[] = [];
      for (;;) {
        if (cur.esPalabra('CHECK')) {
          cur.tomar(); cur.esperarSimbolo('(');
          const columna = cur.identificador('la columna del CHECK');
          const op = cur.tomar();
          const num = cur.tomar();
          if (!op || op.tipo !== 'simbolo' || num?.tipo !== 'numero') {
            throw new Error('CHECK acotado: se espera CHECK (columna operador número), p. ej. CHECK (cantidad > 0).');
          }
          checks.push({ columna, operador: op.valor, valor: Number(num.valor) });
          cur.esperarSimbolo(')');
        } else {
          const columna = cur.identificador('una columna');
          const tipo = cur.tomar();
          if (!tipo || tipo.tipo !== 'palabra' || !['INTEGER', 'TEXT', 'REAL'].includes(tipo.valor.toUpperCase())) {
            throw new Error(`Tipo no admitido para «${columna}»: usa INTEGER, TEXT o REAL.`);
          }
          columnas.push(columna);
          // Restricciones en línea acotadas: PRIMARY KEY / NOT NULL se aceptan y se ignoran.
          while (cur.esPalabra('PRIMARY') || cur.esPalabra('KEY') || cur.esPalabra('NOT') || cur.esPalabra('NULL')) cur.tomar();
          if (cur.esPalabra('CHECK')) {
            cur.tomar(); cur.esperarSimbolo('(');
            const colCheck = cur.identificador('la columna del CHECK');
            const op = cur.tomar();
            const num = cur.tomar();
            if (!op || op.tipo !== 'simbolo' || num?.tipo !== 'numero') {
              throw new Error('CHECK acotado: se espera CHECK (columna operador número).');
            }
            checks.push({ columna: colCheck, operador: op.valor, valor: Number(num.valor) });
            cur.esperarSimbolo(')');
          }
        }
        if (cur.esSimbolo(',')) { cur.tomar(); continue; }
        break;
      }
      cur.esperarSimbolo(')');
      cur.fin();
      if (columnas.length === 0) throw new Error('CREATE TABLE necesita al menos una columna.');
      estado.tablas[nombre] = { columnas, filas: [], checks };
      return simple(`Tabla ${nombre} creada con columnas ${columnas.join(', ')}${checks.length ? ' y CHECK activo' : ''}.`);
    }
    if (cur.esPalabra('TRIGGER')) {
      cur.tomar();
      const nombre = cur.identificador('el nombre del trigger');
      cur.esperarPalabra('AFTER'); cur.esperarPalabra('INSERT'); cur.esperarPalabra('ON');
      const origen = cur.identificador('la tabla origen del trigger');
      tablaDe(estado, origen);
      cur.esperarPalabra('BEGIN');
      cur.esperarPalabra('INSERT'); cur.esperarPalabra('INTO');
      const destino = cur.identificador('la tabla destino del trigger');
      tablaDe(estado, destino);
      cur.esperarSimbolo('(');
      const columnas: string[] = [];
      for (;;) {
        columnas.push(cur.identificador('una columna'));
        if (cur.esSimbolo(',')) { cur.tomar(); continue; }
        break;
      }
      cur.esperarSimbolo(')');
      cur.esperarPalabra('VALUES');
      cur.esperarSimbolo('(');
      const valores: Disparador['valores'] = [];
      for (;;) {
        const t = cur.tomar();
        if (t?.tipo === 'texto') valores.push(t.valor);
        else if (t?.tipo === 'palabra' && t.valor.toUpperCase() === 'NEW') {
          cur.esperarSimbolo('.');
          valores.push({ nueva: cur.identificador('la columna de NEW') });
        } else {
          throw new Error('En el trigger acotado, VALUES admite textos o NEW.columna.');
        }
        if (cur.esSimbolo(',')) { cur.tomar(); continue; }
        break;
      }
      cur.esperarSimbolo(')');
      cur.esperarSimbolo(';');
      cur.esperarPalabra('END');
      cur.fin();
      estado.disparadores.push({ nombre, tablaOrigen: origen, tablaDestino: destino, columnas, valores });
      return simple(`Trigger ${nombre} creado: cada INSERT en ${origen} agregará una fila en ${destino}.`);
    }
    throw new Error('Solo se admiten CREATE TABLE y CREATE TRIGGER en este subconjunto.');
  }
  throw new Error(
    `Error de sintaxis: «${primera.valor}» no inicia una sentencia del subconjunto. Se admite SELECT, INSERT, UPDATE, DELETE, CREATE TABLE/TRIGGER, BEGIN, COMMIT y ROLLBACK. Revisa la ortografía (p. ej. SELECT … FROM …).`,
  );
}
