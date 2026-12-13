import { useState } from 'react';
import { FUNCIONES, MAX_ELEMENTOS, generarTraza } from './modelo';
import type { Traza } from './modelo';

export default function EvaluacionRecursiva() {
  const [funcionId, setFuncionId] = useState('suma');
  const [texto, setTexto] = useState('3, 5, 2');
  const [traza, setTraza] = useState<Traza>(() => generarTraza('suma', '3, 5, 2'));
  const [indice, setIndice] = useState(0);
  const [error, setError] = useState('');
  const [prediccion, setPrediccion] = useState('');
  const [veredicto, setVeredicto] = useState('');

  const definicion = FUNCIONES.find((f) => f.id === funcionId) ?? FUNCIONES[0];
  const paso = traza.pasos[indice];
  const terminado = indice === traza.pasos.length - 1;

  function aplicar(nuevaFuncion: string, nuevoTexto: string) {
    setFuncionId(nuevaFuncion);
    setTexto(nuevoTexto);
    try {
      setTraza(generarTraza(nuevaFuncion, nuevoTexto));
      setIndice(0);
      setError('');
      setVeredicto('');
    } catch (e) {
      // Se conserva la última traza válida en pantalla.
      setError(e instanceof Error ? e.message : 'Entrada no válida.');
    }
  }

  function avanzar() {
    const siguiente = traza.pasos[indice + 1];
    if (siguiente?.tipo === 'retorno' && prediccion.trim() !== '') {
      setVeredicto(
        prediccion.trim() === siguiente.retorno
          ? `✓ Predijiste el retorno ${siguiente.retorno} de ${siguiente.llamada}.`
          : `Predijiste «${prediccion.trim()}», pero ${siguiente.llamada} retorna ${siguiente.retorno}. Revisa qué esperaba la expresión pendiente.`,
      );
      setPrediccion('');
    }
    setIndice(Math.min(traza.pasos.length - 1, indice + 1));
  }

  function reiniciar() {
    setPrediccion('');
    aplicar('suma', '3, 5, 2');
  }

  return (
    <>
      <h1>Seguidor de evaluación de funciones recursivas sobre listas</h1>
      <p>
        Repertorio cerrado de funciones con caso base; no se ejecuta código arbitrario y la
        recursión sin caso base no es seleccionable por construcción. Lista de hasta{' '}
        {MAX_ELEMENTOS} enteros entre −99 y 99 (profundidad máxima 9 con el caso base, máximo 50
        pasos).
      </p>
      <div className="fila">
        <label>
          Función
          <select value={funcionId} onChange={(e) => aplicar(e.target.value, texto)}>
            {FUNCIONES.map((f) => (
              <option key={f.id} value={f.id}>
                {f.nombre}
              </option>
            ))}
          </select>
        </label>
        <label>
          Lista (enteros separados por comas; vacía = [])
          <input value={texto} onChange={(e) => aplicar(funcionId, e.target.value)} placeholder="3, 5, 2" />
        </label>
        <label>
          Tu predicción del siguiente retorno (opcional)
          <input
            value={prediccion}
            onChange={(e) => setPrediccion(e.target.value)}
            placeholder="Antes de avanzar a un retorno"
          />
        </label>
        <button onClick={reiniciar}>Reiniciar</button>
      </div>
      <p>
        Definición: <code>{definicion.casoBase}</code>; <code>{definicion.casoRecursivo}</code>.
      </p>
      {error && <p role="alert">{error} Se conserva la última traza válida.</p>}
      <div className="fila" role="group" aria-label="Controles de la traza">
        <button onClick={() => setIndice(Math.max(0, indice - 1))} disabled={indice === 0}>
          Retroceder
        </button>
        <button onClick={avanzar} disabled={terminado}>
          Avanzar
        </button>
        <button onClick={reiniciar}>Reiniciar</button>
      </div>
      <p aria-live="polite">
        Paso {indice + 1} de {traza.pasos.length} ({paso?.tipo}): {paso?.llamada}.{' '}
        {paso?.explicacion}
      </p>
      {veredicto && <p aria-live="polite">{veredicto}</p>}
      <p aria-hidden="true">
        Diagrama de llamadas: {traza.pasos.filter((p) => p.tipo === 'llamada').map((p) => p.llamada).join(' → ')}
        {' · retornos: '}
        {traza.pasos.filter((p) => p.tipo === 'retorno').map((p) => p.retorno).join(', ')}.
      </p>
      <div className="tabla">
        <table>
          <caption>Traza de evaluación (la misma información del diagrama)</caption>
          <thead>
            <tr>
              <th scope="col">Paso</th>
              <th scope="col">Tipo</th>
              <th scope="col">Llamada</th>
              <th scope="col">Expresión pendiente</th>
              <th scope="col">Retorno</th>
            </tr>
          </thead>
          <tbody>
            {traza.pasos.slice(0, indice + 1).map((p, i) => (
              <tr key={i} aria-current={i === indice ? 'step' : undefined}>
                <th scope="row">
                  {i + 1}
                  {i === indice ? ' ▶ actual' : ''}
                </th>
                <td>{p.tipo}</td>
                <td>
                  <code>{p.llamada}</code>
                </td>
                <td>
                  <code>{p.expresionPendiente}</code>
                </td>
                <td>{p.retorno ?? 'esperando…'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {terminado && (
        <section aria-live="polite">
          <h2>Interpretación</h2>
          <p>
            {definicion.nombre} [{traza.lista.join(',')}] = {traza.resultado}. Primero las llamadas
            bajaron hasta el caso base ({definicion.casoBase}) y después cada retorno resolvió la
            expresión que había quedado pendiente.
          </p>
        </section>
      )}
    </>
  );
}
