import { useState } from 'react';
import { EJEMPLO, calcular, generarPregunta, revisarRespuesta } from './modelo';
import type { ResultadoIpv4 } from './modelo';

export default function PracticaIpv4() {
  const [ip, setIp] = useState(EJEMPLO.ip);
  const [prefijo, setPrefijo] = useState(EJEMPLO.prefijoOMascara);
  const [subredes, setSubredes] = useState(EJEMPLO.subredes);
  const [hosts, setHosts] = useState(EJEMPLO.hosts);
  const [error, setError] = useState('');
  const [resultado, setResultado] = useState<ResultadoIpv4>(() => calcular(EJEMPLO));
  const [indicePregunta, setIndicePregunta] = useState(0);
  const [respuesta, setRespuesta] = useState('');
  const [veredicto, setVeredicto] = useState('');
  const pregunta = generarPregunta(resultado, indicePregunta);

  function recalcular(nuevaIp: string, nuevoPrefijo: string, nuevasSubredes: string, nuevosHosts: string) {
    try {
      setResultado(
        calcular({ ip: nuevaIp, prefijoOMascara: nuevoPrefijo, subredes: nuevasSubredes, hosts: nuevosHosts }),
      );
      setError('');
      setVeredicto('');
    } catch (e) {
      // Se conserva la última salida válida.
      setError(e instanceof Error ? e.message : 'Entrada no válida.');
    }
  }

  function reiniciar() {
    setIp(EJEMPLO.ip);
    setPrefijo(EJEMPLO.prefijoOMascara);
    setSubredes(EJEMPLO.subredes);
    setHosts(EJEMPLO.hosts);
    setResultado(calcular(EJEMPLO));
    setError('');
    setRespuesta('');
    setVeredicto('');
    setIndicePregunta(0);
  }

  function comprobar() {
    setVeredicto(
      revisarRespuesta(pregunta, respuesta)
        ? `✓ Correcto. ${pregunta.explicacion}`
        : `Todavía no: la respuesta es ${pregunta.respuesta}. ${pregunta.explicacion}`,
    );
  }

  return (
    <>
      <h1>Práctica de direccionamiento IPv4 en redes ficticias</h1>
      <p>
        Ejemplo precargado con la red de documentación RFC 5737 198.51.100.0/24 dividida en 4
        subredes /26 (62 hosts utilizables por subred). En una LAN real interna se usarían bloques
        privados RFC 1918; aquí solo se practica con redes ficticias, sin escanear nada.
      </p>
      <div className="fila">
        <label>
          Dirección IPv4 ficticia
          <input
            value={ip}
            onChange={(e) => {
              setIp(e.target.value);
              recalcular(e.target.value, prefijo, subredes, hosts);
            }}
          />
        </label>
        <label>
          Prefijo (0–32) o máscara punteada
          <input
            value={prefijo}
            onChange={(e) => {
              setPrefijo(e.target.value);
              recalcular(ip, e.target.value, subredes, hosts);
            }}
          />
        </label>
        <label>
          Subredes deseadas
          <input
            inputMode="numeric"
            value={subredes}
            onChange={(e) => {
              setSubredes(e.target.value);
              recalcular(ip, prefijo, e.target.value, hosts);
            }}
          />
        </label>
        <label>
          O hosts por subred (opcional, manda sobre subredes)
          <input
            inputMode="numeric"
            value={hosts}
            onChange={(e) => {
              setHosts(e.target.value);
              recalcular(ip, prefijo, subredes, e.target.value);
            }}
            placeholder="Opcional"
          />
        </label>
        <button onClick={reiniciar}>Reiniciar</button>
      </div>
      {error && <p role="alert">{error} Se conserva la última salida válida.</p>}
      <section aria-live="polite">
        <h2>Resultado</h2>
        <p>{resultado.interpretacion}</p>
        {resultado.notaLimite && <p>{resultado.notaLimite}</p>}
        <div className="tabla">
          <table>
            <caption>Datos de {resultado.ip}/{resultado.prefijo}</caption>
            <tbody>
              <tr><th scope="row">Dirección de red</th><td>{resultado.red}</td></tr>
              <tr><th scope="row">Broadcast</th><td>{resultado.broadcast}</td></tr>
              <tr>
                <th scope="row">Rango utilizable</th>
                <td>
                  {resultado.primeraUtilizable
                    ? `${resultado.primeraUtilizable} – ${resultado.ultimaUtilizable}`
                    : 'sin utilizables en el modelo clásico'}
                </td>
              </tr>
              <tr><th scope="row">Direcciones totales / utilizables</th><td>{resultado.total} / {resultado.utilizables}</td></tr>
              <tr><th scope="row">Máscara / wildcard</th><td>{resultado.mascara} / {resultado.wildcard}</td></tr>
              <tr><th scope="row">Tipo de la IP dada</th><td>{resultado.tipoIp}</td></tr>
            </tbody>
          </table>
        </div>
        <div className="tabla">
          <table>
            <caption>
              Subredes /{resultado.prefijoSubred} ({resultado.subredesTotales} en total
              {resultado.recortado ? `, se muestran las primeras ${resultado.subredes.length}` : ''})
            </caption>
            <thead>
              <tr>
                <th scope="col">Subred</th>
                <th scope="col">Red</th>
                <th scope="col">Broadcast</th>
                <th scope="col">Rango utilizable</th>
                <th scope="col">Hosts utilizables</th>
              </tr>
            </thead>
            <tbody>
              {resultado.subredes.map((s) => (
                <tr key={s.numero}>
                  <th scope="row">{s.numero}</th>
                  <td>{s.red}/{s.prefijo}</td>
                  <td>{s.broadcast}</td>
                  <td>
                    {s.primeraUtilizable
                      ? `${s.primeraUtilizable} – ${s.ultimaUtilizable}`
                      : 'sin utilizables (modelo clásico)'}
                  </td>
                  <td>{s.utilizables}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {resultado.recortado && (
          <p>Aviso: la tabla se recorta a 64 filas; el total real de subredes es {resultado.subredesTotales}.</p>
        )}
      </section>
      <section>
        <h2>Modo práctica</h2>
        <p>{pregunta.texto}</p>
        <div className="fila">
          <label>
            Tu respuesta
            <input value={respuesta} onChange={(e) => setRespuesta(e.target.value)} />
          </label>
          <button onClick={comprobar}>Comprobar</button>
          <button
            onClick={() => {
              setIndicePregunta(indicePregunta + 1);
              setRespuesta('');
              setVeredicto('');
            }}
          >
            Otra pregunta
          </button>
        </div>
        {veredicto && <p aria-live="polite">{veredicto}</p>}
      </section>
    </>
  );
}
