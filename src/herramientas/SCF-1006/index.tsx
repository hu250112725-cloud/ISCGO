import { useEffect, useState } from 'react';
import { ErrorCampo, formatear, simular } from './modelo';
import type { Parametros, Resultado } from './modelo';

const INICIAL: Record<keyof Parametros, string> = { x0: '0', v0: '2', a: '1.5', tMax: '4' };

const CAMPOS: { campo: keyof Parametros; etiqueta: string }[] = [
  { campo: 'x0', etiqueta: 'x₀, posición inicial (m, entre −1000 y 1000)' },
  { campo: 'v0', etiqueta: 'v₀, velocidad inicial (m/s, entre −100 y 100)' },
  { campo: 'a', etiqueta: 'a, aceleración (m/s², entre −50 y 50)' },
  { campo: 'tMax', etiqueta: 't máximo (s, entre 0 y 60)' },
];

function Grafica({
  titulo,
  puntos,
  indice,
  unidadY,
}: {
  titulo: string;
  puntos: { t: number; valor: number }[];
  indice: number;
  unidadY: string;
}) {
  const tMax = Math.max(1, ...puntos.map((p) => p.t));
  const valores = puntos.map((p) => p.valor);
  const min = Math.min(0, ...valores);
  const max = Math.max(0, ...valores);
  const rango = max - min || 1;
  const px = (t: number) => 35 + (t / tMax) * 295;
  const py = (v: number) => 150 - ((v - min) / rango) * 130;
  const actual = puntos[indice];
  return (
    <svg
      viewBox="0 0 350 175"
      width="350"
      height="175"
      role="img"
      aria-label={`${titulo}. Instante actual t = ${formatear(actual.t)} s con valor ${formatear(actual.valor)} ${unidadY}. La tabla trae los mismos datos.`}
      style={{ maxWidth: '100%', height: 'auto', background: 'white' }}
    >
      <text x="35" y="16">
        {titulo}
      </text>
      <line x1={px(0)} y1={py(0)} x2={px(tMax)} y2={py(0)} stroke="#192b35" />
      <line x1={px(0)} y1={py(min)} x2={px(0)} y2={py(max)} stroke="#192b35" />
      <polyline
        points={puntos.map((p) => `${px(p.t)},${py(p.valor)}`).join(' ')}
        fill="none"
        stroke="#005951"
        strokeWidth="2.5"
      />
      <circle cx={px(actual.t)} cy={py(actual.valor)} r="6" fill="#be5600" />
      <text x={Math.min(px(actual.t) + 9, 250)} y={Math.max(py(actual.valor) - 8, 28)} fontSize="12">
        t = {formatear(actual.t)} s, {formatear(actual.valor)} {unidadY}
      </text>
      <text x={px(tMax) - 30} y={py(0) + 18}>
        t (s)
      </text>
    </svg>
  );
}

export default function SimuladorMovimiento() {
  const [textos, setTextos] = useState(INICIAL);
  const [resultado, setResultado] = useState<Resultado>(() => simular(INICIAL));
  const [error, setError] = useState('');
  const [campoError, setCampoError] = useState('');
  const [indice, setIndice] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [movimientoReducido] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const fila = resultado.filas[Math.min(indice, resultado.filas.length - 1)];

  useEffect(() => {
    if (!reproduciendo) return;
    const id = window.setInterval(() => {
      setIndice((i) => {
        if (i >= resultado.filas.length - 1) {
          setReproduciendo(false);
          return i;
        }
        return i + 1;
      });
    }, 900);
    return () => window.clearInterval(id);
  }, [reproduciendo, resultado]);

  function editar(campo: keyof Parametros, valor: string) {
    const nuevos = { ...textos, [campo]: valor };
    setTextos(nuevos);
    try {
      setResultado(simular(nuevos));
      setError('');
      setCampoError('');
      setIndice(0);
      setReproduciendo(false);
    } catch (e) {
      // Se conserva la última tabla/gráfica válida.
      setError(e instanceof Error ? e.message : 'Entrada no válida.');
      setCampoError(e instanceof ErrorCampo ? e.campo : '');
    }
  }

  function reiniciar() {
    setTextos(INICIAL);
    setResultado(simular(INICIAL));
    setError('');
    setCampoError('');
    setIndice(0);
    setReproduciendo(false);
  }

  return (
    <>
      <h1>Simulador de movimiento: posición y velocidad</h1>
      <p>
        Movimiento rectilíneo con aceleración constante: la pendiente de la gráfica x-t es la
        velocidad instantánea y el área bajo v-t es el desplazamiento. Edita los parámetros con
        sus unidades SI; sin datos personales.
      </p>
      <div className="fila">
        {CAMPOS.map(({ campo, etiqueta }) => (
          <label key={campo}>
            {etiqueta}
            <input
              inputMode="decimal"
              value={textos[campo]}
              aria-describedby={campoError === campo ? 'scf1006-error' : undefined}
              aria-invalid={campoError === campo || undefined}
              onChange={(e) => editar(campo, e.target.value)}
            />
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" id="scf1006-error">
          {error} Se conserva la última salida válida (anterior), que no refleja la edición
          actual.
        </p>
      )}
      <div className="fila" role="group" aria-label="Controles de avance">
        <button
          onClick={() => setIndice(Math.max(0, indice - 1))}
          disabled={indice === 0}
          style={{ minHeight: '2.75rem' }}
        >
          Instante anterior
        </button>
        <button
          onClick={() => setIndice(Math.min(resultado.filas.length - 1, indice + 1))}
          disabled={indice >= resultado.filas.length - 1}
          style={{ minHeight: '2.75rem' }}
        >
          Instante siguiente
        </button>
        <button
          onClick={() => {
            if (indice >= resultado.filas.length - 1) setIndice(0);
            setReproduciendo(!reproduciendo);
          }}
          disabled={movimientoReducido || resultado.filas.length < 2}
          style={{ minHeight: '2.75rem' }}
        >
          {reproduciendo ? 'Pausar' : 'Reproducir'}
        </button>
        <button onClick={reiniciar} style={{ minHeight: '2.75rem' }}>
          Reiniciar
        </button>
      </div>
      {movimientoReducido && (
        <p>
          <small>
            Tu sistema pide movimiento reducido: «Reproducir» está desactivado; avanza instante a
            instante con los botones.
          </small>
        </p>
      )}
      <p aria-live="polite">
        Instante actual: t = {formatear(fila.t)} s, x = {formatear(fila.x)} m, v ={' '}
        {formatear(fila.v)} m/s. {fila.v > 0 ? 'Avanza.' : fila.v < 0 ? 'Retrocede.' : 'Detenido.'}
        {error ? ' (Salida anterior válida.)' : ''}
      </p>
      <Grafica
        titulo="Posición x-t"
        puntos={resultado.filas.map((f) => ({ t: f.t, valor: f.x }))}
        indice={Math.min(indice, resultado.filas.length - 1)}
        unidadY="m"
      />
      <Grafica
        titulo="Velocidad v-t"
        puntos={resultado.filas.map((f) => ({ t: f.t, valor: f.v }))}
        indice={Math.min(indice, resultado.filas.length - 1)}
        unidadY="m/s"
      />
      <div className="tabla">
        <table>
          <caption>Valores de posición y velocidad en cada instante</caption>
          <thead>
            <tr>
              <th scope="col">t (s)</th>
              <th scope="col">x (m)</th>
              <th scope="col">v (m/s)</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {resultado.filas.map((f, i) => (
              <tr key={f.t} aria-current={i === indice ? 'step' : undefined}>
                <th scope="row">{formatear(f.t)}</th>
                <td>{formatear(f.x)}</td>
                <td>{formatear(f.v)}</td>
                <td>
                  {i === indice ? '▶ instante actual; ' : ''}
                  {f.v > 0 ? 'avanza' : f.v < 0 ? 'retrocede' : 'detenido'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section aria-live="polite">
        <h2>Interpretación</h2>
        {resultado.interpretacion.map((frase) => (
          <p key={frase}>{frase}</p>
        ))}
      </section>
    </>
  );
}
