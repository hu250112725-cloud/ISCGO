import { useState } from 'react';
import { CONSULTA_GUIADA, RETOS, ejecutar, estadoPrecargado } from './modelo';
import type { EstadoBase, Resultado } from './modelo';

export default function PracticaSqlDesechable() {
  const [base, setBase] = useState<EstadoBase>(() => estadoPrecargado());
  const [sql, setSql] = useState(CONSULTA_GUIADA);
  const [parametro, setParametro] = useState('');
  const [retoId, setRetoId] = useState('');
  const [error, setError] = useState('');
  const [resultado, setResultado] = useState<Resultado>(() =>
    ejecutar(estadoPrecargado(), CONSULTA_GUIADA).resultado,
  );
  const reto = RETOS.find((r) => r.id === retoId);

  function correr() {
    try {
      const salida = ejecutar(base, sql, parametro === '' ? undefined : parametro);
      setBase(salida.estado);
      setResultado(salida.resultado);
      setError('');
    } catch (e) {
      // Se conserva el último resultado válido y la base no cambia.
      setError(e instanceof Error ? e.message : 'Sentencia no válida.');
    }
  }

  function cargarReto(id: string) {
    setRetoId(id);
    const r = RETOS.find((x) => x.id === id);
    if (r) {
      setSql(r.consulta);
      setParametro(r.parametro ?? '');
    }
  }

  function reiniciar() {
    const nueva = estadoPrecargado();
    setBase(nueva);
    setSql(CONSULTA_GUIADA);
    setParametro('');
    setRetoId('');
    setError('');
    setResultado(ejecutar(nueva, CONSULTA_GUIADA).resultado);
  }

  return (
    <>
      <h1>Práctica de consultas SQL en datos locales desechables</h1>
      <p>
        Base ficticia en memoria con <code>clientes(id, nombre, ciudad, correo)</code> y{' '}
        <code>pedidos(id, cliente_id, producto, cantidad, precio)</code>: Ana y Beto en CDMX, Cora
        en Puebla. Solo se ejecuta un subconjunto SQL con parser propio sobre estos datos
        desechables; nada sale del dispositivo ni toca bases reales. Una sentencia por ejecución,
        máximo 100 filas mostradas.
      </p>
      <div className="fila">
        <label style={{ minWidth: 0, maxWidth: '100%' }}>
          Reto guiado
          <select style={{ width: '100%', minWidth: 0 }} value={retoId} onChange={(e) => cargarReto(e.target.value)}>
            <option value="">Consulta guiada inicial</option>
            {RETOS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.titulo}
              </option>
            ))}
          </select>
        </label>
        <label>
          Parámetro para «?» (dato, no SQL)
          <input value={parametro} onChange={(e) => setParametro(e.target.value)} />
        </label>
      </div>
      {reto && <p>Resultado esperado: {reto.esperado}</p>}
      <label>
        Sentencia SQL
        <textarea value={sql} onChange={(e) => setSql(e.target.value)} rows={4} />
      </label>
      <div className="fila" role="group" aria-label="Controles SQL">
        <button onClick={correr}>Ejecutar</button>
        <button onClick={reiniciar}>Reiniciar base</button>
      </div>
      {error && (
        <p role="alert">{error} Se conserva el último resultado válido y la base no cambió.</p>
      )}
      <section aria-live="polite">
        <h2>Resultado</h2>
        <p>{resultado.mensaje}</p>
        {resultado.columnas.length > 0 && resultado.filas.length > 0 && (
          <div className="tabla">
            <table>
              <caption>Filas devueltas ({resultado.totalFilas})</caption>
              <thead>
                <tr>
                  {resultado.columnas.map((c) => (
                    <th key={c} scope="col">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {resultado.filas.map((fila, i) => (
                  <tr key={i}>
                    {fila.map((v, j) => (
                      <td key={j}>{v === null ? 'NULL' : String(v)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <h2>Estado actual de la base desechable</h2>
      {Object.entries(base.tablas).map(([nombre, tabla]) => (
        <div className="tabla" key={nombre}>
          <table>
            <caption>
              {nombre} ({tabla.filas.length} filas)
            </caption>
            <thead>
              <tr>
                {tabla.columnas.map((c) => (
                  <th key={c} scope="col">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tabla.filas.map((fila, i) => (
                <tr key={i}>
                  {tabla.columnas.map((c) => (
                    <td key={c}>{fila[c] === null ? 'NULL' : String(fila[c])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      {base.transaccion && <p>Hay una transacción abierta (BEGIN sin COMMIT ni ROLLBACK).</p>}
    </>
  );
}
