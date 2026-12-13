import { useState } from 'react';
import {
  PASOS_GUIADOS,
  aplicarCambioGuiado,
  cambiosQueSePerderian,
  estadoPrecargado,
  respaldoCompleto,
  respaldoIncremental,
  restaurar,
  simularFalla,
  verificarIntegridad,
} from './modelo';
import type { EstadoRespaldo } from './modelo';

export default function SimuladorRespaldo() {
  const [estado, setEstado] = useState<EstadoRespaldo>(() => estadoPrecargado());
  const [error, setError] = useState('');
  const [elegido, setElegido] = useState('B0');
  const [confirmando, setConfirmando] = useState(false);
  const [integridad, setIntegridad] = useState('');
  const perdidos = cambiosQueSePerderian(estado, elegido);
  const siguienteGuiado = PASOS_GUIADOS[estado.pasoGuiado];

  function actuar(fn: () => EstadoRespaldo) {
    try {
      setEstado(fn());
      setError('');
      setConfirmando(false);
    } catch (e) {
      // Se conserva el último estado válido.
      setError(e instanceof Error ? e.message : 'Operación no válida.');
    }
  }

  function reiniciar() {
    setEstado(estadoPrecargado());
    setElegido('B0');
    setError('');
    setConfirmando(false);
    setIntegridad('');
  }

  return (
    <>
      <h1>Simulador de respaldo y restauración con registros ficticios</h1>
      <p>
        Inventario ficticio <code>inventario(id, producto, existencias)</code>: Teclado 10, Mouse
        25, Monitor 4, con el respaldo completo B0 ya tomado en T0. Haz los cambios guiados, toma
        un incremental, simula la falla y restaura: restaurar a un punto descarta los cambios
        posteriores a ese punto. Todo es simulado; no se toca ninguna base real.
      </p>
      <div className="fila" role="group" aria-label="Operaciones de respaldo">
        <button onClick={() => actuar(() => aplicarCambioGuiado(estado))} disabled={!siguienteGuiado}>
          Aplicar cambio guiado{siguienteGuiado ? `: ${siguienteGuiado}` : ' (sin cambios guiados)'}
        </button>
        <button onClick={() => actuar(() => respaldoCompleto(estado))}>Respaldo completo</button>
        <button onClick={() => actuar(() => respaldoIncremental(estado))}>
          Respaldo incremental
        </button>
        <button onClick={() => actuar(() => simularFalla(estado))}>Simular falla</button>
        <button onClick={() => setIntegridad(verificarIntegridad(estado).mensaje)}>
          Verificar integridad
        </button>
        <button onClick={reiniciar}>Reiniciar</button>
      </div>
      {error && <p role="alert">{error} Se conserva el último estado válido.</p>}
      <p aria-live="polite">{estado.mensaje}</p>
      {integridad && <p aria-live="polite">Verificación: {integridad}</p>}
      <h2>Estado actual</h2>
      {estado.disponible ? (
        <div className="tabla">
          <table>
            <caption>Inventario actual ({estado.registros.length} registros)</caption>
            <thead>
              <tr>
                <th scope="col">id</th>
                <th scope="col">producto</th>
                <th scope="col">existencias</th>
              </tr>
            </thead>
            <tbody>
              {estado.registros.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.producto}</td>
                  <td>{r.existencias}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>Base no disponible por la falla simulada ({estado.momentoFalla}). Restaura desde un respaldo.</p>
      )}
      <h2>Restaurar a un punto</h2>
      <fieldset>
        <legend>Respaldos disponibles</legend>
        {estado.respaldos.map((r) => (
          <label key={r.id} className="opcion">
            <input
              type="radio"
              name="respaldo"
              value={r.id}
              checked={elegido === r.id}
              onChange={() => {
                setElegido(r.id);
                setConfirmando(false);
              }}
            />{' '}
            {r.id} · {r.tipo}
            {r.baseId ? ` sobre ${r.baseId}` : ''} · momento {r.momento}
            {r.vacio ? ' · vacío (sin cambios)' : ''}
            {r.cambiosIncluidos.length ? ` · incluye: ${r.cambiosIncluidos.join('; ')}` : ''}
          </label>
        ))}
      </fieldset>
      {!confirmando ? (
        <button onClick={() => setConfirmando(true)}>Restaurar a {elegido}…</button>
      ) : (
        <div className="panel" role="group" aria-label="Confirmación de restauración">
          <p>
            Confirmar restauración a {elegido}:{' '}
            {perdidos.length
              ? `se perderán estos cambios posteriores: ${perdidos.join('; ')}.`
              : 'no se perderá ningún cambio posterior.'}{' '}
            Sin confirmación no cambia nada.
          </p>
          <div className="fila">
            <button onClick={() => actuar(() => restaurar(estado, elegido))}>
              Confirmar restauración
            </button>
            <button onClick={() => setConfirmando(false)}>Cancelar</button>
          </div>
        </div>
      )}
      <h2>Línea de tiempo</h2>
      <div className="tabla">
        <table>
          <caption>Eventos simulados (el punto de restauración se marca con texto)</caption>
          <thead>
            <tr>
              <th scope="col">Momento</th>
              <th scope="col">Tipo</th>
              <th scope="col">Descripción</th>
              <th scope="col">Registros afectados</th>
              <th scope="col">Estado resultante</th>
            </tr>
          </thead>
          <tbody>
            {estado.eventos.map((ev, i) => (
              <tr key={i}>
                <td>{ev.momento}</td>
                <td>{ev.tipo}{ev.esPuntoRestauracion ? ' ◀ punto de restauración' : ''}</td>
                <td>{ev.descripcion}</td>
                <td>{ev.afectados}</td>
                <td>{ev.estadoResultante}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
