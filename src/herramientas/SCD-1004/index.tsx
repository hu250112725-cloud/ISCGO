import { useState } from 'react';
import { CONFIG_INICIAL, MAX_FILAS, simular } from './modelo';
import type { Configuracion, FilaConmutacion, FilaRuta, Recorrido } from './modelo';

const NODOS = ['SW1', 'R1', 'R2', 'SW2', 'B', 'descarta'];

export default function RecorridoPaquetes() {
  const [config, setConfig] = useState<Configuracion>(CONFIG_INICIAL);
  const [recorrido, setRecorrido] = useState<Recorrido>(() => simular(CONFIG_INICIAL));
  const [indice, setIndice] = useState(0);
  const [error, setError] = useState('');
  const [prediccionActiva, setPrediccionActiva] = useState(false);
  const [prediccion, setPrediccion] = useState('R1');
  const [veredicto, setVeredicto] = useState('');

  const salto = recorrido.saltos[indice];
  const terminado = indice === recorrido.saltos.length - 1;

  function aplicar(nueva: Configuracion) {
    setConfig(nueva);
    try {
      setRecorrido(simular(nueva));
      setIndice(0);
      setError('');
      setVeredicto('');
    } catch (e) {
      // Se conserva el último recorrido válido en pantalla.
      setError(e instanceof Error ? e.message : 'Entrada no válida.');
    }
  }

  function avanzar() {
    const siguiente = recorrido.saltos[indice + 1];
    if (prediccionActiva && siguiente) {
      const real = siguiente.decision === 'descarta' ? 'descarta' : siguiente.nodo;
      setVeredicto(
        prediccion === real
          ? `✓ Predijiste «${prediccion}» y el siguiente salto es ${siguiente.nodo} (${siguiente.decision}).`
          : `Predijiste «${prediccion}», pero el siguiente salto es ${siguiente.nodo} (${siguiente.decision}). Revisa la decisión del nodo actual.`,
      );
    }
    setIndice(Math.min(recorrido.saltos.length - 1, indice + 1));
  }

  function reiniciar() {
    aplicar(CONFIG_INICIAL);
  }

  function editarRutas(clave: 'rutasR1' | 'rutasR2', filas: FilaRuta[]) {
    aplicar({ ...config, [clave]: filas });
  }
  function editarTabla(clave: 'tablaSW1' | 'tablaSW2', filas: FilaConmutacion[]) {
    aplicar({ ...config, [clave]: filas });
  }

  return (
    <>
      <h1>Recorrido de paquetes en topología simulada</h1>
      <p>
        Topología ficticia con redes de documentación RFC 5737: Host A 198.51.100.10/26 (VLAN 10)
        → SW1 → R1 → R2 → SW2 → Host B 203.0.113.20/27 (VLAN 20), enlace R1–R2 en 192.0.2.0/30.
        Nada se envía a una red real. Edita las IP, el TTL y las tablas dentro de los topes y
        recorre el paquete salto a salto.
      </p>
      <div className="fila">
        <label>
          IP de A con prefijo
          <input value={config.ipA} onChange={(e) => aplicar({ ...config, ipA: e.target.value })} />
        </label>
        <label>
          IP de B con prefijo
          <input value={config.ipB} onChange={(e) => aplicar({ ...config, ipB: e.target.value })} />
        </label>
        <label>
          TTL inicial (1–64)
          <input
            inputMode="numeric"
            value={config.ttl}
            onChange={(e) => aplicar({ ...config, ttl: e.target.value })}
          />
        </label>
        <button onClick={reiniciar}>Reiniciar</button>
      </div>

      <h2>Tablas de enrutamiento</h2>
      {(['rutasR1', 'rutasR2'] as const).map((clave) => (
        <fieldset key={clave}>
          <legend>{clave === 'rutasR1' ? 'R1' : 'R2'} (máximo {MAX_FILAS} filas)</legend>
          {config[clave].map((fila, i) => (
            <div className="fila" key={i}>
              <label>
                Red/prefijo fila {i + 1}
                <input
                  value={fila.red}
                  onChange={(e) =>
                    editarRutas(clave, config[clave].map((f, j) => (j === i ? { ...f, red: e.target.value } : f)))
                  }
                />
              </label>
              <label>
                Siguiente salto o «directa»
                <input
                  value={fila.siguienteSalto}
                  onChange={(e) =>
                    editarRutas(
                      clave,
                      config[clave].map((f, j) => (j === i ? { ...f, siguienteSalto: e.target.value } : f)),
                    )
                  }
                />
              </label>
              <button onClick={() => editarRutas(clave, config[clave].filter((_, j) => j !== i))}>
                Eliminar fila {i + 1} de {clave === 'rutasR1' ? 'R1' : 'R2'}
              </button>
            </div>
          ))}
          <button
            disabled={config[clave].length >= MAX_FILAS}
            onClick={() => editarRutas(clave, [...config[clave], { red: '203.0.113.0/27', siguienteSalto: 'directa' }])}
          >
            Agregar ruta a {clave === 'rutasR1' ? 'R1' : 'R2'}
          </button>
        </fieldset>
      ))}

      <h2>Tablas de conmutación</h2>
      {(['tablaSW1', 'tablaSW2'] as const).map((clave) => (
        <fieldset key={clave}>
          <legend>{clave === 'tablaSW1' ? 'SW1' : 'SW2'} (máximo {MAX_FILAS} filas)</legend>
          {config[clave].map((fila, i) => (
            <div className="fila" key={i}>
              <label>
                MAC fila {i + 1}
                <input
                  value={fila.mac}
                  onChange={(e) =>
                    editarTabla(clave, config[clave].map((f, j) => (j === i ? { ...f, mac: e.target.value } : f)))
                  }
                />
              </label>
              <label>
                Puerto (número o «troncal»)
                <input
                  value={fila.puerto}
                  onChange={(e) =>
                    editarTabla(clave, config[clave].map((f, j) => (j === i ? { ...f, puerto: e.target.value } : f)))
                  }
                />
              </label>
              <label>
                VLAN (1–4094)
                <input
                  inputMode="numeric"
                  value={fila.vlan}
                  onChange={(e) =>
                    editarTabla(clave, config[clave].map((f, j) => (j === i ? { ...f, vlan: e.target.value } : f)))
                  }
                />
              </label>
              <button onClick={() => editarTabla(clave, config[clave].filter((_, j) => j !== i))}>
                Eliminar fila {i + 1} de {clave === 'tablaSW1' ? 'SW1' : 'SW2'}
              </button>
            </div>
          ))}
          <button
            disabled={config[clave].length >= MAX_FILAS}
            onClick={() =>
              editarTabla(clave, [...config[clave], { mac: '02:00:00:00:00:99', puerto: '2', vlan: clave === 'tablaSW1' ? '10' : '20' }])
            }
          >
            Agregar fila a {clave === 'tablaSW1' ? 'SW1' : 'SW2'}
          </button>
        </fieldset>
      ))}

      {error && <p role="alert">{error} Se conserva el último recorrido válido.</p>}

      <h2>Recorrido paso a paso</h2>
      <p aria-hidden="true">
        Diagrama: A → SW1 → R1 → R2 → SW2 → B. Nodo actual: {salto?.nodo} ({salto?.decision}).
      </p>
      <div className="fila">
        <label>
          <input
            type="checkbox"
            checked={prediccionActiva}
            onChange={(e) => setPrediccionActiva(e.target.checked)}
          />{' '}
          Modo predicción: elige el siguiente salto antes de avanzar
        </label>
        {prediccionActiva && (
          <label>
            Tu predicción del siguiente salto
            <select value={prediccion} onChange={(e) => setPrediccion(e.target.value)}>
              {NODOS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="fila" role="group" aria-label="Controles del recorrido">
        <button onClick={() => setIndice(Math.max(0, indice - 1))} disabled={indice === 0}>
          Retroceder
        </button>
        <button onClick={avanzar} disabled={terminado}>
          Avanzar
        </button>
        <button onClick={reiniciar}>Reiniciar</button>
      </div>
      <p aria-live="polite">
        Salto {indice + 1} de {recorrido.saltos.length}: {salto?.nodo} {salto?.decision}.{' '}
        {salto?.explicacion}
      </p>
      {veredicto && <p aria-live="polite">{veredicto}</p>}
      <div className="tabla">
        <table>
          <caption>Decisión por salto (la misma información del diagrama)</caption>
          <thead>
            <tr>
              <th scope="col">Salto</th>
              <th scope="col">Nodo</th>
              <th scope="col">Decisión</th>
              <th scope="col">Interfaz de salida</th>
              <th scope="col">Siguiente salto</th>
              <th scope="col">TTL antes → después</th>
              <th scope="col">MAC origen → destino</th>
            </tr>
          </thead>
          <tbody>
            {recorrido.saltos.map((s, i) => (
              <tr key={i} aria-current={i === indice ? 'step' : undefined}>
                <th scope="row">
                  {i + 1}
                  {i === indice ? ' ▶ actual' : ''}
                </th>
                <td>{s.nodo}</td>
                <td>{s.decision}</td>
                <td>{s.interfazSalida}</td>
                <td>{s.siguienteSalto}</td>
                <td>
                  {s.ttlAntes} → {s.ttlDespues}
                </td>
                <td>
                  {s.macOrigen} → {s.macDestino}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {terminado && (
        <section aria-live="polite">
          <h2>Interpretación</h2>
          <p>{recorrido.resumen}</p>
          <p>
            En cada router se eligió la ruta de prefijo más largo, el TTL bajó en uno y las MAC se
            reescribieron; las IP de origen y destino no cambiaron porque no hay NAT.
          </p>
        </section>
      )}
    </>
  );
}
