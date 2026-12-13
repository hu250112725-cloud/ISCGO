import { useState } from 'react';
import {
  PROGRAMAS,
  analizarPrograma,
  ejecutarTodo,
  estadoInicial,
  paso,
  programaSuma,
  validarCeldaMemoria,
} from './modelo';
import type { EstadoMaquina, Instruccion } from './modelo';

function hex(v: number): string {
  return `0x${v.toString(16).toUpperCase().padStart(4, '0')}`;
}

export default function RastreadorRegistros() {
  const inicial = PROGRAMAS[0];
  const [programaId, setProgramaId] = useState(inicial.id);
  const [texto, setTexto] = useState(inicial.texto);
  const [programa, setPrograma] = useState<Instruccion[]>(() => analizarPrograma(inicial.texto));
  const [estado, setEstado] = useState<EstadoMaquina>(() =>
    estadoInicial(inicial.memoriaInicial, inicial.puertoEntrada),
  );
  const [memoriaExtra, setMemoriaExtra] = useState<Record<number, number>>({});
  const [error, setError] = useState('');
  const [repeticiones, setRepeticiones] = useState('5');
  const [dirMemoria, setDirMemoria] = useState('100');
  const [valorMemoria, setValorMemoria] = useState('42');
  const precargado = PROGRAMAS.find((p) => p.id === programaId) ?? inicial;
  const memoriaRelevante = Object.entries(estado.memoria)
    .map(([d, v]) => [Number(d), v] as const)
    .sort((x, y) => x[0] - y[0]);

  function cargar(id: string, textoNuevo: string, extra: Record<number, number>) {
    const p = PROGRAMAS.find((x) => x.id === id) ?? inicial;
    setProgramaId(id);
    setTexto(textoNuevo);
    setPrograma(analizarPrograma(textoNuevo));
    setMemoriaExtra(extra);
    setEstado(estadoInicial({ ...p.memoriaInicial, ...extra }, p.puertoEntrada));
    setError('');
  }

  function actuar(fn: () => EstadoMaquina) {
    try {
      setEstado(fn());
      setError('');
    } catch (e) {
      // Se conserva el último estado válido.
      setError(e instanceof Error ? e.message : 'Operación no válida.');
    }
  }

  function aplicarEditor() {
    try {
      const nuevo = analizarPrograma(texto);
      setPrograma(nuevo);
      setEstado(
        estadoInicial({ ...precargado.memoriaInicial, ...memoriaExtra }, precargado.puertoEntrada),
      );
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Programa no válido.');
    }
  }

  function aplicarRepeticiones() {
    const n = Number(repeticiones);
    if (!Number.isInteger(n) || n < 1 || n > 50) {
      setError('Las repeticiones (CX inicial) deben ser un entero entre 1 y 50. Se conserva el último estado válido.');
      return;
    }
    cargar('suma', programaSuma(n), memoriaExtra);
  }

  function aplicarMemoriaInicial() {
    try {
      const { direccion, valor } = validarCeldaMemoria(dirMemoria, valorMemoria);
      cargar(programaId, texto, { ...memoriaExtra, [direccion]: valor });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Celda de memoria no válida.');
    }
  }

  return (
    <>
      <h1>Rastreador de registros en una máquina abstracta tipo 8086</h1>
      <p>
        Subconjunto abstracto de 16 bits: AX, BX, CX, DX, SP, IP, banderas ZF/SF/CF, memoria por
        palabras, pila y puertos simulados. Repertorio cerrado interpretado con parser propio, sin
        equivalencia afirmada con x86-64 ni ARM. Límite de 500 pasos por ejecución.
      </p>
      <div className="fila">
        <label style={{ minWidth: 0, maxWidth: '100%' }}>
          Programa precargado
          <select
          style={{ width: '100%', minWidth: 0 }}
            value={programaId}
            onChange={(e) => {
              const p = PROGRAMAS.find((x) => x.id === e.target.value) ?? inicial;
              cargar(p.id, p.texto, {});
            }}
          >
            {PROGRAMAS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.titulo}
              </option>
            ))}
          </select>
        </label>
        {programaId === 'suma' && (
          <>
            <label>
              Repeticiones: CX inicial (1–50)
              <input
                inputMode="numeric"
                value={repeticiones}
                onChange={(e) => setRepeticiones(e.target.value)}
              />
            </label>
            <button onClick={aplicarRepeticiones}>Aplicar CX y reiniciar</button>
          </>
        )}
      </div>
      <p>{precargado.nota}</p>
      <div className="fila" role="group" aria-label="Controles de ejecución">
        <button onClick={() => actuar(() => paso(estado, programa))} disabled={estado.detenido}>
          Paso
        </button>
        <button onClick={() => actuar(() => ejecutarTodo(estado, programa))} disabled={estado.detenido}>
          Ejecutar hasta HLT
        </button>
        <button onClick={() => cargar(programaId, precargado.texto, {})}>Reiniciar</button>
      </div>
      {error && <p role="alert">{error} Se conserva el último estado válido.</p>}
      <p aria-live="polite">{estado.mensaje}</p>
      <ol aria-label="Programa">
        {programa.map((instr, i) => (
          <li key={i} aria-current={i === estado.ip && !estado.detenido ? 'step' : undefined}>
            <code>
              {i}: {instr.texto}
            </code>
            {i === estado.ip && !estado.detenido ? ' ▶ instrucción actual' : ''}
          </li>
        ))}
      </ol>
      <div className="tabla">
        <table>
          <caption>Registros y banderas (decimal y hexadecimal)</caption>
          <thead>
            <tr>
              <th scope="col">Elemento</th>
              <th scope="col">Valor</th>
            </tr>
          </thead>
          <tbody>
            {(['AX', 'BX', 'CX', 'DX'] as const).map((r) => (
              <tr key={r}>
                <th scope="row">{r}</th>
                <td>
                  {estado.registros[r]} ({hex(estado.registros[r])})
                </td>
              </tr>
            ))}
            <tr><th scope="row">SP</th><td>{estado.sp} ({hex(estado.sp)})</td></tr>
            <tr><th scope="row">IP</th><td>{estado.ip}</td></tr>
            <tr><th scope="row">ZF / SF / CF</th><td>{estado.zf} / {estado.sf} / {estado.cf}</td></tr>
            <tr><th scope="row">Pasos</th><td>{estado.pasos}</td></tr>
          </tbody>
        </table>
      </div>
      <div className="tabla">
        <table>
          <caption>Pila, memoria relevante, puertos y salida</caption>
          <tbody>
            <tr>
              <th scope="row">Pila (tope al final)</th>
              <td>{estado.pila.length ? estado.pila.join(', ') : 'vacía'}</td>
            </tr>
            <tr>
              <th scope="row">Memoria con valores</th>
              <td>
                {memoriaRelevante.length
                  ? memoriaRelevante.map(([d, v]) => `[${d}] = ${v}`).join('; ')
                  : 'toda en cero'}
              </td>
            </tr>
            <tr>
              <th scope="row">Puertos de entrada / salida</th>
              <td>
                entrada{' '}
                {Object.entries(estado.puertoEntrada).map(([p, v]) => `${p}: ${v}`).join(', ') || '—'}
                {' · '}salida{' '}
                {Object.entries(estado.puertoSalida).map(([p, v]) => `${p}: ${v}`).join(', ') || '—'}
              </td>
            </tr>
            <tr>
              <th scope="row">Salida de texto simulada</th>
              <td>{estado.salida === '' ? '(sin salida)' : estado.salida}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>Editor acotado</h2>
      <label>
        Programa (solo el repertorio declarado; etiquetas para saltos y CALL)
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={8} />
      </label>
      <div className="fila">
        <button onClick={aplicarEditor}>Aplicar programa y reiniciar</button>
        <label>
          Dirección de memoria inicial (0–65535)
          <input value={dirMemoria} onChange={(e) => setDirMemoria(e.target.value)} />
        </label>
        <label>
          Valor inicial (0–65535)
          <input value={valorMemoria} onChange={(e) => setValorMemoria(e.target.value)} />
        </label>
        <button onClick={aplicarMemoriaInicial}>Fijar memoria inicial y reiniciar</button>
      </div>
    </>
  );
}
