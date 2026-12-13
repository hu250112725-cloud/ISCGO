import { useRef, useState } from 'react';
import { analizarComparacion, analizarUna } from './modelo';
import type { AnalisisComparacion, AnalisisUna } from './modelo';

type Modo = 'una' | 'comparar';
type Resultado =
  | { modo: 'una'; datos: AnalisisUna }
  | { modo: 'comparar'; datos: AnalisisComparacion };

const EJEMPLOS: { nombre: string; modo: Modo; a: string; b: string }[] = [
  { nombre: 'Implicación', modo: 'comparar', a: 'p → q', b: '¬p ∨ q' },
  { nombre: 'De Morgan', modo: 'comparar', a: '¬(p ∧ q)', b: '¬p ∨ ¬q' },
  { nombre: 'No equivalentes', modo: 'comparar', a: 'p ∧ q', b: 'p ∨ q' },
  { nombre: 'Tautología', modo: 'una', a: 'p ∨ ¬p', b: '¬p ∨ q' },
  { nombre: 'Contradicción', modo: 'una', a: 'p ∧ ¬p', b: '¬p ∨ q' },
];

const INSERCIONES: [string, string][] = [
  ['¬', 'Insertar negación'], ['∧', 'Insertar conjunción (y)'],
  ['∨', 'Insertar disyunción (o)'], ['→', 'Insertar implicación'],
  ['↔', 'Insertar bicondicional'], ['⊕', 'Insertar o exclusivo'],
  ['(', 'Insertar paréntesis de apertura'], [')', 'Insertar paréntesis de cierre'],
  ['p', 'Insertar variable p'], ['q', 'Insertar variable q'],
  ['r', 'Insertar variable r'], ['s', 'Insertar variable s'],
];

const vf = (v: boolean) => (v ? 'V' : 'F');
const boton44 = { minWidth: '2.75rem', minHeight: '2.75rem' } as const;

export default function TablasVerdad() {
  const [modo, setModo] = useState<Modo>('comparar');
  const [textoA, setTextoA] = useState('p → q');
  const [textoB, setTextoB] = useState('¬p ∨ q');
  const [mostrarPasos, setMostrarPasos] = useState(false);
  const [error, setError] = useState('');
  const [sucio, setSucio] = useState(false);
  const [resultado, setResultado] = useState<Resultado>(() => ({
    modo: 'comparar',
    datos: analizarComparacion('p → q', '¬p ∨ q'),
  }));
  const refA = useRef<HTMLInputElement>(null);
  const refB = useRef<HTMLInputElement>(null);

  function calcular(m: Modo, a: string, b: string) {
    try {
      setResultado(
        m === 'una'
          ? { modo: 'una', datos: analizarUna(a) }
          : { modo: 'comparar', datos: analizarComparacion(a, b) },
      );
      setError('');
      setSucio(false);
    } catch (e) {
      // Se conserva la última tabla válida en pantalla.
      setError(e instanceof Error ? e.message : 'Expresión no válida.');
    }
  }

  function aplicarEjemplo(ej: (typeof EJEMPLOS)[number]) {
    setModo(ej.modo);
    setTextoA(ej.a);
    setTextoB(ej.b);
    calcular(ej.modo, ej.a, ej.b);
  }

  function reiniciar() {
    aplicarEjemplo(EJEMPLOS[0]);
    setMostrarPasos(false);
  }

  function insertar(cual: 'a' | 'b', simbolo: string) {
    const ref = cual === 'a' ? refA : refB;
    const texto = cual === 'a' ? textoA : textoB;
    const pos = ref.current?.selectionStart ?? texto.length;
    const nuevo = texto.slice(0, pos) + simbolo + texto.slice(pos);
    if (cual === 'a') setTextoA(nuevo); else setTextoB(nuevo);
    setSucio(true);
    requestAnimationFrame(() => {
      ref.current?.focus();
      ref.current?.setSelectionRange(pos + simbolo.length, pos + simbolo.length);
    });
  }

  function campo(cual: 'a' | 'b', etiqueta: string, texto: string, ref: typeof refA) {
    return (
      <div>
        <label>
          {etiqueta}
          <input
            ref={ref}
            value={texto}
            maxLength={120}
            aria-describedby={error ? 'aef1041-error' : undefined}
            onChange={(e) => {
              if (cual === 'a') setTextoA(e.target.value); else setTextoB(e.target.value);
              setSucio(true);
            }}
            onKeyDown={(e) => { if (e.key === 'Enter') calcular(modo, textoA, textoB); }}
          />
        </label>
        <div className="fila" role="group" aria-label={`Insertar símbolos en ${etiqueta}`}>
          {INSERCIONES.map(([simbolo, nombre]) => (
            <button
              key={simbolo}
              type="button"
              style={boton44}
              aria-label={`${nombre} en ${etiqueta}`}
              onClick={() => insertar(cual, simbolo)}
            >
              {simbolo}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const datos = resultado.datos;

  return (
    <>
      <h1>Generador de tablas de verdad y detector de equivalencias</h1>
      <p>
        Escribe una expresión con variables p, q, r, s y operadores ¬ ∧ ∨ → ↔ ⊕ (también
        valen ~, !, &amp;, |, ^, -&gt; y &lt;-&gt;), obtén su tabla fila por fila y comprueba
        si dos expresiones son equivalentes. Ejemplo precargado: p → q frente a ¬p ∨ q.
      </p>
      <fieldset>
        <legend>Modo</legend>
        <label className="opcion">
          <input
            type="radio" name="aef1041-modo" checked={modo === 'una'}
            onChange={() => { setModo('una'); setSucio(true); }}
          />{' '}
          Una expresión
        </label>
        <label className="opcion">
          <input
            type="radio" name="aef1041-modo" checked={modo === 'comparar'}
            onChange={() => { setModo('comparar'); setSucio(true); }}
          />{' '}
          Comparar dos expresiones
        </label>
      </fieldset>
      <div className="fila" role="group" aria-label="Ejemplos">
        {EJEMPLOS.map((ej) => (
          <button key={ej.nombre} type="button" style={boton44} onClick={() => aplicarEjemplo(ej)}>
            {ej.nombre}
          </button>
        ))}
      </div>
      {campo('a', 'Expresión A', textoA, refA)}
      {modo === 'comparar' && campo('b', 'Expresión B', textoB, refB)}
      {modo === 'comparar' && (
        <label className="opcion">
          <input
            type="checkbox" checked={mostrarPasos}
            onChange={(e) => setMostrarPasos(e.target.checked)}
          />{' '}
          Mostrar pasos (subexpresiones de A y de B)
        </label>
      )}
      <div className="fila">
        <button type="button" style={boton44} onClick={() => calcular(modo, textoA, textoB)}>
          Calcular
        </button>
        <button type="button" style={boton44} onClick={reiniciar}>Reiniciar</button>
      </div>
      {error && (
        <p role="alert" id="aef1041-error">
          ⚠ {error} Se conserva la última tabla válida.
        </p>
      )}
      {sucio && !error && (
        <p>Hay cambios sin calcular: la tabla corresponde a la expresión anterior.</p>
      )}
      <section aria-live="polite">
        <h2>Veredicto</h2>
        <p>{datos.resumen}</p>
        {resultado.modo === 'comparar' && (
          <p>
            Clasificación: A es {resultado.datos.clasificacionA.tipo} (
            {resultado.datos.clasificacionA.verdaderas} de {resultado.datos.clasificacionA.total}{' '}
            filas verdaderas); B es {resultado.datos.clasificacionB.tipo} (
            {resultado.datos.clasificacionB.verdaderas} de {resultado.datos.clasificacionB.total}).
          </p>
        )}
      </section>
      <p>Desliza horizontalmente para ver toda la tabla si no cabe en la pantalla.</p>
      <div className="tabla" tabIndex={0} aria-label="Tabla de verdad con desplazamiento horizontal">
        <table>
          <caption>
            {resultado.modo === 'una'
              ? `Tabla de verdad de ${resultado.datos.expresion}. ${resultado.datos.resumen}`
              : `Comparación de ${resultado.datos.expresionA} con ${resultado.datos.expresionB}. ${resultado.datos.resumen}`}
          </caption>
          <thead>
            <tr>
              {datos.variables.map((v) => <th key={v} scope="col">{v}</th>)}
              {resultado.modo === 'una' &&
                resultado.datos.subexpresiones.slice(0, -1).map((s) => (
                  <th key={s} scope="col">{s}</th>
                ))}
              {resultado.modo === 'comparar' && mostrarPasos &&
                resultado.datos.subexpresionesA.slice(0, -1).map((s) => (
                  <th key={`a-${s}`} scope="col">A: {s}</th>
                ))}
              {resultado.modo === 'comparar' && (
                <th scope="col">Resultado A: {resultado.datos.expresionA}</th>
              )}
              {resultado.modo === 'comparar' && mostrarPasos &&
                resultado.datos.subexpresionesB.slice(0, -1).map((s) => (
                  <th key={`b-${s}`} scope="col">B: {s}</th>
                ))}
              {resultado.modo === 'comparar' && (
                <>
                  <th scope="col">Resultado B: {resultado.datos.expresionB}</th>
                  <th scope="col">¿Coinciden?</th>
                </>
              )}
              {resultado.modo === 'una' && (
                <th scope="col">Resultado: {resultado.datos.expresion}</th>
              )}
            </tr>
          </thead>
          <tbody>
            {resultado.modo === 'una'
              ? resultado.datos.filas.map((fila, i) => (
                  <tr key={i}>
                    {resultado.datos.variables.map((v) => <td key={v}>{vf(fila.valores[v])}</td>)}
                    {fila.pasos.slice(0, -1).map((p, j) => <td key={j}>{vf(p)}</td>)}
                    <td><strong>{vf(fila.resultado)}</strong></td>
                  </tr>
                ))
              : resultado.datos.filas.map((fila, i) => (
                  <tr key={i}>
                    {resultado.datos.variables.map((v) => <td key={v}>{vf(fila.valores[v])}</td>)}
                    {mostrarPasos && fila.pasosA.slice(0, -1).map((p, j) => <td key={`a${j}`}>{vf(p)}</td>)}
                    <td><strong>{vf(fila.a)}</strong></td>
                    {mostrarPasos && fila.pasosB.slice(0, -1).map((p, j) => <td key={`b${j}`}>{vf(p)}</td>)}
                    <td><strong>{vf(fila.b)}</strong></td>
                    <td>
                      {fila.coinciden ? '✓ Sí' : '✗ No'}
                      {i === resultado.datos.contraejemplo ? ' ▶ contraejemplo' : ''}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      <details>
        <summary>¿Cómo se lee mi expresión?</summary>
        <p>
          Precedencia de mayor a menor: ¬, ∧, ⊕, ∨, →, ↔. Así, ¬p∧q = (¬p)∧q y
          p∨q∧r = p∨(q∧r). La implicación asocia a la derecha: p→q→r = p→(q→r). Ante la
          duda, usa paréntesis.
        </p>
        <p>
          Definiciones: p→q solo es falsa con p=V, q=F; p⊕q es verdadera cuando exactamente
          una es verdadera; p↔q, cuando ambas coinciden. V = verdadero, F = falso.
        </p>
      </details>
    </>
  );
}
