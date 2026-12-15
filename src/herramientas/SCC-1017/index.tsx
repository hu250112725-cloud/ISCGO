import { useState } from 'react';
import { FUNCIONES, biseccion, formatear } from './modelo';
import type { Resultado } from './modelo';

interface Entrada {
  funcionId: string;
  a: string;
  b: string;
  tol: string;
}

const INICIAL: Entrada = { funcionId: 'cubica', a: '1', b: '2', tol: '0.01' };

export default function RecorridoBiseccion() {
  const [entrada, setEntrada] = useState<Entrada>(INICIAL);
  const [resultado, setResultado] = useState<Resultado>(() =>
    biseccion(INICIAL.funcionId, INICIAL.a, INICIAL.b, INICIAL.tol),
  );
  const [visibles, setVisibles] = useState(0);
  const [error, setError] = useState('');

  function aplicar(nueva: Entrada) {
    setEntrada(nueva);
    try {
      setResultado(biseccion(nueva.funcionId, nueva.a, nueva.b, nueva.tol));
      setVisibles(0);
      setError('');
    } catch (e) {
      // Se conserva la última tabla válida en pantalla.
      setError(e instanceof Error ? e.message : 'Entrada no válida.');
    }
  }

  function cambiarFuncion(id: string) {
    const funcion = FUNCIONES.find((f) => f.id === id) ?? FUNCIONES[0];
    aplicar({ funcionId: id, a: funcion.sugerido.a, b: funcion.sugerido.b, tol: entrada.tol });
  }

  function reiniciar() {
    setEntrada(INICIAL);
    setResultado(biseccion(INICIAL.funcionId, INICIAL.a, INICIAL.b, INICIAL.tol));
    setVisibles(0);
    setError('');
  }

  const total = resultado.iteraciones.length;
  const completo = visibles >= total;
  const ultimaVisible = visibles > 0 ? resultado.iteraciones[visibles - 1] : null;

  return (
    <>
      <h1>Recorrido de bisección: intervalo y cota de error</h1>
      <p>
        Elige una función del catálogo seguro (nunca se evalúa texto que escribas), ajusta el
        intervalo [a, b] y la tolerancia, y avanza iteración a iteración: cada paso conserva la
        mitad con cambio de signo y la cota de error del punto medio, (b − a)/2, se reduce a la
        mitad.
      </p>
      <div className="fila">
        <label>
          Función del catálogo
          <select value={entrada.funcionId} onChange={(e) => cambiarFuncion(e.target.value)}>
            {FUNCIONES.map((f) => (
              <option key={f.id} value={f.id}>
                {f.etiqueta} (intervalo sugerido [{f.sugerido.a}, {f.sugerido.b}])
              </option>
            ))}
          </select>
        </label>
        <label>
          Extremo izquierdo a
          <input
            inputMode="decimal"
            value={entrada.a}
            onChange={(e) => aplicar({ ...entrada, a: e.target.value })}
          />
        </label>
        <label>
          Extremo derecho b
          <input
            inputMode="decimal"
            value={entrada.b}
            onChange={(e) => aplicar({ ...entrada, b: e.target.value })}
          />
        </label>
        <label>
          Tolerancia de la cota (tol &gt; 0)
          <input
            inputMode="decimal"
            value={entrada.tol}
            onChange={(e) => aplicar({ ...entrada, tol: e.target.value })}
          />
        </label>
      </div>

      {error && (
        <p role="alert">
          {error} Se conserva la última salida válida (anterior), que no refleja la edición
          actual.
        </p>
      )}

      <div className="fila" role="group" aria-label="Controles del recorrido">
        <button
          onClick={() => setVisibles(Math.min(total, visibles + 1))}
          disabled={completo}
          style={{ minHeight: '2.75rem' }}
        >
          Paso siguiente
        </button>
        <button
          onClick={() => setVisibles(total)}
          disabled={completo}
          style={{ minHeight: '2.75rem' }}
        >
          Completar
        </button>
        <button onClick={reiniciar} style={{ minHeight: '2.75rem' }}>
          Reiniciar
        </button>
      </div>

      <p aria-live="polite">
        {completo || resultado.tipo === 'raiz-en-extremo'
          ? resultado.mensaje
          : visibles === 0
            ? `${resultado.etiqueta}: f(a) = ${formatear(resultado.fa)} y f(b) = ${formatear(resultado.fb)} tienen signos opuestos. Pulsa «Paso siguiente» o «Completar» para recorrer las iteraciones.`
            : `Iteración ${visibles} de ${total}: intervalo conservado [${formatear(ultimaVisible?.a ?? 0)}, ${formatear(ultimaVisible?.b ?? 0)}], cota para el punto medio del nuevo intervalo: ${formatear(ultimaVisible?.cota ?? 0)}. ${ultimaVisible?.decision ?? ''}`}
        {error ? ' (Salida anterior válida.)' : ''}
      </p>

      {resultado.tipo === 'iteraciones' && visibles > 0 && (
        <div className="tabla">
          <table>
            <caption>
              Iteraciones de bisección: a y b son el intervalo conservado tras evaluar el punto
              medio m del intervalo anterior. La cota corresponde al punto medio del intervalo nuevo.
            </caption>
            <thead>
              <tr>
                <th scope="col">n</th>
                <th scope="col">a (nuevo)</th>
                <th scope="col">b (nuevo)</th>
                <th scope="col">Punto medio m</th>
                <th scope="col">f(m)</th>
                <th scope="col">Cota del nuevo punto medio</th>
                <th scope="col">Decisión</th>
              </tr>
            </thead>
            <tbody>
              {resultado.iteraciones.slice(0, visibles).map((it) => (
                <tr key={it.n} aria-current={it.n === visibles ? 'step' : undefined}>
                  <th scope="row">{it.n}</th>
                  <td>{formatear(it.a)}</td>
                  <td>{formatear(it.b)}</td>
                  <td>{formatear(it.m)}</td>
                  <td>{formatear(it.fm)}</td>
                  <td>{formatear(it.cota)}</td>
                  <td>
                    {it.n === visibles ? '▶ última iteración mostrada; ' : ''}
                    {it.decision}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {completo && resultado.tipo === 'iteraciones' && (
        <section aria-live="polite">
          <h2>Interpretación</h2>
          <p>
            La raíz está en [{formatear(resultado.intervaloFinal.a)},{' '}
            {formatear(resultado.intervaloFinal.b)}]; el punto medio{' '}
            {formatear(resultado.puntoMedio)} dista de ella a lo sumo la cota garantizada{' '}
            {formatear(resultado.cota)}, tras {total} iteraciones. La cota no es el error
            real: es la mayor distancia del punto medio mostrado a los extremos.
          </p>
        </section>
      )}
    </>
  );
}
