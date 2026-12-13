import { useState } from 'react';
import { crearInstancia, ejemploPrecargado, interpretacion, invocar, MAX_INSTANCIAS } from './modelo';
import type { Estado } from './modelo';

const boton44 = { minHeight: '2.75rem' } as const;

export default function ClasesInstancias() {
  const [estado, setEstado] = useState<Estado>(ejemploPrecargado);
  const [saldoInicial, setSaldoInicial] = useState('100');
  const [metodos, setMetodos] = useState<Record<string, 'depositar' | 'retirar'>>({});
  const [montos, setMontos] = useState<Record<string, string>>({});
  const [aviso, setAviso] = useState('');
  const ultima = estado.historial.at(-1);

  function aplicar(r: { estado: Estado; mensaje: string }) {
    setEstado(r.estado);
    setAviso(r.mensaje);
  }

  return (
    <>
      <h1>Creador de clases y visualizador de estado de instancias</h1>
      <p>
        Una clase define atributos y métodos; cada instancia guarda su propio estado. Solo
        existen los métodos predefinidos de Cuenta: no escribes código ni expresiones.
      </p>
      <section className="panel" aria-label="Definición de la clase Cuenta">
        <h2>Clase Cuenta</h2>
        <ul>
          <li><code>saldo</code> — atributo <strong>privado</strong> (solo lo cambian los métodos)</li>
          <li><code>depositar(monto)</code> — público; exige monto mayor que cero</li>
          <li><code>retirar(monto)</code> — público; exige monto mayor que cero y saldo suficiente</li>
          <li><code>consultarSaldo()</code> — público; devuelve el saldo sin cambiarlo</li>
        </ul>
      </section>
      <div className="fila">
        <label>
          Saldo inicial de la nueva cuenta (número ≥ 0)
          <input
            inputMode="decimal" value={saldoInicial}
            onChange={(e) => setSaldoInicial(e.target.value)}
          />
        </label>
        <button
          type="button" style={boton44}
          onClick={() => aplicar(crearInstancia(estado, saldoInicial))}
        >
          Nueva cuenta
        </button>
        <button
          type="button" style={boton44}
          onClick={() => { setEstado(ejemploPrecargado()); setAviso('Ejemplo reiniciado: cuentaA con 500 y cuentaB con 50.'); }}
        >
          Reiniciar ejemplo
        </button>
      </div>
      <p>Instancias: {estado.instancias.length} de {MAX_INSTANCIAS} como máximo.</p>
      <p aria-live="polite">{aviso}</p>
      <div className="fila">
        {estado.instancias.map((inst) => (
          <section key={inst.id} className="panel" aria-label={`Instancia ${inst.nombre}`}>
            <h2>{inst.nombre}</h2>
            <p>
              saldo: <strong>{inst.saldo}</strong>
              {ultima?.instancia === inst.nombre && ultima.antes !== null &&
                ultima.antes !== ultima.despues
                ? ` (saldo: ${ultima.antes} → ${ultima.despues})`
                : ''}
            </p>
            <label>
              Método de {inst.nombre}
              <select
                value={metodos[inst.id] ?? 'depositar'}
                onChange={(e) =>
                  setMetodos({ ...metodos, [inst.id]: e.target.value as 'depositar' | 'retirar' })}
              >
                <option value="depositar">depositar(monto)</option>
                <option value="retirar">retirar(monto)</option>
              </select>
            </label>
            <label>
              Monto para {inst.nombre}
              <input
                inputMode="decimal" value={montos[inst.id] ?? ''}
                placeholder="200"
                onChange={(e) => setMontos({ ...montos, [inst.id]: e.target.value })}
              />
            </label>
            <div className="fila">
              <button
                type="button" style={boton44}
                onClick={() =>
                  aplicar(invocar(estado, inst.id, metodos[inst.id] ?? 'depositar', montos[inst.id] ?? ''))}
              >
                Invocar en {inst.nombre}
              </button>
              <button
                type="button" style={boton44}
                onClick={() => aplicar(invocar(estado, inst.id, 'consultarSaldo'))}
              >
                consultarSaldo() de {inst.nombre}
              </button>
            </div>
          </section>
        ))}
      </div>
      <h2>Historial (antes → después)</h2>
      {estado.historial.length === 0 ? (
        <p>Todavía no invocas ningún método.</p>
      ) : (
        <div className="tabla">
          <table>
            <caption>Invocaciones en orden, con saldo antes y después</caption>
            <thead>
              <tr>
                <th scope="col">Instancia</th><th scope="col">Método</th>
                <th scope="col">Monto</th><th scope="col">Saldo antes</th>
                <th scope="col">Saldo después</th><th scope="col">Resultado</th>
              </tr>
            </thead>
            <tbody>
              {estado.historial.map((h, i) => (
                <tr key={i}>
                  <th scope="row">{h.instancia}</th>
                  <td>{h.metodo}</td>
                  <td>{h.monto ?? '—'}</td>
                  <td>{h.antes ?? '—'}</td>
                  <td>{h.despues ?? '—'}</td>
                  <td>{h.aceptado ? '✓ aceptado' : '✗ rechazado'}: {h.mensaje}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <section aria-live="polite">
        <h2>Interpretación</h2>
        <p>{interpretacion(ultima)}</p>
      </section>
    </>
  );
}
