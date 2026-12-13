import { useState } from 'react';
import { MAX_COMPUERTAS, TIPOS, evaluarCircuito } from './modelo';
import type { Bit, Compuerta, Fuente, Resultado, TipoCompuerta } from './modelo';

interface Entrada {
  compuertas: Compuerta[];
  salida: string;
  entradas: Record<'A' | 'B' | 'C', Bit>;
}

const INICIAL: Entrada = {
  compuertas: [
    { tipo: 'AND', entrada1: 'A', entrada2: 'B' },
    { tipo: 'NOT', entrada1: 'C', entrada2: 'sin-conectar' },
    { tipo: 'XOR', entrada1: 'G1', entrada2: 'G2' },
  ],
  salida: 'G3',
  entradas: { A: 1, B: 1, C: 0 },
};

function calcular(e: Entrada): Resultado {
  return evaluarCircuito(e.compuertas, e.salida, e.entradas);
}

export default function LaboratorioCompuertas() {
  const [entrada, setEntrada] = useState<Entrada>(INICIAL);
  const [resultado, setResultado] = useState<Resultado>(() => calcular(INICIAL));
  const [error, setError] = useState('');
  const [historial, setHistorial] = useState<string[]>([
    'Inicio: A=1, B=1, C=0 → F=0.',
  ]);

  function aplicar(nueva: Entrada, registro?: string) {
    setEntrada(nueva);
    try {
      const nuevo = calcular(nueva);
      setResultado(nuevo);
      setError('');
      if (registro) {
        setHistorial((h) =>
          [`${registro} → F=${nuevo.salida}.`, ...h].slice(0, 8),
        );
      }
    } catch (e) {
      // Se conserva la última salida/tabla válida, marcada como anterior.
      setError(e instanceof Error ? e.message : 'Circuito no válido.');
    }
  }

  function conmutar(letra: 'A' | 'B' | 'C') {
    const entradas = {
      ...entrada.entradas,
      [letra]: (entrada.entradas[letra] === 1 ? 0 : 1) as Bit,
    };
    aplicar(
      { ...entrada, entradas },
      `Entradas A=${entradas.A}, B=${entradas.B}, C=${entradas.C}`,
    );
  }

  function editarCompuerta(i: number, campo: keyof Compuerta, valor: string) {
    aplicar({
      ...entrada,
      compuertas: entrada.compuertas.map((compuerta, j) =>
        j === i ? { ...compuerta, [campo]: valor } : compuerta,
      ),
    });
  }

  function anadirCompuerta() {
    if (entrada.compuertas.length >= MAX_COMPUERTAS) {
      setError(
        `Límite alcanzado: máximo ${MAX_COMPUERTAS} compuertas en esta herramienta; elimina alguna antes de añadir otra.`,
      );
      return;
    }
    aplicar({
      ...entrada,
      compuertas: [
        ...entrada.compuertas,
        { tipo: 'AND', entrada1: 'A', entrada2: 'B' },
      ],
    });
  }

  function eliminarCompuerta(i: number) {
    const remapear = (fuente: Fuente): Fuente => {
      if (!fuente.startsWith('G')) return fuente;
      const n = Number(fuente.slice(1)) - 1;
      if (n === i) return 'sin-conectar';
      return n > i ? (`G${n}` as Fuente) : fuente;
    };
    const salidaIndice = Number(entrada.salida.slice(1)) - 1;
    aplicar({
      compuertas: entrada.compuertas
        .filter((_, j) => j !== i)
        .map((compuerta) => ({
          ...compuerta,
          entrada1: remapear(compuerta.entrada1),
          entrada2: remapear(compuerta.entrada2),
        })),
      salida:
        salidaIndice === i
          ? 'sin-asignar'
          : salidaIndice > i
            ? `G${salidaIndice}`
            : entrada.salida,
      entradas: entrada.entradas,
    });
  }

  function reiniciar() {
    setEntrada(INICIAL);
    setResultado(calcular(INICIAL));
    setError('');
    setHistorial(['Inicio: A=1, B=1, C=0 → F=0.']);
  }

  const fuentes: { valor: Fuente; etiqueta: string }[] = [
    { valor: 'sin-conectar', etiqueta: 'sin conectar' },
    { valor: 'A', etiqueta: 'entrada A' },
    { valor: 'B', etiqueta: 'entrada B' },
    { valor: 'C', etiqueta: 'entrada C' },
    ...entrada.compuertas.map((compuerta, i) => ({
      valor: `G${i + 1}` as Fuente,
      etiqueta: `salida de G${i + 1} (${compuerta.tipo})`,
    })),
  ];

  return (
    <>
      <h1>Laboratorio de compuertas virtuales: conectar y probar entradas</h1>
      <p>
        Arma un circuito combinacional de hasta {MAX_COMPUERTAS} compuertas en dos niveles con
        selectores (sin arrastrar cables ni código libre), conmuta las entradas A, B y C, y lee
        la salida F explicada en texto junto a su tabla de verdad completa. La tabla es la fuente
        de verdad; el diagrama en texto solo resume las conexiones.
      </p>

      <div className="fila" role="group" aria-label="Entradas conmutables">
        {(['A', 'B', 'C'] as const).map((letra) => (
          <button
            key={letra}
            aria-pressed={entrada.entradas[letra] === 1}
            onClick={() => conmutar(letra)}
            style={{ minHeight: '2.75rem', minWidth: '7rem' }}
          >
            Entrada {letra} = {entrada.entradas[letra]} (conmutar)
          </button>
        ))}
        <label>
          Salida F la produce
          <select
            value={entrada.salida}
            onChange={(e) => aplicar({ ...entrada, salida: e.target.value })}
          >
            <option value="sin-asignar">sin asignar</option>
            {entrada.compuertas.map((compuerta, i) => (
              <option key={i} value={`G${i + 1}`}>
                G{i + 1} ({compuerta.tipo})
              </option>
            ))}
          </select>
        </label>
      </div>

      {entrada.compuertas.map((compuerta, i) => (
        <fieldset key={i}>
          <legend>
            Compuerta G{i + 1} ({compuerta.tipo})
            {entrada.salida === `G${i + 1}` ? ' — produce la salida F' : ''}
          </legend>
          <div className="fila">
            <label>
              Tipo de compuerta
              <select
                value={compuerta.tipo}
                onChange={(e) => editarCompuerta(i, 'tipo', e.target.value as TipoCompuerta)}
              >
                {TIPOS.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {tipo}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Terminal 1 de G{i + 1}
              <select
                value={compuerta.entrada1}
                onChange={(e) => editarCompuerta(i, 'entrada1', e.target.value as Fuente)}
              >
                {fuentes.map((fuente) => (
                  <option key={fuente.valor} value={fuente.valor}>
                    {fuente.etiqueta}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Terminal 2 de G{i + 1}
              {compuerta.tipo === 'NOT' ? ' (NOT solo usa el terminal 1)' : ''}
              <select
                value={compuerta.entrada2}
                onChange={(e) => editarCompuerta(i, 'entrada2', e.target.value as Fuente)}
              >
                {fuentes.map((fuente) => (
                  <option key={fuente.valor} value={fuente.valor}>
                    {fuente.etiqueta}
                  </option>
                ))}
              </select>
            </label>
            <button onClick={() => eliminarCompuerta(i)}>Eliminar compuerta G{i + 1}</button>
          </div>
        </fieldset>
      ))}
      <div className="fila" role="group" aria-label="Controles del circuito">
        <button onClick={anadirCompuerta} style={{ minHeight: '2.75rem' }}>
          Añadir compuerta
        </button>
        <button onClick={reiniciar} style={{ minHeight: '2.75rem' }}>
          Reiniciar
        </button>
      </div>
      <p>
        <small>
          {entrada.compuertas.length} de {MAX_COMPUERTAS} compuertas. Una compuerta alimentada
          por sí misma sería lógica secuencial y se rechaza.
        </small>
      </p>

      {error && (
        <p role="alert">
          {error} Se conserva la última salida válida (anterior), que no refleja la edición
          actual.
        </p>
      )}

      <section aria-live="polite">
        <h2>Salida{error ? ' (anterior, válida)' : ''}</h2>
        <p>
          Con A={entrada.entradas.A}, B={entrada.entradas.B}, C={entrada.entradas.C}:{' '}
          {resultado.explicacion}
        </p>
        <p>Diagrama en texto:</p>
        <ul>
          {entrada.compuertas.map((compuerta, i) => (
            <li key={i}>
              G{i + 1} = {compuerta.tipo}({compuerta.entrada1}
              {compuerta.tipo === 'NOT' ? '' : `, ${compuerta.entrada2}`})
              {entrada.salida === `G${i + 1}` ? ' = F (salida)' : ''}
            </li>
          ))}
        </ul>
      </section>

      <div className="tabla">
        <table>
          <caption>
            Tabla de verdad completa (8 combinaciones); la fila de las entradas actuales va
            marcada con texto
          </caption>
          <thead>
            <tr>
              <th scope="col">A</th>
              <th scope="col">B</th>
              <th scope="col">C</th>
              <th scope="col">F</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {resultado.tabla.map((fila) => {
              const actual =
                fila.a === entrada.entradas.A &&
                fila.b === entrada.entradas.B &&
                fila.c === entrada.entradas.C;
              return (
                <tr key={`${fila.a}${fila.b}${fila.c}`} aria-current={actual ? 'step' : undefined}>
                  <th scope="row">{fila.a}</th>
                  <td>{fila.b}</td>
                  <td>{fila.c}</td>
                  <td>{fila.f}</td>
                  <td>{actual ? '▶ fila actual' : ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section>
        <h2>Historial breve de entradas</h2>
        <ul>
          {historial.map((registro, i) => (
            <li key={`${registro}-${i}`}>{registro}</li>
          ))}
        </ul>
      </section>
    </>
  );
}
