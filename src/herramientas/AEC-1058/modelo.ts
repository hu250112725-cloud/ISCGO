// AEC-1058: balanceador por conservación de átomos. Parser propio, sin eval.
// Aritmética racional exacta para hallar coeficientes enteros mínimos.
const ELEMENTOS = new Set(
  ('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn ' +
    'Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce ' +
    'Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn ' +
    'Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og')
    .split(' '),
);

export class ErrorQuimica extends Error {
  codigo: string;
  constructor(codigo: string, mensaje: string) {
    super(mensaje);
    this.codigo = codigo;
  }
}

export interface Especie {
  formula: string;
  lado: 'reactivos' | 'productos';
  coeficientePropuesto: number;
  coeficienteMinimo: number;
  atomos: Record<string, number>;
}

export interface ResultadoBalanceo {
  especies: Especie[];
  ecuacionBalanceada: string;
  conteos: {
    elemento: string;
    propuestaReactivos: number;
    propuestaProductos: number;
    finalReactivos: number;
    finalProductos: number;
  }[];
  propuestaBalanceada: boolean;
  propuestaEsMinima: boolean;
  factorPropuesta: number | null;
  interpretacion: string;
}

interface EspecieParseada {
  formula: string;
  coeficientePropuesto: number;
  atomos: Record<string, number>;
}

function parsearFormula(texto: string, desplazamiento: number): Record<string, number> {
  let i = 0;
  const conteo: Record<string, number> = {};
  const sumar = (parcial: Record<string, number>, factor: number) => {
    for (const [el, n] of Object.entries(parcial)) conteo[el] = (conteo[el] ?? 0) + n * factor;
  };
  const numero = (posicion: number): number => {
    let digitos = '';
    while (i < texto.length && /\d/.test(texto[i])) digitos += texto[i++];
    if (digitos === '') return 1;
    const n = Number(digitos);
    if (n === 0) {
      throw new ErrorQuimica('subindice_cero',
        `Subíndice cero en la posición ${posicion}: un subíndice debe ser un entero positivo; si hay un átomo, no se escribe número.`);
    }
    if (n > 99) {
      throw new ErrorQuimica('subindice_grande',
        `Subíndice ${n} en la posición ${posicion}: el máximo es 99 en esta herramienta.`);
    }
    return n;
  };
  const grupo = (profundidad: number): Record<string, number> => {
    const local: Record<string, number> = {};
    const sumarLocal = (parcial: Record<string, number>, factor: number) => {
      for (const [el, n] of Object.entries(parcial)) local[el] = (local[el] ?? 0) + n * factor;
    };
    let elementos = 0;
    while (i < texto.length && texto[i] !== ')') {
      const c = texto[i];
      if (c === '(') {
        if (profundidad >= 3) {
          throw new ErrorQuimica('parentesis_profundos',
            `Paréntesis demasiado anidados en la posición ${desplazamiento + i + 1}: la profundidad máxima es 3.`);
        }
        const apertura = desplazamiento + i + 1;
        i++;
        const interior = grupo(profundidad + 1);
        if (texto[i] !== ')') {
          throw new ErrorQuimica('parentesis_sin_cerrar',
            `Paréntesis sin cerrar: el que abre en la posición ${apertura} necesita su «)».`);
        }
        i++;
        sumarLocal(interior, numero(desplazamiento + i + 1));
        elementos++;
      } else if (/[A-Z]/.test(c)) {
        const inicio = i;
        let simbolo = texto[i++];
        if (i < texto.length && /[a-z]/.test(texto[i])) simbolo += texto[i++];
        if (!ELEMENTOS.has(simbolo)) {
          throw new ErrorQuimica('simbolo_desconocido',
            `Símbolo desconocido «${simbolo}» en la posición ${desplazamiento + inicio + 1}: revisa la tabla periódica; no se adivina el elemento.`);
        }
        sumarLocal({ [simbolo]: 1 }, numero(desplazamiento + i + 1));
        elementos++;
      } else {
        throw new ErrorQuimica('simbolo_no_valido',
          `Símbolo no válido «${c}» en la posición ${desplazamiento + i + 1}: escribe fórmulas como CH4, O2 o Ca(OH)2.`);
      }
    }
    if (elementos === 0) {
      throw new ErrorQuimica('especie_vacia',
        `Especie o grupo vacío cerca de la posición ${desplazamiento + i + 1}: escribe una fórmula.`);
    }
    return local;
  };
  sumar(grupo(0), 1);
  if (i < texto.length) {
    throw new ErrorQuimica('parentesis_sobra',
      `Sobra un paréntesis de cierre en la posición ${desplazamiento + i + 1}.`);
  }
  return conteo;
}

function parsearLado(texto: string, desplazamiento: number, nombre: string): EspecieParseada[] {
  const partes: { texto: string; inicio: number }[] = [];
  let inicio = 0;
  for (let i = 0; i <= texto.length; i++) {
    if (i === texto.length || texto[i] === '+') {
      partes.push({ texto: texto.slice(inicio, i), inicio: desplazamiento + inicio });
      inicio = i + 1;
    }
  }
  if (partes.length > 8) {
    throw new ErrorQuimica('demasiadas_especies',
      `Demasiadas especies en ${nombre} (${partes.length}): el máximo es 8 por lado.`);
  }
  return partes.map(({ texto: parte, inicio: pos }) => {
    const limpia = parte.trim();
    const corrimiento = pos + (parte.length - parte.trimStart().length);
    if (limpia === '') {
      throw new ErrorQuimica('especie_vacia',
        `Especie vacía en ${nombre} cerca de la posición ${pos + 1}: revisa los signos «+».`);
    }
    const coincidencia = /^(\d+)\s*(.+)$/.exec(limpia);
    let coeficiente = 1;
    let formula = limpia.replace(/\s+/g, '');
    let posFormula = corrimiento;
    if (coincidencia) {
      coeficiente = Number(coincidencia[1]);
      if (coeficiente === 0) {
        throw new ErrorQuimica('coeficiente_cero',
          `Coeficiente cero en la posición ${corrimiento + 1}: un coeficiente debe ser un entero positivo.`);
      }
      formula = coincidencia[2].replace(/\s+/g, '');
      posFormula = corrimiento + limpia.length - coincidencia[2].length;
    }
    return { formula, coeficientePropuesto: coeficiente, atomos: parsearFormula(formula, posFormula) };
  });
}

// Fracciones exactas con enteros (los tamaños acotados no desbordan).
interface Fraccion { n: number; d: number }
const mcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : mcd(b, a % b));
function frac(n: number, d = 1): Fraccion {
  if (n === 0) return { n: 0, d: 1 };
  const g = mcd(n, d) || 1;
  const signo = d < 0 ? -1 : 1;
  return { n: (signo * n) / g, d: Math.abs(d) / g };
}
const fResta = (a: Fraccion, b: Fraccion) => frac(a.n * b.d - b.n * a.d, a.d * b.d);
const fMult = (a: Fraccion, b: Fraccion) => frac(a.n * b.n, a.d * b.d);
const fDiv = (a: Fraccion, b: Fraccion) => frac(a.n * b.d, a.d * b.n);

function coeficientesMinimos(
  reactivos: EspecieParseada[],
  productos: EspecieParseada[],
  elementos: string[],
): number[] {
  const especies = [...reactivos, ...productos];
  // Matriz elemento × especie: reactivos +, productos −. Se busca el núcleo.
  const matriz: Fraccion[][] = elementos.map((el) =>
    especies.map((e, j) => frac((j < reactivos.length ? 1 : -1) * (e.atomos[el] ?? 0))),
  );
  const filas = matriz.length;
  const columnas = especies.length;
  const pivoteDeFila: number[] = [];
  let fila = 0;
  for (let col = 0; col < columnas && fila < filas; col++) {
    let sel = -1;
    for (let f = fila; f < filas; f++) if (matriz[f][col].n !== 0) { sel = f; break; }
    if (sel === -1) continue;
    [matriz[fila], matriz[sel]] = [matriz[sel], matriz[fila]];
    const pivote = matriz[fila][col];
    for (let c = col; c < columnas; c++) matriz[fila][c] = fDiv(matriz[fila][c], pivote);
    for (let f = 0; f < filas; f++) {
      if (f !== fila && matriz[f][col].n !== 0) {
        const factor = matriz[f][col];
        for (let c = col; c < columnas; c++) {
          matriz[f][c] = fResta(matriz[f][c], fMult(factor, matriz[fila][c]));
        }
      }
    }
    pivoteDeFila[fila] = col;
    fila++;
  }
  const columnasPivote = new Set(pivoteDeFila);
  const libres = [...Array(columnas).keys()].filter((c) => !columnasPivote.has(c));
  if (libres.length === 0) {
    throw new ErrorQuimica('sin_solucion',
      'Sin solución positiva: ninguna combinación de coeficientes positivos conserva todos los átomos; revisa las fórmulas de ambos lados.');
  }
  if (libres.length > 1) {
    throw new ErrorQuimica('soluciones_multiples',
      'Soluciones múltiples: hay más de un grado de libertad (familia de soluciones), así que no existe un único juego de coeficientes mínimos; no se inventan coeficientes.');
  }
  const libre = libres[0];
  const vector: Fraccion[] = especies.map(() => frac(0));
  vector[libre] = frac(1);
  pivoteDeFila.forEach((col, f) => {
    vector[col] = frac(-matriz[f][libre].n, matriz[f][libre].d);
  });
  if (vector.some((v) => v.n === 0)) {
    throw new ErrorQuimica('sin_solucion',
      'Sin solución positiva: alguna especie quedaría con coeficiente cero; revisa si sobra o falta una especie.');
  }
  if (vector.every((v) => v.n < 0)) {
    for (let j = 0; j < vector.length; j++) vector[j] = frac(-vector[j].n, vector[j].d);
  }
  if (vector.some((v) => v.n < 0)) {
    throw new ErrorQuimica('sin_solucion',
      'Sin solución positiva: los coeficientes tendrían signos mezclados; revisa de qué lado está cada especie.');
  }
  // Escalar a enteros mínimos: mcm de denominadores y dividir entre el mcd.
  let mcm = 1;
  for (const v of vector) mcm = (mcm / mcd(mcm, v.d)) * v.d;
  let enteros = vector.map((v) => (v.n / v.d) * mcm);
  const divisor = enteros.reduce((a, b) => mcd(a, b));
  enteros = enteros.map((n) => n / divisor);
  return enteros;
}

export function balancear(entrada: string): ResultadoBalanceo {
  const texto = entrada.trim();
  if (texto === '') {
    throw new ErrorQuimica('ecuacion_vacia', 'La ecuación está vacía: escribe algo como CH4 + O2 -> CO2 + H2O.');
  }
  if (entrada.length > 200) {
    throw new ErrorQuimica('demasiado_larga', 'La ecuación es demasiado larga: máximo 200 caracteres.');
  }
  if (/\(\s*(s|l|g|ac)\s*\)/.test(texto)) {
    throw new ErrorQuimica('estados_no_aceptados',
      'Estados de agregación como (s), (l), (g) o (ac) no se aceptan en esta versión: quítalos y balancea solo las fórmulas.');
  }
  if (texto.includes('^') || /[A-Za-z0-9)]\s*[-]/.test(texto.replaceAll('->', ''))) {
    throw new ErrorQuimica('cargas_no_aceptadas',
      'Cargas iónicas no aceptadas: esta herramienta balancea átomos en especies neutras y no comprueba balance de carga.');
  }
  const flechas = [...texto.matchAll(/->|→|=/g)];
  if (flechas.length === 0) {
    throw new ErrorQuimica('flecha_ausente',
      'Falta la flecha: separa reactivos y productos con ->, por ejemplo CH4 + O2 -> CO2 + H2O.');
  }
  if (flechas.length > 1) {
    throw new ErrorQuimica('flecha_repetida',
      `Flecha repetida en la posición ${(flechas[1].index ?? 0) + 1}: usa una sola flecha ->.`);
  }
  const corte = flechas[0].index ?? 0;
  const reactivos = parsearLado(texto.slice(0, corte), 0, 'reactivos');
  const productos = parsearLado(
    texto.slice(corte + flechas[0][0].length),
    corte + flechas[0][0].length,
    'productos',
  );
  const enReactivos = new Set(reactivos.flatMap((e) => Object.keys(e.atomos)));
  const enProductos = new Set(productos.flatMap((e) => Object.keys(e.atomos)));
  for (const el of [...enReactivos, ...enProductos]) {
    if (!enReactivos.has(el) || !enProductos.has(el)) {
      throw new ErrorQuimica('elemento_un_lado',
        `El elemento ${el} aparece solo en ${enReactivos.has(el) ? 'reactivos' : 'productos'}: sin ese elemento en el otro lado no hay coeficientes que conserven los átomos.`);
    }
  }
  const elementos = [...enReactivos].sort();
  const minimos = coeficientesMinimos(reactivos, productos, elementos);
  const especies: Especie[] = [...reactivos, ...productos].map((e, j) => ({
    formula: e.formula,
    lado: j < reactivos.length ? 'reactivos' : 'productos',
    coeficientePropuesto: e.coeficientePropuesto,
    coeficienteMinimo: minimos[j],
    atomos: e.atomos,
  }));
  const suma = (lado: string, coef: (e: Especie) => number, el: string) =>
    especies.filter((e) => e.lado === lado)
      .reduce((total, e) => total + coef(e) * (e.atomos[el] ?? 0), 0);
  const conteos = elementos.map((el) => ({
    elemento: el,
    propuestaReactivos: suma('reactivos', (e) => e.coeficientePropuesto, el),
    propuestaProductos: suma('productos', (e) => e.coeficientePropuesto, el),
    finalReactivos: suma('reactivos', (e) => e.coeficienteMinimo, el),
    finalProductos: suma('productos', (e) => e.coeficienteMinimo, el),
  }));
  // Verificación final elemento por elemento antes de mostrar.
  if (conteos.some((c) => c.finalReactivos !== c.finalProductos)) {
    throw new ErrorQuimica('sin_solucion', 'No se pudo verificar la conservación de átomos.');
  }
  const propuestaBalanceada = conteos.every((c) => c.propuestaReactivos === c.propuestaProductos);
  const factores = especies.map((e) => e.coeficientePropuesto / e.coeficienteMinimo);
  const factorPropuesta =
    propuestaBalanceada && factores.every((f) => f === factores[0]) ? factores[0] : null;
  const propuestaEsMinima = factorPropuesta === 1;
  const ladoTexto = (lado: string) =>
    especies.filter((e) => e.lado === lado)
      .map((e) => (e.coeficienteMinimo === 1 ? e.formula : `${e.coeficienteMinimo} ${e.formula}`))
      .join(' + ');
  const ecuacionBalanceada = `${ladoTexto('reactivos')} -> ${ladoTexto('productos')}`;
  let interpretacion =
    'Se ajustaron coeficientes, no subíndices: cambiar un subíndice cambiaría la sustancia. Cada elemento tiene el mismo número de átomos en reactivos y productos.';
  if (propuestaBalanceada && factorPropuesta !== null && factorPropuesta > 1) {
    interpretacion += ` Tu propuesta ya balanceaba, pero era ${factorPropuesta} veces los coeficientes mínimos; se redujo dividiendo entre ${factorPropuesta}.`;
  } else if (propuestaEsMinima) {
    interpretacion += ' Tu propuesta ya estaba balanceada con los coeficientes mínimos.';
  }
  return {
    especies, ecuacionBalanceada, conteos,
    propuestaBalanceada, propuestaEsMinima, factorPropuesta, interpretacion,
  };
}
