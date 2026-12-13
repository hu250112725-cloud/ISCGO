import { useEffect, useState } from 'react';
import {
  ALGORITMOS,
  LABERINTO_INICIAL,
  MAX_LADO,
  MIN_LADO,
  comparar,
  editarCelda,
  redimensionar,
} from './modelo';
import type { AccionCelda, Algoritmo, ResultadoBusqueda } from './modelo';

export default function ComparadorLaberinto() {
  const [rejilla, setRejilla] = useState<string[]>(LABERINTO_INICIAL);
  const [resultados, setResultados] = useState<ResultadoBusqueda[]>(() => comparar(LABERINTO_INICIAL));
  const [desactualizado, setDesactualizado] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [accion, setAccion] = useState<AccionCelda>('pared');
  const [algoritmo, setAlgoritmo] = useState<Algoritmo>('A*');
  const [factor, setFactor] = useState<1 | 2>(1);
  const [paso, setPaso] = useState(0); // expansiones visibles del algoritmo elegido
  const [reproduciendo, setReproduciendo] = useState(false);
  const [filasTexto, setFilasTexto] = useState('5');
  const [columnasTexto, setColumnasTexto] = useState('5');
  const [predMenos, setPredMenos] = useState<Algoritmo>('DFS');
  const [predCorto, setPredCorto] = useState<Algoritmo>('BFS');
  const [compararPrediccion, setCompararPrediccion] = useState(false);

  const actual = resultados.find((r) => r.algoritmo === algoritmo) ?? resultados[0];
  const totalPasos = actual.expandidos.length;
  const pasoVisible = Math.min(paso, totalPasos);
  const ordenPorCelda = new Map(
    actual.expandidos.slice(0, pasoVisible).map((n) => [`${n.fila},${n.columna}`, n.orden]),
  );
  const enCamino = new Set(
    pasoVisible >= totalPasos && actual.camino
      ? actual.camino.map((p) => `${p.fila},${p.columna}`)
      : [],
  );

  useEffect(() => {
    if (!reproduciendo) return;
    const id = window.setInterval(() => {
      setPaso((p) => {
        if (p >= totalPasos) {
          setReproduciendo(false);
          return p;
        }
        return p + 1;
      });
    }, 450);
    return () => window.clearInterval(id);
  }, [reproduciendo, totalPasos]);

  function aplicar(nuevaRejilla: string[], nuevoFactor: 1 | 2) {
    setRejilla(nuevaRejilla);
    setReproduciendo(false); // editar pausa la reproducción
    try {
      const nuevos = comparar(nuevaRejilla, nuevoFactor);
      if (nuevos.every((r) => r.camino === null)) {
        // Sin camino: se reporta y se conserva la comparación anterior válida.
        setAviso(
          `Sin camino: la meta está encerrada por paredes. Expandidos antes de rendirse: ${nuevos
            .map((r) => `${r.algoritmo} ${r.expandidos.length}`)
            .join(', ')}. La tabla de abajo es la última comparación válida (desactualizada).`,
        );
        setDesactualizado(true);
      } else {
        setResultados(nuevos);
        setDesactualizado(false);
        setAviso('');
      }
      setError('');
      setPaso(0);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Laberinto no válido.');
    }
  }

  function tocarCelda(fila: number, columna: number) {
    try {
      aplicar(editarCelda(rejilla, { fila, columna }, accion), factor);
    } catch (e) {
      // Se conserva el último resultado válido.
      setError(e instanceof Error ? e.message : 'Edición no válida.');
      setReproduciendo(false);
    }
  }

  function reiniciar() {
    setFilasTexto('5');
    setColumnasTexto('5');
    setFactor(1);
    setCompararPrediccion(false);
    aplicar(LABERINTO_INICIAL, 1);
  }

  const conCamino = resultados.filter((r) => r.camino !== null);
  const menosExpandidos = [...resultados].sort((a, b) => a.expandidos.length - b.expandidos.length)[0];
  const masCorto = [...conCamino].sort((a, b) => (a.pasosCamino ?? 0) - (b.pasosCamino ?? 0))[0];

  return (
    <>
      <h1>Comparador de recorridos de búsqueda en un laberinto (BFS, DFS y A*)</h1>
      <p>
        Modelo declarado: costo 1 por paso ortogonal, vecinos en orden derecha, abajo, izquierda,
        arriba. A* usa h = distancia Manhattan con desempate por mayor g; con h admisible (×1)
        garantiza camino óptimo. Rejilla de {MIN_LADO}×{MIN_LADO} a {MAX_LADO}×{MAX_LADO}. Toca o
        teclea una celda (Enter/Espacio) según el modo de edición.
      </p>
      <div className="fila">
        <label>
          Modo de edición
          <select value={accion} onChange={(e) => setAccion(e.target.value as AccionCelda)}>
            <option value="pared">Alternar pared/libre</option>
            <option value="inicio">Mover inicio (S)</option>
            <option value="meta">Mover meta (G)</option>
          </select>
        </label>
        <label>
          Filas ({MIN_LADO}–{MAX_LADO})
          <input inputMode="numeric" value={filasTexto} onChange={(e) => setFilasTexto(e.target.value)} />
        </label>
        <label>
          Columnas ({MIN_LADO}–{MAX_LADO})
          <input
            inputMode="numeric"
            value={columnasTexto}
            onChange={(e) => setColumnasTexto(e.target.value)}
          />
        </label>
        <button
          onClick={() => {
            try {
              aplicar(redimensionar(rejilla, Number(filasTexto), Number(columnasTexto)), factor);
            } catch (e) {
              setError(e instanceof Error ? e.message : 'Tamaño no válido.');
            }
          }}
        >
          Aplicar tamaño
        </button>
        <button onClick={reiniciar}>Reiniciar</button>
      </div>
      {error && <p role="alert">{error} Se conserva el último resultado válido.</p>}
      {aviso && <p role="alert">{aviso}</p>}
      {desactualizado && !aviso && (
        <p role="alert">El resultado mostrado está desactualizado respecto a la rejilla.</p>
      )}

      <h2>Laberinto (algoritmo en detalle: {algoritmo})</h2>
      <div role="grid" aria-label="Laberinto editable">
        {rejilla.map((filaTexto, f) => (
          <div key={f} role="row" className="fila">
            {[...filaTexto].map((celda, c) => {
              const orden = ordenPorCelda.get(`${f},${c}`);
              const camino = enCamino.has(`${f},${c}`);
              const descripcion =
                celda === '#'
                  ? 'pared'
                  : celda === 'S'
                    ? 'inicio'
                    : celda === 'G'
                      ? 'meta'
                      : 'libre';
              return (
                <button
                  key={c}
                  role="gridcell"
                  aria-label={`Fila ${f}, columna ${c}: ${descripcion}${orden ? `, expandida en el orden ${orden}` : ''}${camino ? ', en el camino final' : ''}`}
                  onClick={() => tocarCelda(f, c)}
                  style={{ minWidth: '3rem', minHeight: '3rem' }}
                >
                  {celda === '#' ? '█' : celda === '.' ? '·' : celda}
                  {orden ? ` ${orden}` : ''}
                  {camino ? ' *' : ''}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <p>
        Cada celda expandida muestra su número de orden; el camino final se marca con «*» además de
        S/G. Estado nunca solo por color.
      </p>

      <div className="fila">
        <label>
          Algoritmo en detalle
          <select
            value={algoritmo}
            onChange={(e) => {
              setAlgoritmo(e.target.value as Algoritmo);
              setPaso(0);
              setReproduciendo(false);
            }}
          >
            {ALGORITMOS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        <label>
          Heurística de A*
          <select
            value={String(factor)}
            onChange={(e) => {
              const nuevo = (Number(e.target.value) === 2 ? 2 : 1) as 1 | 2;
              setFactor(nuevo);
              aplicar(rejilla, nuevo);
            }}
          >
            <option value="1">h = Manhattan (admisible)</option>
            <option value="2">h = 2 × Manhattan (exploración)</option>
          </select>
        </label>
      </div>
      {factor === 2 && (
        <p role="alert">
          Con h = 2 × Manhattan la heurística deja de ser admisible (sobreestima) y A* pierde la
          garantía de camino óptimo: puede expandir menos, pero el camino ya no está garantizado.
        </p>
      )}
      <div className="fila" role="group" aria-label="Controles de expansión">
        <button onClick={() => setPaso(Math.max(0, pasoVisible - 1))} disabled={pasoVisible === 0}>
          Retroceder
        </button>
        <button onClick={() => setPaso(Math.min(totalPasos, pasoVisible + 1))} disabled={pasoVisible >= totalPasos}>
          Avanzar
        </button>
        <button onClick={() => setReproduciendo(!reproduciendo)} disabled={pasoVisible >= totalPasos && !reproduciendo}>
          {reproduciendo ? 'Pausar' : 'Reproducir'}
        </button>
        <button
          onClick={() => {
            setPaso(0);
            setReproduciendo(false);
          }}
        >
          Reiniciar expansión
        </button>
        <button onClick={() => setPaso(totalPasos)}>Ver los tres resultados</button>
      </div>
      <p aria-live="polite">
        {algoritmo}: {pasoVisible} de {totalPasos} nodos expandidos.
        {pasoVisible >= totalPasos &&
          (actual.camino
            ? ` Meta alcanzada en ${actual.pasosCamino} pasos, ${totalPasos} nodos expandidos. Camino: ${actual.camino
                .map((p) => `(${p.fila},${p.columna})`)
                .join('→')}.`
            : ' Sin camino: la meta es inalcanzable.')}
      </p>

      <h2>Predicción (opcional)</h2>
      <div className="fila">
        <label>
          ¿Cuál expandirá menos?
          <select value={predMenos} onChange={(e) => setPredMenos(e.target.value as Algoritmo)}>
            {ALGORITMOS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        <label>
          ¿Cuál hallará el camino más corto?
          <select value={predCorto} onChange={(e) => setPredCorto(e.target.value as Algoritmo)}>
            {ALGORITMOS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        <button onClick={() => setCompararPrediccion(true)}>Contrastar predicción</button>
      </div>
      {compararPrediccion && menosExpandidos && masCorto && (
        <p aria-live="polite">
          Expandió menos {menosExpandidos.algoritmo} ({menosExpandidos.expandidos.length} nodos):{' '}
          {predMenos === menosExpandidos.algoritmo ? '✓ acertaste' : `predijiste ${predMenos}`}. El
          camino más corto fue de {masCorto.algoritmo} ({masCorto.pasosCamino} pasos):{' '}
          {predCorto === masCorto.algoritmo ? '✓ acertaste' : `predijiste ${predCorto}`}. Expandir
          menos no es lo mismo que camino óptimo: DFS puede expandir menos que BFS y aun así
          entregar un camino más largo.
        </p>
      )}

      <h2>Comparación de los tres algoritmos</h2>
      <div className="tabla">
        <table>
          <caption>Conteos por algoritmo{desactualizado ? ' (última comparación válida, desactualizada)' : ''}</caption>
          <thead>
            <tr>
              <th scope="col">Algoritmo</th>
              <th scope="col">Nodos expandidos</th>
              <th scope="col">Pasos del camino</th>
              <th scope="col">¿Óptimo?</th>
            </tr>
          </thead>
          <tbody>
            {resultados.map((r) => (
              <tr key={r.algoritmo}>
                <th scope="row">{r.algoritmo}</th>
                <td>{r.expandidos.length}</td>
                <td>{r.pasosCamino ?? 'sin camino'}</td>
                <td>{r.optimo === null ? '—' : r.optimo ? 'sí' : 'no'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="tabla">
        <table>
          <caption>
            Orden de expansión de {algoritmo} con g, h y f por nodo (la misma información del
            diagrama)
          </caption>
          <thead>
            <tr>
              <th scope="col">Orden</th>
              <th scope="col">Celda (fila, columna)</th>
              <th scope="col">g</th>
              <th scope="col">h</th>
              <th scope="col">f = g + h</th>
            </tr>
          </thead>
          <tbody>
            {actual.expandidos.slice(0, pasoVisible).map((n) => (
              <tr key={n.orden}>
                <th scope="row">{n.orden}</th>
                <td>
                  ({n.fila},{n.columna})
                </td>
                <td>{n.g}</td>
                <td>{n.h}</td>
                <td>{n.f}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Interpretación: BFS explora por capas y con costo uniforme garantiza el camino más corto;
        DFS se hunde por una rama y puede llegar antes expandiendo menos, sin garantía de óptimo;
        A* guía la búsqueda con h y, solo si h es admisible (nunca sobreestima), mantiene la
        garantía de óptimo expandiendo típicamente menos que BFS.
      </p>
    </>
  );
}
