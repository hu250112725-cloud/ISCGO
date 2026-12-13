import { useState } from 'react';
import { balancear } from './modelo';
import type { ResultadoBalanceo } from './modelo';

const EJEMPLO = 'CH4 + O2 -> CO2 + H2O';
const boton44 = { minHeight: '2.75rem' } as const;

export default function BalanceadorEcuaciones() {
  const [entrada, setEntrada] = useState(EJEMPLO);
  const [resultado, setResultado] = useState<ResultadoBalanceo>(() => balancear(EJEMPLO));
  const [modo, setModo] = useState<'balancear' | 'comprobar'>('balancear');
  const [error, setError] = useState('');
  const [sucio, setSucio] = useState(false);

  function ejecutar(texto: string, nuevoModo: 'balancear' | 'comprobar') {
    try {
      setResultado(balancear(texto));
      setModo(nuevoModo);
      setError('');
      setSucio(false);
    } catch (e) {
      // Se conserva la última ecuación balanceada válida y la entrada del estudiante.
      setError(e instanceof Error ? e.message : 'Ecuación no válida.');
    }
  }

  return (
    <>
      <h1>Balanceador de ecuaciones por conservación de átomos</h1>
      <p>
        Comprueba la conservación de átomos elemento por elemento y obtén los coeficientes
        enteros mínimos. Ejemplo precargado: CH4 + O2 -&gt; CO2 + H2O. Es contenido teórico
        de estudio: no da instrucciones de preparación ni de laboratorio.
      </p>
      <p>
        Sintaxis: especies separadas por +, flecha -&gt; (también → o =), símbolos de
        elemento con mayúscula inicial y minúscula opcional (H, He, Fe), subíndices enteros
        y paréntesis con multiplicador, por ejemplo Ca(OH)2. Los coeficientes que escribas
        se leen como tu propuesta a comprobar. Sin cargas iónicas ni estados (s), (l), (g),
        (ac) en esta versión.
      </p>
      <label>
        Ecuación
        <input
          value={entrada}
          maxLength={220}
          aria-describedby={error ? 'aec1058-error' : undefined}
          onChange={(e) => { setEntrada(e.target.value); setSucio(true); }}
          onKeyDown={(e) => { if (e.key === 'Enter') ejecutar(entrada, 'balancear'); }}
        />
      </label>
      <div className="fila">
        <button type="button" style={boton44} onClick={() => ejecutar(entrada, 'comprobar')}>
          Comprobar mi propuesta
        </button>
        <button type="button" style={boton44} onClick={() => ejecutar(entrada, 'balancear')}>
          Balancear
        </button>
        <button
          type="button" style={boton44}
          onClick={() => { setEntrada(EJEMPLO); ejecutar(EJEMPLO, 'balancear'); }}
        >
          Reiniciar
        </button>
      </div>
      {error && (
        <p role="alert" id="aec1058-error">
          ⚠ {error} Se conserva la última salida válida.
        </p>
      )}
      {sucio && !error && (
        <p>Hay cambios sin calcular: el resultado corresponde a la ecuación anterior.</p>
      )}
      <section aria-live="polite">
        <h2>{modo === 'comprobar' ? 'Comprobación de tu propuesta' : 'Ecuación balanceada'}</h2>
        {modo === 'comprobar' ? (
          <p>
            {resultado.propuestaBalanceada
              ? resultado.propuestaEsMinima
                ? '✓ Tu propuesta ya balancea con los coeficientes mínimos.'
                : `✓ Tu propuesta balancea, pero es un múltiplo (${resultado.factorPropuesta}×) de los coeficientes mínimos.`
              : '✗ Tu propuesta todavía no balancea: revisa en la tabla qué elementos difieren.'}{' '}
            Coeficientes mínimos: {resultado.ecuacionBalanceada}
          </p>
        ) : (
          <p><strong>{resultado.ecuacionBalanceada}</strong></p>
        )}
        <p>{resultado.interpretacion}</p>
      </section>
      <div className="tabla" tabIndex={0} aria-label="Tabla de conteo de átomos con desplazamiento horizontal">
        <table>
          <caption>Átomos por elemento: tu propuesta (antes) y tras balancear (después)</caption>
          <thead>
            <tr>
              <th scope="col">Elemento</th>
              <th scope="col">Antes: reactivos</th>
              <th scope="col">Antes: productos</th>
              <th scope="col">Antes: ¿igual?</th>
              <th scope="col">Después: reactivos</th>
              <th scope="col">Después: productos</th>
              <th scope="col">Después: ¿igual?</th>
            </tr>
          </thead>
          <tbody>
            {resultado.conteos.map((c) => (
              <tr key={c.elemento}>
                <th scope="row">{c.elemento}</th>
                <td>{c.propuestaReactivos}</td>
                <td>{c.propuestaProductos}</td>
                <td>{c.propuestaReactivos === c.propuestaProductos ? '✓ igual' : '✗ difieren'}</td>
                <td>{c.finalReactivos}</td>
                <td>{c.finalProductos}</td>
                <td>{c.finalReactivos === c.finalProductos ? '✓ igual' : '✗ difieren'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
