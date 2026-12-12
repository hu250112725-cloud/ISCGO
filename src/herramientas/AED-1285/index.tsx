import { useState } from 'react';
import { EJEMPLOS, generarTraza } from './modelo';
import type { Paso } from './modelo';

export default function VisualizadorPseudocodigo() {
  const [ejemploId, setEjemploId] = useState('suma');
  const ejemplo = EJEMPLOS.find((e) => e.id === ejemploId) ?? EJEMPLOS[0];
  const [textos, setTextos] = useState<Record<string, string>>({ n: '4' });
  const [pasos, setPasos] = useState<Paso[]>(() => generarTraza('suma', { n: '4' }));
  const [indice, setIndice] = useState(0);
  const [error, setError] = useState('');
  const [prediccion, setPrediccion] = useState('');
  const paso = pasos[indice];
  const terminado = indice === pasos.length - 1;
  const salida = paso ? Object.values(paso.variables).at(-1) : undefined;

  function cambiarEjemplo(id: string) {
    const nuevo = EJEMPLOS.find((e) => e.id === id) ?? EJEMPLOS[0];
    const iniciales = Object.fromEntries(nuevo.entradas.map((e) => [e.nombre, e.inicial]));
    setEjemploId(id);
    setTextos(iniciales);
    setPasos(generarTraza(id, iniciales));
    setIndice(0);
    setError('');
    setPrediccion('');
  }

  function editar(nombre: string, valor: string) {
    const nuevos = { ...textos, [nombre]: valor };
    setTextos(nuevos);
    try {
      setPasos(generarTraza(ejemploId, nuevos));
      setIndice(0);
      setError('');
    } catch (e) {
      // Se conserva la última ejecución válida en pantalla.
      setError(e instanceof Error ? e.message : 'Entrada no válida.');
    }
  }

  function reiniciar() {
    cambiarEjemplo(ejemploId);
  }

  const prediccionNumero = prediccion.trim() === '' ? null : Number(prediccion);
  const acierto =
    terminado && prediccionNumero !== null && Number.isFinite(prediccionNumero)
      ? prediccionNumero === Number(salida)
      : null;

  return (
    <>
      <h1>Visualizador de pseudocódigo</h1>
      <p>
        Ejecuta ejemplos predefinidos paso a paso: asignación, decisión y repetición. Cambia las
        entradas, predice la salida y comprueba cómo cambian las variables. No se ejecuta código
        arbitrario.
      </p>
      <div className="fila">
        <label>
          Ejemplo
          <select value={ejemploId} onChange={(e) => cambiarEjemplo(e.target.value)}>
            {EJEMPLOS.map((e) => (
              <option key={e.id} value={e.id}>
                {e.titulo}
              </option>
            ))}
          </select>
        </label>
        {ejemplo.entradas.map((entrada) => (
          <label key={entrada.nombre}>
            {entrada.etiqueta}
            <input
              inputMode="numeric"
              value={textos[entrada.nombre] ?? ''}
              onChange={(e) => editar(entrada.nombre, e.target.value)}
            />
          </label>
        ))}
        <label>
          Tu predicción de la salida
          <input
            inputMode="numeric"
            value={prediccion}
            onChange={(e) => setPrediccion(e.target.value)}
            placeholder="Opcional"
          />
        </label>
      </div>
      {error && <p role="alert">{error} Se conserva la última ejecución válida.</p>}
      <div className="fila" role="group" aria-label="Controles de ejecución">
        <button onClick={() => setIndice(Math.max(0, indice - 1))} disabled={indice === 0}>
          Retroceder
        </button>
        <button
          onClick={() => setIndice(Math.min(pasos.length - 1, indice + 1))}
          disabled={terminado}
        >
          Avanzar
        </button>
        <button onClick={reiniciar}>Reiniciar</button>
      </div>
      <p aria-live="polite">
        Paso {indice + 1} de {pasos.length}. {paso?.explicacion}
      </p>
      <ol aria-label="Pseudocódigo">
        {ejemplo.codigo.map((linea, i) => (
          <li key={i} aria-current={paso?.linea === i ? 'step' : undefined}>
            <code>{linea}</code>
            {paso?.linea === i ? ' ▶ paso actual' : ''}
          </li>
        ))}
      </ol>
      <div className="tabla">
        <table>
          <caption>Variables en el paso actual</caption>
          <thead>
            <tr>
              <th scope="col">Variable</th>
              <th scope="col">Valor</th>
            </tr>
          </thead>
          <tbody>
            {paso &&
              Object.entries(paso.variables).map(([nombre, valor]) => (
                <tr key={nombre}>
                  <th scope="row">{nombre}</th>
                  <td>{valor}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {terminado && (
        <section aria-live="polite">
          <h2>Interpretación</h2>
          <p>
            Se calculó con el patrón de {ejemplo.patron} y la salida final es {String(salida)}.
          </p>
          {acierto !== null && (
            <p>
              {acierto
                ? '✓ Tu predicción coincide con la salida.'
                : `Tu predicción fue ${prediccion}; la salida es ${String(salida)}. Revisa en qué paso cambió el valor.`}
            </p>
          )}
        </section>
      )}
    </>
  );
}
