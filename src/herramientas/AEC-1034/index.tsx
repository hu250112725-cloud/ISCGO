import { useState } from 'react';
import { ErrorCampo, comparar, formatear, valorEn } from './modelo';
import type { Resultado } from './modelo';

interface TextosOnda {
  amplitud: string;
  frecuencia: string;
  fase: string;
}

interface Entrada {
  a: TextosOnda;
  b: TextosOnda;
}

const INICIAL: Entrada = {
  a: { amplitud: '1', frecuencia: '1000', fase: '0' },
  b: { amplitud: '2', frecuencia: '2000', fase: '0' },
};

const CAMPOS: { campo: keyof TextosOnda; etiqueta: string }[] = [
  { campo: 'amplitud', etiqueta: 'Amplitud (V, entre 0.1 y 5)' },
  { campo: 'frecuencia', etiqueta: 'Frecuencia (Hz, entre 100 y 10 000)' },
  { campo: 'fase', etiqueta: 'Fase (°, entre −180 y 180)' },
];

export default function ComparadorOndas() {
  const [entrada, setEntrada] = useState<Entrada>(INICIAL);
  const [resultado, setResultado] = useState<Resultado>(() => comparar(INICIAL.a, INICIAL.b));
  const [error, setError] = useState('');
  const [campoError, setCampoError] = useState('');
  // Posición del instante elegido como fracción de la ventana (0 a 1000).
  const [posicion, setPosicion] = useState(125);

  function aplicar(nueva: Entrada) {
    setEntrada(nueva);
    try {
      setResultado(comparar(nueva.a, nueva.b));
      setError('');
      setCampoError('');
    } catch (e) {
      // Se conserva la última gráfica/tabla válida, marcada como anterior.
      setError(e instanceof Error ? e.message : 'Entrada no válida.');
      setCampoError(e instanceof ErrorCampo ? e.campo : '');
    }
  }

  function editar(onda: 'a' | 'b', campo: keyof TextosOnda, valor: string) {
    aplicar({ ...entrada, [onda]: { ...entrada[onda], [campo]: valor } });
  }

  function reiniciar() {
    setEntrada(INICIAL);
    setResultado(comparar(INICIAL.a, INICIAL.b));
    setError('');
    setCampoError('');
    setPosicion(125);
  }

  const tElegido = (resultado.ventanaMs * posicion) / 1000;
  const valorA = valorEn(resultado.ondaA, tElegido);
  const valorB = valorEn(resultado.ondaB, tElegido);

  const maxAmplitud = Math.max(resultado.ondaA.amplitud, resultado.ondaB.amplitud);
  const px = (tMs: number) => 35 + (tMs / resultado.ventanaMs) * 300;
  const py = (v: number) => 110 - (v / maxAmplitud) * 85;
  const muestreo = (onda: Resultado['ondaA']) =>
    Array.from({ length: 161 }, (_, i) => {
      const tMs = (resultado.ventanaMs * i) / 160;
      return `${px(tMs)},${py(valorEn(onda, tMs))}`;
    }).join(' ');

  return (
    <>
      <h1>Comparador de ondas</h1>
      <p>
        Compara dos ondas senoidales ajustando amplitud (V), frecuencia (Hz) y fase (°) de cada
        una. Supuesto declarado para la longitud de onda en el vacío: λ = c/f con c = 3×10⁸ m/s.
        Sin animación automática: el instante elegido se mueve solo con tu control.
      </p>

      {(['a', 'b'] as const).map((onda) => (
        <fieldset key={onda}>
          <legend>
            Onda {onda.toUpperCase()} ({onda === 'a' ? 'trazo continuo' : 'trazo discontinuo'})
          </legend>
          <div className="fila">
            {CAMPOS.map(({ campo, etiqueta }) => (
              <label key={campo}>
                {etiqueta}
                <input
                  inputMode="decimal"
                  value={entrada[onda][campo]}
                  aria-describedby={
                    campoError === `${onda.toUpperCase()}-${campo}` ? 'aec1034-error' : undefined
                  }
                  aria-invalid={
                    campoError === `${onda.toUpperCase()}-${campo}` || undefined
                  }
                  onChange={(e) => editar(onda, campo, e.target.value)}
                />
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      <div className="fila" role="group" aria-label="Atajos de exploración">
        <button
          onClick={() =>
            aplicar({ ...entrada, b: { ...entrada.b, frecuencia: entrada.a.frecuencia } })
          }
          style={{ minHeight: '2.75rem' }}
        >
          Igualar frecuencias
        </button>
        <button
          onClick={() => {
            const actual = Number(entrada.b.frecuencia.replace(',', '.'));
            aplicar({
              ...entrada,
              b: {
                ...entrada.b,
                frecuencia: Number.isFinite(actual) ? String(actual * 2) : entrada.b.frecuencia,
              },
            });
          }}
          style={{ minHeight: '2.75rem' }}
        >
          Duplicar frecuencia de B
        </button>
        <button onClick={reiniciar} style={{ minHeight: '2.75rem' }}>
          Reiniciar
        </button>
      </div>

      {error && (
        <p role="alert" id="aec1034-error">
          {error} Se conserva la última salida válida (anterior), que no refleja la edición
          actual.
        </p>
      )}
      {resultado.avisos.map((aviso) => (
        <p key={aviso}>{aviso}</p>
      ))}

      <label>
        Instante elegido t = {formatear(tElegido)} ms (ventana de {formatear(resultado.ventanaMs)}{' '}
        ms: dos periodos de la onda más lenta)
        <input
          type="range"
          min={0}
          max={1000}
          value={posicion}
          onChange={(e) => setPosicion(Number(e.target.value))}
          style={{ display: 'block', width: 'min(100%, 33rem)', minHeight: '2.75rem' }}
        />
      </label>
      <p aria-live="polite">
        En t = {formatear(tElegido)} ms: onda A (continua) vale {formatear(valorA)} V y onda B
        (discontinua) vale {formatear(valorB)} V. Periodos: T de A ={' '}
        {formatear(resultado.ondaA.periodoMs)} ms, T de B ={' '}
        {formatear(resultado.ondaB.periodoMs)} ms. Longitudes de onda en el vacío: λ de A ≈{' '}
        {formatear(resultado.ondaA.lambdaKm)} km, λ de B ≈{' '}
        {formatear(resultado.ondaB.lambdaKm)} km.
        {error ? ' (Salida anterior válida.)' : ''}
      </p>

      <svg
        viewBox="0 0 360 230"
        width="360"
        height="230"
        role="img"
        aria-label={`Gráfica de las dos ondas en una ventana de ${formatear(resultado.ventanaMs)} ms. A con trazo continuo, B con trazo discontinuo. La tabla siguiente trae los mismos datos.`}
        style={{ maxWidth: '100%', height: 'auto', background: 'white' }}
      >
        <line x1={px(0)} y1={py(0)} x2={px(resultado.ventanaMs)} y2={py(0)} stroke="#192b35" />
        <line x1={px(0)} y1={py(-maxAmplitud)} x2={px(0)} y2={py(maxAmplitud)} stroke="#192b35" />
        <polyline points={muestreo(resultado.ondaA)} fill="none" stroke="#005951" strokeWidth="2.5" />
        <polyline
          points={muestreo(resultado.ondaB)}
          fill="none"
          stroke="#be5600"
          strokeWidth="2.5"
          strokeDasharray="7 5"
        />
        <line
          x1={px(tElegido)}
          y1={py(-maxAmplitud)}
          x2={px(tElegido)}
          y2={py(maxAmplitud)}
          stroke="#192b35"
          strokeDasharray="3 3"
        />
        <circle cx={px(tElegido)} cy={py(valorA)} r="5" fill="#005951" />
        <circle cx={px(tElegido)} cy={py(valorB)} r="5" fill="#be5600" />
        <text x="40" y="20">
          A: trazo continuo
        </text>
        <text x="40" y="38">
          B: trazo discontinuo
        </text>
        <text x={Math.min(px(tElegido) + 6, 260)} y="215" fontSize="12">
          t = {formatear(tElegido)} ms
        </text>
        <text x={px(resultado.ventanaMs) - 55} y={py(0) - 8}>
          t (ms)
        </text>
      </svg>

      <div className="tabla">
        <table>
          <caption>
            Valores de cada onda en la ventana de {formatear(resultado.ventanaMs)} ms (fuente de
            verdad en texto)
          </caption>
          <thead>
            <tr>
              <th scope="col">t (ms)</th>
              <th scope="col">A(t) (V), continua</th>
              <th scope="col">B(t) (V), discontinua</th>
            </tr>
          </thead>
          <tbody>
            {resultado.filas.map((fila) => (
              <tr key={fila.tMs}>
                <th scope="row">{formatear(fila.tMs)}</th>
                <td>{formatear(fila.a)}</td>
                <td>{formatear(fila.b)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section aria-live="polite">
        <h2>Interpretación{error ? ' (anterior, válida)' : ''}</h2>
        {resultado.interpretacion.map((frase) => (
          <p key={frase}>{frase}</p>
        ))}
        <p>
          Razón de frecuencias f de B / f de A = {formatear(resultado.razonFrecuencias)}; razón de
          amplitudes = {formatear(resultado.razonAmplitudes)}.
        </p>
      </section>
    </>
  );
}
