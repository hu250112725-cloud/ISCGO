import { useState } from 'react';
import { MAX_RESTRICCIONES, formatear, parseNumero, resolver } from './modelo';
import type { Relacion, Resultado, Sentido } from './modelo';

interface RestriccionTexto {
  a: string;
  b: string;
  relacion: Relacion;
  rhs: string;
}

interface Entrada {
  sentido: Sentido;
  c1: string;
  c2: string;
  unidades: string;
  restricciones: RestriccionTexto[];
}

const INICIAL: Entrada = {
  sentido: 'maximizar',
  c1: '3',
  c2: '2',
  unidades: '',
  restricciones: [
    { a: '1', b: '1', relacion: '<=', rhs: '4' },
    { a: '2', b: '1', relacion: '<=', rhs: '5' },
  ],
};

interface RestriccionNumerica {
  a: number;
  b: number;
  relacion: Relacion;
  rhs: number;
}

function calcular(e: Entrada): { resultado: Resultado; restricciones: RestriccionNumerica[] } {
  const restricciones = e.restricciones.map((r, i) => ({
    a: parseNumero(r.a, `a de la restricción ${i + 1}`),
    b: parseNumero(r.b, `b de la restricción ${i + 1}`),
    relacion: r.relacion,
    rhs: parseNumero(r.rhs, `lado derecho de la restricción ${i + 1}`),
  }));
  return {
    resultado: resolver(e.sentido, parseNumero(e.c1, 'c₁'), parseNumero(e.c2, 'c₂'), restricciones),
    restricciones,
  };
}

const SIMBOLO: Record<Relacion, string> = { '<=': '≤', '>=': '≥', '=': '=' };

export default function RegionFactible() {
  const [entrada, setEntrada] = useState<Entrada>(INICIAL);
  const [datos, setDatos] = useState(() => calcular(INICIAL));
  const resultado = datos.resultado;
  const [error, setError] = useState('');

  function aplicar(nueva: Entrada) {
    setEntrada(nueva);
    try {
      setDatos(calcular(nueva));
      setError('');
    } catch (e) {
      // Se conserva el último resultado válido en pantalla.
      setError(e instanceof Error ? e.message : 'Entrada no válida.');
    }
  }

  function editarRestriccion(i: number, campo: keyof RestriccionTexto, valor: string) {
    aplicar({
      ...entrada,
      restricciones: entrada.restricciones.map((r, j) =>
        j === i ? { ...r, [campo]: valor } : r,
      ),
    });
  }

  function anadir() {
    if (entrada.restricciones.length >= MAX_RESTRICCIONES) {
      setError(
        `Máximo ${MAX_RESTRICCIONES} restricciones en esta herramienta; elimina alguna antes de añadir otra.`,
      );
      return;
    }
    aplicar({
      ...entrada,
      restricciones: [...entrada.restricciones, { a: '1', b: '1', relacion: '<=', rhs: '10' }],
    });
  }

  function reiniciar() {
    setEntrada(INICIAL);
    setDatos(calcular(INICIAL));
    setError('');
  }

  const vertices = resultado.vertices;
  const maxX = Math.max(1, ...vertices.map((v) => v.x)) * 1.25;
  const maxY = Math.max(1, ...vertices.map((v) => v.y)) * 1.25;
  const px = (x: number) => 30 + (x / maxX) * 300;
  const py = (y: number) => 300 - (y / maxY) * 270;
  const unidades = entrada.unidades.trim();

  return (
    <>
      <h1>Graficador de región factible y vértices</h1>
      <p>
        Programación lineal de dos variables por el método gráfico: edita la función objetivo y
        hasta {MAX_RESTRICCIONES} restricciones. La no negatividad x ≥ 0, y ≥ 0 siempre está
        activa y no se edita en esta versión. Datos ficticios; no escribas datos personales en
        las unidades.
      </p>
      <div className="fila">
        <label>
          Sentido
          <select
            value={entrada.sentido}
            onChange={(e) => aplicar({ ...entrada, sentido: e.target.value as Sentido })}
          >
            <option value="maximizar">Maximizar</option>
            <option value="minimizar">Minimizar</option>
          </select>
        </label>
        <label>
          c₁ (coeficiente de x en Z)
          <input
            inputMode="decimal"
            value={entrada.c1}
            onChange={(e) => aplicar({ ...entrada, c1: e.target.value })}
          />
        </label>
        <label>
          c₂ (coeficiente de y en Z)
          <input
            inputMode="decimal"
            value={entrada.c2}
            onChange={(e) => aplicar({ ...entrada, c2: e.target.value })}
          />
        </label>
        <label>
          Unidades de Z (opcional, texto corto)
          <input
            maxLength={30}
            value={entrada.unidades}
            onChange={(e) => setEntrada({ ...entrada, unidades: e.target.value })}
            placeholder="p. ej. pesos de ganancia"
          />
        </label>
      </div>

      {entrada.restricciones.map((r, i) => (
        <fieldset key={i}>
          <legend>Restricción {i + 1}: a·x + b·y {SIMBOLO[r.relacion]} lado derecho</legend>
          <div className="fila">
            <label>
              a (coeficiente de x)
              <input
                inputMode="decimal"
                value={r.a}
                onChange={(e) => editarRestriccion(i, 'a', e.target.value)}
              />
            </label>
            <label>
              b (coeficiente de y)
              <input
                inputMode="decimal"
                value={r.b}
                onChange={(e) => editarRestriccion(i, 'b', e.target.value)}
              />
            </label>
            <label>
              Relación
              <select
                value={r.relacion}
                onChange={(e) => editarRestriccion(i, 'relacion', e.target.value)}
              >
                <option value="<=">≤ (menor o igual)</option>
                <option value=">=">≥ (mayor o igual)</option>
                <option value="=">= (igual)</option>
              </select>
            </label>
            <label>
              Lado derecho
              <input
                inputMode="decimal"
                value={r.rhs}
                onChange={(e) => editarRestriccion(i, 'rhs', e.target.value)}
              />
            </label>
            <button
              onClick={() =>
                aplicar({
                  ...entrada,
                  restricciones: entrada.restricciones.filter((_, j) => j !== i),
                })
              }
            >
              Eliminar restricción {i + 1}
            </button>
          </div>
        </fieldset>
      ))}
      <div className="fila" role="group" aria-label="Controles de restricciones">
        <button onClick={anadir}>Añadir restricción</button>
        <button onClick={reiniciar}>Reiniciar</button>
      </div>
      <p>
        <small>
          {entrada.restricciones.length} de {MAX_RESTRICCIONES} restricciones. Coeficientes
          entre −1000 y 1000; se acepta coma o punto decimal.
        </small>
      </p>

      {error && (
        <p role="alert">
          {error} Se muestra el último resultado válido (anterior), que no refleja la edición
          actual.
        </p>
      )}

      <section aria-live="polite">
        <h2>Resultado{error ? ' (anterior, válido)' : ''}</h2>
        <p>
          {resultado.mensaje}
          {unidades && resultado.optimo ? ` Z se mide en ${unidades}.` : ''}
        </p>
        {resultado.avisos.map((aviso) => (
          <p key={aviso}>{aviso}</p>
        ))}
        {resultado.optimo && (
          <ul>
            {resultado.optimo.holguras.map((h) => (
              <li key={h.restriccion}>
                {h.restriccion}: holgura {formatear(h.holgura)}
                {h.holgura === 0 ? ' (activa en el óptimo)' : ''}.
              </li>
            ))}
          </ul>
        )}
      </section>

      {vertices.length > 0 && (
        <>
          <svg
            viewBox="0 0 360 330"
            width="360"
            height="330"
            role="img"
            aria-label={`Gráfico de la región factible con ${vertices.length} vértices. La tabla siguiente trae los mismos datos en texto.`}
            style={{ maxWidth: '100%', height: 'auto', background: 'white' }}
          >
            <defs>
              <pattern id="scc1013-trama" width="8" height="8" patternUnits="userSpaceOnUse">
                <path d="M0 8 L8 0" stroke="#005951" strokeWidth="1" />
              </pattern>
            </defs>
            <line x1={px(0)} y1={py(0)} x2={px(maxX)} y2={py(0)} stroke="#192b35" />
            <line x1={px(0)} y1={py(0)} x2={px(0)} y2={py(maxY)} stroke="#192b35" />
            <text x={px(maxX) - 14} y={py(0) + 18}>
              x
            </text>
            <text x={px(0) - 16} y={py(maxY) + 12}>
              y
            </text>
            {datos.restricciones.map((r, i) => {
              if (r.a === 0 && r.b === 0) return null;
              const candidatos: { x: number; y: number }[] = [];
              if (r.b !== 0) {
                candidatos.push({ x: 0, y: r.rhs / r.b }, { x: maxX, y: (r.rhs - r.a * maxX) / r.b });
              }
              if (r.a !== 0) {
                candidatos.push({ x: r.rhs / r.a, y: 0 }, { x: (r.rhs - r.b * maxY) / r.a, y: maxY });
              }
              const dentro = candidatos.filter(
                (punto, j) =>
                  punto.x >= -1e-9 &&
                  punto.x <= maxX + 1e-9 &&
                  punto.y >= -1e-9 &&
                  punto.y <= maxY + 1e-9 &&
                  candidatos.findIndex(
                    (q) => Math.abs(q.x - punto.x) < 1e-7 && Math.abs(q.y - punto.y) < 1e-7,
                  ) === j,
              );
              if (dentro.length < 2) return null;
              const [p1, p2] = dentro;
              return (
                <g key={i}>
                  <line
                    x1={px(p1.x)}
                    y1={py(p1.y)}
                    x2={px(p2.x)}
                    y2={py(p2.y)}
                    stroke="#36525f"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                  <text x={px((p1.x + p2.x) / 2) + 4} y={py((p1.y + p2.y) / 2) - 4} fontSize="11">
                    R{i + 1} {SIMBOLO[r.relacion]}
                  </text>
                </g>
              );
            })}
            {vertices.length >= 3 && (
              <polygon
                points={vertices.map((v) => `${px(v.x)},${py(v.y)}`).join(' ')}
                fill="url(#scc1013-trama)"
                fillOpacity="0.35"
                stroke="#005951"
                strokeWidth="2"
              />
            )}
            {vertices.length === 2 && (
              <line
                x1={px(vertices[0].x)}
                y1={py(vertices[0].y)}
                x2={px(vertices[1].x)}
                y2={py(vertices[1].y)}
                stroke="#005951"
                strokeWidth="3"
              />
            )}
            {resultado.direccionMejora && (
              <line
                x1={px(vertices[0].x)}
                y1={py(vertices[0].y)}
                x2={px(vertices[0].x + resultado.direccionMejora.x * maxX * 0.6)}
                y2={py(vertices[0].y + resultado.direccionMejora.y * maxY * 0.6)}
                stroke="#be5600"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
            )}
            {vertices.map((v) => (
              <g key={`${v.x}-${v.y}`}>
                <circle
                  cx={px(v.x)}
                  cy={py(v.y)}
                  r={v.optimo ? 6 : 4}
                  fill={v.optimo ? '#be5600' : '#005951'}
                />
                <text x={px(v.x) + 8} y={py(v.y) - 6} fontSize="12">
                  ({formatear(v.x)}, {formatear(v.y)}) Z={formatear(v.z)}
                  {v.optimo ? ' óptimo' : ''}
                </text>
              </g>
            ))}
          </svg>
          <div className="tabla">
            <table>
              <caption>Vértices factibles y valor de Z en cada uno</caption>
              <thead>
                <tr>
                  <th scope="col">Vértice (x, y)</th>
                  <th scope="col">x</th>
                  <th scope="col">y</th>
                  <th scope="col">Z</th>
                  <th scope="col">Estado</th>
                </tr>
              </thead>
              <tbody>
                {vertices.map((v) => (
                  <tr key={`${v.x}-${v.y}`}>
                    <th scope="row">
                      ({formatear(v.x)}, {formatear(v.y)})
                    </th>
                    <td>{formatear(v.x)}</td>
                    <td>{formatear(v.y)}</td>
                    <td>{formatear(v.z)}</td>
                    <td>{v.optimo ? 'óptimo' : 'no óptimo'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
