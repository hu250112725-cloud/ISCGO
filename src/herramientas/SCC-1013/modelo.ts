// SCC-1013: región factible de programación lineal con dos variables.
// Parser propio de números (coma o punto decimal); nunca eval.
export type Sentido = 'maximizar' | 'minimizar';
export type Relacion = '<=' | '>=' | '=';

export interface Restriccion {
  a: number;
  b: number;
  relacion: Relacion;
  rhs: number;
}

export interface Vertice {
  x: number;
  y: number;
  z: number;
  optimo: boolean;
  activas: string[];
  holguras: { restriccion: string; holgura: number }[];
}

export interface Resultado {
  estado: 'optimo-unico' | 'optimos-multiples' | 'infactible' | 'no-acotado';
  vertices: Vertice[];
  optimo: Vertice | null;
  direccionMejora: { x: number; y: number } | null;
  mensaje: string;
  avisos: string[];
}

export const MAX_RESTRICCIONES = 8;
const EPS = 1e-9;

export function parseNumero(texto: string, etiqueta: string): number {
  const t = texto.trim().replace(',', '.');
  if (t === '' || !/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(t)) {
    throw new Error(
      `El coeficiente ${etiqueta} no es un número válido; se conserva el último resultado.`,
    );
  }
  const v = Number(t);
  if (!Number.isFinite(v)) {
    throw new Error(
      `El coeficiente ${etiqueta} no es un número válido; se conserva el último resultado.`,
    );
  }
  if (v < -1000 || v > 1000) {
    throw new Error('Los coeficientes deben estar entre −1000 y 1000.');
  }
  return v;
}

export function formatear(n: number): string {
  const r = Math.round(n * 1e6) / 1e6;
  return String(Object.is(r, -0) ? 0 : r);
}

function cumple(r: Restriccion, x: number, y: number): boolean {
  const lado = r.a * x + r.b * y;
  if (r.relacion === '<=') return lado <= r.rhs + EPS;
  if (r.relacion === '>=') return lado >= r.rhs - EPS;
  return Math.abs(lado - r.rhs) <= 1e-7;
}

function esFactible(restricciones: Restriccion[], x: number, y: number): boolean {
  return x >= -EPS && y >= -EPS && restricciones.every((r) => cumple(r, x, y));
}

interface Linea {
  a: number;
  b: number;
  rhs: number;
}

function interseccion(l1: Linea, l2: Linea): { x: number; y: number } | null {
  const det = l1.a * l2.b - l2.a * l1.b;
  if (Math.abs(det) < EPS) return null; // paralelas
  return {
    x: (l1.rhs * l2.b - l2.rhs * l1.b) / det,
    y: (l1.a * l2.rhs - l2.a * l1.rhs) / det,
  };
}

function verticesFactibles(restricciones: Restriccion[]): { x: number; y: number }[] {
  const lineas: Linea[] = [
    ...restricciones.map((r) => ({ a: r.a, b: r.b, rhs: r.rhs })),
    { a: 1, b: 0, rhs: 0 },
    { a: 0, b: 1, rhs: 0 },
  ];
  const puntos: { x: number; y: number }[] = [];
  for (let i = 0; i < lineas.length; i++) {
    for (let j = i + 1; j < lineas.length; j++) {
      const p = interseccion(lineas[i], lineas[j]);
      if (!p) continue;
      const x = Math.abs(p.x) < EPS ? 0 : p.x;
      const y = Math.abs(p.y) < EPS ? 0 : p.y;
      if (!esFactible(restricciones, x, y)) continue;
      if (puntos.some((q) => Math.abs(q.x - x) < 1e-7 && Math.abs(q.y - y) < 1e-7)) continue;
      puntos.push({ x, y });
    }
  }
  // Orden angular alrededor del centroide, empezando por el vértice
  // con menor x (y menor y en empate), para dibujar el polígono y
  // listar la tabla en orden de recorrido.
  if (puntos.length > 2) {
    const cx = puntos.reduce((s, p) => s + p.x, 0) / puntos.length;
    const cy = puntos.reduce((s, p) => s + p.y, 0) / puntos.length;
    puntos.sort((p, q) => Math.atan2(p.y - cy, p.x - cx) - Math.atan2(q.y - cy, q.x - cx));
    let inicio = 0;
    for (let i = 1; i < puntos.length; i++) {
      if (
        puntos[i].x < puntos[inicio].x - EPS ||
        (Math.abs(puntos[i].x - puntos[inicio].x) <= EPS && puntos[i].y < puntos[inicio].y)
      ) {
        inicio = i;
      }
    }
    return [...puntos.slice(inicio), ...puntos.slice(0, inicio)];
  }
  return puntos.sort((p, q) => p.x - q.x || p.y - q.y);
}

/** Dirección de recesión que mejora Z sin cota, o null si no existe. */
function direccionDeMejora(
  sentido: Sentido,
  c1: number,
  c2: number,
  restricciones: Restriccion[],
): { x: number; y: number } | null {
  const candidatas: { x: number; y: number }[] = [
    { x: 1, y: 0 },
    { x: 0, y: 1 },
  ];
  for (const r of restricciones) {
    candidatas.push({ x: -r.b, y: r.a }, { x: r.b, y: -r.a });
  }
  let mejor: { x: number; y: number } | null = null;
  let mejorMejora = 0;
  for (const d of candidatas) {
    if (d.x < -EPS || d.y < -EPS) continue;
    if (Math.abs(d.x) < EPS && Math.abs(d.y) < EPS) continue;
    const recesion = restricciones.every((r) => {
      const lado = r.a * d.x + r.b * d.y;
      if (r.relacion === '<=') return lado <= EPS;
      if (r.relacion === '>=') return lado >= -EPS;
      return Math.abs(lado) <= EPS;
    });
    if (!recesion) continue;
    const escala = Math.max(Math.abs(d.x), Math.abs(d.y));
    const normalizada = { x: d.x / escala, y: d.y / escala };
    const mejora = c1 * normalizada.x + c2 * normalizada.y;
    const ganancia = sentido === 'maximizar' ? mejora : -mejora;
    if (ganancia > EPS && ganancia > mejorMejora) {
      mejor = normalizada;
      mejorMejora = ganancia;
    }
  }
  return mejor;
}

/** Dirección de recesión con Z constante (óptimos a lo largo de un rayo). */
function direccionConstante(
  c1: number,
  c2: number,
  restricciones: Restriccion[],
): { x: number; y: number } | null {
  const candidatas: { x: number; y: number }[] = [
    { x: 1, y: 0 },
    { x: 0, y: 1 },
  ];
  for (const r of restricciones) {
    candidatas.push({ x: -r.b, y: r.a }, { x: r.b, y: -r.a });
  }
  for (const d of candidatas) {
    if (d.x < -EPS || d.y < -EPS) continue;
    if (Math.abs(d.x) < EPS && Math.abs(d.y) < EPS) continue;
    const recesion = restricciones.every((r) => {
      const lado = r.a * d.x + r.b * d.y;
      if (r.relacion === '<=') return lado <= EPS;
      if (r.relacion === '>=') return lado >= -EPS;
      return Math.abs(lado) <= EPS;
    });
    if (recesion && Math.abs(c1 * d.x + c2 * d.y) <= EPS) {
      const escala = Math.max(Math.abs(d.x), Math.abs(d.y));
      return { x: d.x / escala, y: d.y / escala };
    }
  }
  return null;
}

export function resolver(
  sentido: Sentido,
  c1: number,
  c2: number,
  restricciones: Restriccion[],
): Resultado {
  if (restricciones.length > MAX_RESTRICCIONES) {
    throw new Error(
      `Máximo ${MAX_RESTRICCIONES} restricciones en esta herramienta; elimina alguna antes de añadir otra.`,
    );
  }
  const avisos: string[] = [];
  const utiles: { r: Restriccion; indice: number }[] = [];
  restricciones.forEach((r, i) => {
    if (r.a === 0 && r.b === 0) {
      if (!cumple(r, 0, 0)) {
        throw new Error(
          `Esa restricción es imposible (0 ${r.relacion === '<=' ? '≤' : r.relacion === '>=' ? '≥' : '='} ${formatear(r.rhs)}): el problema es infactible.`,
        );
      }
      avisos.push(
        `Restricción redundante: la restricción ${i + 1} (0x + 0y) no limita la región.`,
      );
      return;
    }
    utiles.push({ r, indice: i });
  });

  const soloUtiles = utiles.map((u) => u.r);
  const puntos = verticesFactibles(soloUtiles);
  if (puntos.length === 0) {
    // Señalar el par contradictorio si un par ya es infactible con x, y ≥ 0.
    let par = '';
    for (let i = 0; i < utiles.length && !par; i++) {
      for (let j = i + 1; j < utiles.length; j++) {
        if (verticesFactibles([utiles[i].r, utiles[j].r]).length === 0) {
          par = ` Las restricciones ${utiles[i].indice + 1} y ${utiles[j].indice + 1} ya se contradicen entre sí (con x ≥ 0, y ≥ 0).`;
          break;
        }
      }
    }
    if (!par) {
      for (let i = 0; i < utiles.length; i++) {
        if (verticesFactibles([utiles[i].r]).length === 0) {
          par = ` La restricción ${utiles[i].indice + 1} ya contradice x ≥ 0, y ≥ 0.`;
          break;
        }
      }
    }
    return {
      estado: 'infactible',
      vertices: [],
      optimo: null,
      direccionMejora: null,
      mensaje: `Infactible: ninguna combinación (x, y) cumple todas las restricciones a la vez.${par}`,
      avisos,
    };
  }

  const vertices: Vertice[] = puntos.map((p) => {
    const activas: string[] = [];
    const holguras = utiles.map(({ r, indice: i }) => {
      const lado = r.a * p.x + r.b * p.y;
      const holgura = r.relacion === '>=' ? lado - r.rhs : r.rhs - lado;
      if (Math.abs(lado - r.rhs) <= 1e-7) activas.push(`restricción ${i + 1}`);
      return { restriccion: `Restricción ${i + 1}`, holgura: Math.abs(holgura) < EPS ? 0 : holgura };
    });
    if (Math.abs(p.x) <= EPS) activas.push('x = 0');
    if (Math.abs(p.y) <= EPS) activas.push('y = 0');
    return { x: p.x, y: p.y, z: c1 * p.x + c2 * p.y, optimo: false, activas, holguras };
  });

  const mejora = direccionDeMejora(sentido, c1, c2, soloUtiles);
  if (mejora) {
    return {
      estado: 'no-acotado',
      vertices,
      optimo: null,
      direccionMejora: mejora,
      mensaje:
        `No acotado: desde cualquier punto factible puedes avanzar en la dirección ` +
        `(${formatear(mejora.x)}, ${formatear(mejora.y)}) sin salir de la región y Z ` +
        `${sentido === 'maximizar' ? 'crece' : 'decrece'} sin cota; no hay óptimo finito.`,
      avisos,
    };
  }

  const mejorZ =
    sentido === 'maximizar'
      ? Math.max(...vertices.map((v) => v.z))
      : Math.min(...vertices.map((v) => v.z));
  const optimos = vertices.filter((v) => Math.abs(v.z - mejorZ) <= 1e-7);
  optimos.forEach((v) => {
    v.optimo = true;
  });
  const rayo = direccionConstante(c1, c2, soloUtiles);

  if (optimos.length >= 2) {
    const [p, q] = optimos;
    return {
      estado: 'optimos-multiples',
      vertices,
      optimo: optimos[0],
      direccionMejora: null,
      mensaje:
        `Óptimos múltiples: Z = ${formatear(mejorZ)} en toda la arista entre ` +
        `(${formatear(p.x)}, ${formatear(p.y)}) y (${formatear(q.x)}, ${formatear(q.y)}); ` +
        `cualquier punto de ese segmento también es óptimo.`,
      avisos,
    };
  }
  if (rayo) {
    const p = optimos[0];
    return {
      estado: 'optimos-multiples',
      vertices,
      optimo: p,
      direccionMejora: null,
      mensaje:
        `Óptimos múltiples: Z = ${formatear(mejorZ)} en (${formatear(p.x)}, ${formatear(p.y)}) ` +
        `y en todo el rayo que sale de ahí en la dirección (${formatear(rayo.x)}, ${formatear(rayo.y)}), ` +
        `porque Z no cambia a lo largo de ese rayo.`,
      avisos,
    };
  }
  const p = optimos[0];
  return {
    estado: 'optimo-unico',
    vertices,
    optimo: p,
    direccionMejora: null,
    mensaje:
      `Óptimo único en (${formatear(p.x)}, ${formatear(p.y)}) con Z = ${formatear(mejorZ)}. ` +
      `Restricciones activas ahí: ${p.activas.length > 0 ? p.activas.join(', ') : 'ninguna'} (holgura 0).`,
    avisos,
  };
}
