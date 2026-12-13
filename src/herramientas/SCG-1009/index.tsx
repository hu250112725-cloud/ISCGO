import { useState } from 'react';
import { EJEMPLO, MAX_ACTIVIDADES, calcular } from './modelo';
import type { ActividadEntrada, ResultadoCPM } from './modelo';

export default function RutaCritica() {
  const [actividades, setActividades] = useState<ActividadEntrada[]>(EJEMPLO);
  const [resultado, setResultado] = useState<ResultadoCPM>(() => calcular(EJEMPLO));
  const [error, setError] = useState('');
  const [prediccion, setPrediccion] = useState<string[]>([]);
  const [mostrarComparacion, setMostrarComparacion] = useState(false);

  function aplicar(nuevas: ActividadEntrada[]) {
    setActividades(nuevas);
    try {
      setResultado(calcular(nuevas));
      setError('');
    } catch (e) {
      // Se conserva el último resultado válido; la tabla editable no se borra.
      setError(e instanceof Error ? e.message : 'Entrada no válida.');
    }
  }

  function editar(i: number, campo: keyof ActividadEntrada, valor: string) {
    aplicar(actividades.map((a, j) => (j === i ? { ...a, [campo]: valor } : a)));
  }

  function agregar() {
    const usadas = new Set(actividades.map((a) => a.id.trim().toUpperCase()));
    let letra = 'A';
    while (usadas.has(letra) && letra <= 'Z') letra = String.fromCharCode(letra.charCodeAt(0) + 1);
    aplicar([...actividades, { id: letra, nombre: 'Nueva actividad', duracion: '1', predecesoras: '' }]);
  }

  function reiniciar() {
    setPrediccion([]);
    setMostrarComparacion(false);
    aplicar(EJEMPLO);
  }

  const criticasReales = resultado.filas.filter((f) => f.critica).map((f) => f.id);
  const aciertos = prediccion.filter((id) => criticasReales.includes(id));
  const faltantes = criticasReales.filter((id) => !prediccion.includes(id));
  const sobrantes = prediccion.filter((id) => !criticasReales.includes(id));

  return (
    <>
      <h1>Calculadora de ruta crítica y holguras</h1>
      <p>
        Red ficticia del sistema de tutorías, duraciones en días y dependencias fin-inicio. Edita
        la tabla (máximo {MAX_ACTIVIDADES} actividades, duración 0–365; 0 = hito) y el cálculo se
        rehace al momento: pase hacia adelante (ES/EF), pase hacia atrás (LS/LF) y holgura total
        = LS − ES.
      </p>
      <div className="tabla">
        <table>
          <caption>Actividades editables</caption>
          <thead>
            <tr>
              <th scope="col">Id</th>
              <th scope="col">Actividad</th>
              <th scope="col">Duración (días)</th>
              <th scope="col">Predecesoras (ids separados por coma)</th>
              <th scope="col">Acción</th>
            </tr>
          </thead>
          <tbody>
            {actividades.map((a, i) => (
              <tr key={i}>
                <td>
                  <input
                    aria-label={`Id de la fila ${i + 1}`}
                    value={a.id}
                    maxLength={2}
                    onChange={(e) => editar(i, 'id', e.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`Nombre de la actividad ${a.id}`}
                    value={a.nombre}
                    maxLength={60}
                    onChange={(e) => editar(i, 'nombre', e.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`Duración de ${a.id} en días`}
                    inputMode="decimal"
                    value={a.duracion}
                    onChange={(e) => editar(i, 'duracion', e.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`Predecesoras de ${a.id}`}
                    value={a.predecesoras}
                    placeholder="Sin predecesoras"
                    onChange={(e) => editar(i, 'predecesoras', e.target.value)}
                  />
                </td>
                <td>
                  <button onClick={() => aplicar(actividades.filter((_, j) => j !== i))}>
                    Eliminar {a.id || `fila ${i + 1}`}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="fila">
        <button onClick={agregar} disabled={actividades.length >= MAX_ACTIVIDADES}>
          Agregar actividad
        </button>
        <button onClick={reiniciar}>Reiniciar</button>
      </div>
      {error && <p role="alert">{error} Se conserva el último resultado válido.</p>}

      <h2>Predicción (opcional)</h2>
      <p>Marca qué actividades crees que serán críticas y compara con el cálculo.</p>
      <div className="fila">
        {resultado.filas.map((f) => (
          <label key={f.id}>
            <input
              type="checkbox"
              checked={prediccion.includes(f.id)}
              onChange={(e) =>
                setPrediccion(
                  e.target.checked ? [...prediccion, f.id] : prediccion.filter((id) => id !== f.id),
                )
              }
            />{' '}
            {f.id} crítica
          </label>
        ))}
        <button onClick={() => setMostrarComparacion(true)}>Comparar predicción</button>
      </div>
      {mostrarComparacion && (
        <p aria-live="polite">
          {prediccion.length === 0
            ? 'No marcaste ninguna actividad; marca tu predicción y vuelve a comparar.'
            : `Acertaste ${aciertos.length} de ${criticasReales.length} críticas (${criticasReales.join(', ')}).` +
              (faltantes.length ? ` Te faltaron: ${faltantes.join(', ')}.` : '') +
              (sobrantes.length ? ` Marcaste de más: ${sobrantes.join(', ')} (tienen holgura).` : '') +
              (!faltantes.length && !sobrantes.length ? ' ✓ Predicción exacta.' : '')}
        </p>
      )}

      <h2>Resultado</h2>
      <p aria-hidden="true">
        Diagrama de red: {resultado.filas.map((f) => `${f.id}${f.critica ? ' (crítica)' : ''}`).join(' → ')}.
        Ruta crítica: {resultado.rutaCritica.join('-')}.
      </p>
      <div aria-live="polite">
        {resultado.interpretacion.map((linea, i) => (
          <p key={i}>{linea}</p>
        ))}
      </div>
      <div className="tabla">
        <table>
          <caption>
            ES, EF, LS, LF y holgura por actividad (la misma información del diagrama)
          </caption>
          <thead>
            <tr>
              <th scope="col">Id</th>
              <th scope="col">Actividad</th>
              <th scope="col">Duración</th>
              <th scope="col">ES</th>
              <th scope="col">EF</th>
              <th scope="col">LS</th>
              <th scope="col">LF</th>
              <th scope="col">Holgura</th>
              <th scope="col">¿Crítica?</th>
            </tr>
          </thead>
          <tbody>
            {resultado.filas.map((f) => (
              <tr key={f.id}>
                <th scope="row">{f.id}</th>
                <td>{f.nombre}</td>
                <td>{f.duracion}</td>
                <td>{f.es}</td>
                <td>{f.ef}</td>
                <td>{f.ls}</td>
                <td>{f.lf}</td>
                <td>{f.holgura}</td>
                <td>{f.critica ? 'crítica' : 'con holgura'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
