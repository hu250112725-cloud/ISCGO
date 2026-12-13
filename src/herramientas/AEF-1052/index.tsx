import { useState } from 'react';
import { analizar, clasesSugeridasSturges, DATOS_EJEMPLO } from './modelo';
import type { Analisis } from './modelo';

const boton44 = { minHeight: '2.75rem' } as const;
const fmt = (n: number) => n.toFixed(2);
const fmtClase = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

export default function HistogramasVarianza() {
  const [datos, setDatos] = useState(DATOS_EJEMPLO);
  const [clases, setClases] = useState('6');
  const [ancho, setAncho] = useState('10');
  const [origen, setOrigen] = useState('110');
  const [unidad, setUnidad] = useState('ms');
  const [poblacionOMuestra, setPoblacionOMuestra] = useState<'poblacion' | 'muestra'>('muestra');
  const [error, setError] = useState('');
  const [resultado, setResultado] = useState<Analisis>(() =>
    analizar(DATOS_EJEMPLO, { tipo: 'ancho', ancho: '10', origen: '110' }),
  );

  function recalcular(
    nuevosDatos: string,
    criterio: { tipo: 'clases'; clases: string; origen: string } | { tipo: 'ancho'; ancho: string; origen: string },
  ) {
    try {
      const r = analizar(nuevosDatos, criterio);
      setResultado(r);
      setError('');
      // Al cambiar uno se recalcula el otro y se declara el criterio usado.
      setClases(String(r.histograma.clases.length));
      setAncho(String(Number(r.histograma.ancho.toFixed(4))));
    } catch (e) {
      // Se conserva la última salida válida.
      setError(e instanceof Error ? e.message : 'Datos no válidos.');
    }
  }

  function reiniciar() {
    setDatos(DATOS_EJEMPLO);
    setOrigen('110');
    setUnidad('ms');
    recalcular(DATOS_EJEMPLO, { tipo: 'ancho', ancho: '10', origen: '110' });
  }

  const m = resultado.medidas;
  const maxFrecuencia = Math.max(1, ...resultado.histograma.clases.map((c) => c.frecuencia));

  return (
    <>
      <h1>Constructor de histogramas y comparación de varianza poblacional y muestral</h1>
      <p>
        Con los mismos datos, cambia el número de clases o el ancho y compara σ² (divide
        entre n) con s² (divide entre n−1). Ejemplo precargado: tiempos de respuesta de un
        servidor en ms, datos ficticios de práctica, 6 clases de ancho 10 desde 110.
        Redondeo declarado: dos decimales en pantalla.
      </p>
      <label>
        Datos (separados por comas, espacios o saltos de línea; decimales con punto)
        <textarea
          value={datos}
          aria-describedby={error ? 'aef1052-error' : undefined}
          onChange={(e) => {
            setDatos(e.target.value);
            recalcular(e.target.value, { tipo: 'ancho', ancho, origen });
          }}
        />
      </label>
      <div className="fila">
        <label>
          Número de clases (entero 1–20; Sturges sugiere {clasesSugeridasSturges(m.n)} para n = {m.n})
          <input
            inputMode="numeric" value={clases}
            onChange={(e) => {
              setClases(e.target.value);
              recalcular(datos, { tipo: 'clases', clases: e.target.value, origen });
            }}
          />
        </label>
        <label>
          Ancho de clase (número positivo)
          <input
            inputMode="decimal" value={ancho}
            onChange={(e) => {
              setAncho(e.target.value);
              recalcular(datos, { tipo: 'ancho', ancho: e.target.value, origen });
            }}
          />
        </label>
        <label>
          Origen de la primera clase
          <input
            inputMode="decimal" value={origen}
            onChange={(e) => {
              setOrigen(e.target.value);
              recalcular(datos, { tipo: 'ancho', ancho, origen: e.target.value });
            }}
          />
        </label>
        <label>
          Unidad del eje
          <input value={unidad} maxLength={12} onChange={(e) => setUnidad(e.target.value)} />
        </label>
        <button type="button" style={boton44} onClick={reiniciar}>Reiniciar</button>
      </div>
      <fieldset>
        <legend>Estos datos son:</legend>
        <label className="opcion">
          <input
            type="radio" name="aef1052-tipo" checked={poblacionOMuestra === 'poblacion'}
            onChange={() => setPoblacionOMuestra('poblacion')}
          />{' '}
          toda la población (responde σ²)
        </label>
        <label className="opcion">
          <input
            type="radio" name="aef1052-tipo" checked={poblacionOMuestra === 'muestra'}
            onChange={() => setPoblacionOMuestra('muestra')}
          />{' '}
          una muestra (responde s²)
        </label>
      </fieldset>
      {error && (
        <p role="alert" id="aef1052-error">
          ⚠ {error} Se conserva la última salida válida.
        </p>
      )}
      <section aria-live="polite">
        <h2>Medidas (n = {m.n})</h2>
        <div className="tabla">
          <table>
            <caption>Medidas de tendencia central y dispersión</caption>
            <tbody>
              <tr><th scope="row">Media</th><td>{fmt(m.media)} {unidad}</td></tr>
              <tr><th scope="row">Mediana</th><td>{fmt(m.mediana)} {unidad}</td></tr>
              <tr>
                <th scope="row">Moda</th>
                <td>{m.modas.length === 0 ? 'sin moda (todos los valores son distintos)' : m.modas.join(', ')}</td>
              </tr>
              <tr><th scope="row">Rango</th><td>{fmt(m.rango)} {unidad}</td></tr>
              <tr>
                <th scope="row">
                  Varianza poblacional σ² = Σ(x−media)²/n (denominador n = {m.n})
                  {poblacionOMuestra === 'poblacion' ? ' ▶ responde a tu pregunta' : ''}
                </th>
                <td>σ² = {fmt(m.varianzaPoblacional)} {unidad}²; σ = {fmt(m.desviacionPoblacional)} {unidad}</td>
              </tr>
              <tr>
                <th scope="row">
                  Varianza muestral s² = Σ(x−media)²/(n−1) (denominador n−1 = {m.n - 1})
                  {poblacionOMuestra === 'muestra' ? ' ▶ responde a tu pregunta' : ''}
                </th>
                <td>
                  {m.varianzaMuestral === null
                    ? 's² no definida (n−1 = 0)'
                    : `s² = ${fmt(m.varianzaMuestral)} ${unidad}²; s = ${fmt(m.desviacionMuestral ?? 0)} ${unidad}`}
                </td>
              </tr>
              {m.razon !== null && (
                <tr>
                  <th scope="row">Razón s²/σ² = n/(n−1)</th>
                  <td>{m.n}/{m.n - 1} ≈ {m.razon.toFixed(3)}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p>{resultado.interpretacion}</p>
      </section>
      <h2>Histograma (eje en {unidad || 'unidades'}; cada barra declara su frecuencia)</h2>
      <div aria-hidden="true">
        {resultado.histograma.clases.map((c, i) => (
          <div key={i} className="fila">
            <span style={{ minWidth: '9rem' }}>
              [{fmtClase(c.desde)}, {fmtClase(c.hasta)}{c.ultima ? ']' : ')'}
            </span>
            <span
              style={{
                display: 'inline-block', height: '1.2rem', background: 'var(--marca)',
                width: `${Math.max(2, (c.frecuencia / maxFrecuencia) * 55)}%`,
              }}
            />
            <span>frecuencia {c.frecuencia}</span>
          </div>
        ))}
      </div>
      <div className="tabla" tabIndex={0} aria-label="Tabla de frecuencias con desplazamiento horizontal">
        <table>
          <caption>
            Tabla de frecuencias: intervalos [a, b), última clase cerrada a la derecha
          </caption>
          <thead>
            <tr>
              <th scope="col">Clase ({unidad})</th>
              <th scope="col">Punto medio</th>
              <th scope="col">Frecuencia</th>
              <th scope="col">Frecuencia relativa</th>
              <th scope="col">Frecuencia acumulada</th>
            </tr>
          </thead>
          <tbody>
            {resultado.histograma.clases.map((c, i) => (
              <tr key={i}>
                <th scope="row">
                  [{fmtClase(c.desde)}, {fmtClase(c.hasta)}{c.ultima ? ']' : ')'}
                </th>
                <td>{fmt(c.puntoMedio)}</td>
                <td>{c.frecuencia}</td>
                <td>{c.relativa.toFixed(3)}</td>
                <td>{c.acumulada}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
