import { useState } from 'react';
import {
  PROGRAMA_PRECARGADO,
  analizarPrograma,
  estadoInicial,
  instruccionCompleta,
  paso,
  registroDestino,
} from './modelo';
import type { EstadoCpu, Instruccion } from './modelo';

const NOMBRE_FASE: Record<string, string> = {
  fetch: 'fetch (buscar)',
  decode: 'decode (decodificar)',
  execute: 'execute (ejecutar)',
  detenido: 'detenido',
};

export default function CicloInstruccion() {
  const [texto, setTexto] = useState(PROGRAMA_PRECARGADO);
  const [programa, setPrograma] = useState<Instruccion[]>(() =>
    analizarPrograma(PROGRAMA_PRECARGADO),
  );
  const [historial, setHistorial] = useState<EstadoCpu[]>(() => [estadoInicial()]);
  const [error, setError] = useState('');
  const [prediccion, setPrediccion] = useState('');
  const [veredicto, setVeredicto] = useState('');
  const [dirDato, setDirDato] = useState('10');
  const [valorDato, setValorDato] = useState('7');
  const estado = historial[historial.length - 1];
  const actual = programa[estado.pc];
  const destino = registroDestino(actual);

  function avanzar(nuevo: EstadoCpu) {
    if (nuevo === estado) return;
    setHistorial([...historial, nuevo]);
    setError('');
  }

  function darPaso() {
    const nuevo = paso(estado, programa);
    if (estado.fase === 'execute' && destino && prediccion.trim() !== '') {
      const esperado = Number(prediccion);
      const real = nuevo.registros[destino];
      setVeredicto(
        Number.isFinite(esperado) && esperado === real
          ? `✓ Predicción correcta: ${destino} quedó en ${real}.`
          : `Tu predicción fue ${prediccion}; ${destino} quedó en ${real}. Revisa los operandos de «${actual?.texto}».`,
      );
    }
    avanzar(nuevo);
  }

  function aplicarPrograma() {
    try {
      const nuevoPrograma = analizarPrograma(texto);
      setPrograma(nuevoPrograma);
      setHistorial([estadoInicial()]);
      setError('');
      setVeredicto('');
    } catch (e) {
      // El programa y el estado válidos anteriores quedan intactos.
      setError(e instanceof Error ? e.message : 'Programa no válido.');
    }
  }

  function aplicarDato() {
    const dir = Number(dirDato);
    const valor = Number(valorDato);
    try {
      if (!Number.isInteger(dir) || dir < 0 || dir > 15) {
        throw new Error('La dirección del dato debe ser un entero entre 0 y 15.');
      }
      if (!Number.isInteger(valor) || valor < -9999 || valor > 9999) {
        throw new Error('El valor del dato debe ser un entero entre -9999 y 9999.');
      }
      const datos: Record<number, number> = {};
      estado.memoria.forEach((v, i) => {
        if (v !== 0) datos[i] = v;
      });
      datos[dir] = valor;
      setHistorial([estadoInicial(datos)]);
      setError('');
      setVeredicto('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Dato no válido.');
    }
  }

  function reiniciar() {
    setTexto(PROGRAMA_PRECARGADO);
    setPrograma(analizarPrograma(PROGRAMA_PRECARGADO));
    setHistorial([estadoInicial()]);
    setError('');
    setPrediccion('');
    setVeredicto('');
  }

  return (
    <>
      <h1>Recorrido del ciclo de instrucción en un procesador didáctico</h1>
      <p>
        Registros R1–R3, PC, IR, bandera Z y memoria de 16 celdas (0–15) compartida por programa y
        datos. Repertorio cerrado: LOAD, STORE, ADD, SUB, LOADI, JMP, JZ y HALT, interpretado con
        parser propio. Ejemplo precargado: memoria[10] = 7 y memoria[11] = 5; al final R3 = 12 y
        memoria[12] = 12.
      </p>
      <div className="fila" role="group" aria-label="Controles del ciclo">
        <button onClick={darPaso} disabled={estado.detenido}>
          Paso (una fase)
        </button>
        <button
          onClick={() => avanzar(instruccionCompleta(estado, programa))}
          disabled={estado.detenido}
        >
          Instrucción completa
        </button>
        <button
          onClick={() => setHistorial(historial.slice(0, -1))}
          disabled={historial.length <= 1}
        >
          Retroceder
        </button>
        <button onClick={reiniciar}>Reiniciar</button>
      </div>
      <div className="fila">
        <label>
          Predicción opcional: valor de {destino ?? 'el registro destino'} tras execute
          <input
            inputMode="numeric"
            value={prediccion}
            onChange={(e) => setPrediccion(e.target.value)}
            placeholder="Opcional"
          />
        </label>
      </div>
      {error && <p role="alert">{error} Se conserva el último estado válido.</p>}
      <p aria-live="polite">
        Fase siguiente: {NOMBRE_FASE[estado.fase]}. {estado.mensaje}
      </p>
      {veredicto && <p aria-live="polite">{veredicto}</p>}
      <ol aria-label="Programa">
        {programa.map((instr, i) => (
          <li key={i} aria-current={i === estado.pc && !estado.detenido ? 'step' : undefined}>
            <code>
              {i}: {instr.texto}
            </code>
            {i === estado.pc && !estado.detenido ? ' ▶ instrucción actual' : ''}
          </li>
        ))}
      </ol>
      <div className="tabla">
        <table>
          <caption>Estado del procesador</caption>
          <thead>
            <tr>
              <th scope="col">Elemento</th>
              <th scope="col">Valor</th>
            </tr>
          </thead>
          <tbody>
            <tr><th scope="row">PC</th><td>{estado.pc}</td></tr>
            <tr><th scope="row">IR</th><td>{estado.ir ?? '—'}</td></tr>
            <tr><th scope="row">Fase siguiente</th><td>{NOMBRE_FASE[estado.fase]}</td></tr>
            <tr><th scope="row">R1</th><td>{estado.registros.R1}</td></tr>
            <tr><th scope="row">R2</th><td>{estado.registros.R2}</td></tr>
            <tr><th scope="row">R3</th><td>{estado.registros.R3}</td></tr>
            <tr><th scope="row">Z (cero)</th><td>{estado.z}</td></tr>
            <tr><th scope="row">Pasos / instrucciones ejecutadas</th><td>{estado.pasos} / {estado.ejecutadas}</td></tr>
          </tbody>
        </table>
      </div>
      <div className="tabla">
        <table>
          <caption>Memoria completa (16 celdas)</caption>
          <thead>
            <tr>
              <th scope="col">Dirección</th>
              {estado.memoria.map((_, i) => (
                <th key={i} scope="col">{i}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Valor</th>
              {estado.memoria.map((v, i) => (
                <td key={i}>{v}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <h2>Editor acotado</h2>
      <label>
        Programa (máximo 16 instrucciones, una por línea)
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={6} />
      </label>
      <div className="fila">
        <button onClick={aplicarPrograma}>Aplicar programa y reiniciar</button>
        <label>
          Dirección del dato (0–15)
          <input inputMode="numeric" value={dirDato} onChange={(e) => setDirDato(e.target.value)} />
        </label>
        <label>
          Valor del dato (−9999 a 9999)
          <input inputMode="numeric" value={valorDato} onChange={(e) => setValorDato(e.target.value)} />
        </label>
        <button onClick={aplicarDato}>Aplicar dato y reiniciar</button>
      </div>
      <p>
        Programa y datos comparten memoria: las instrucciones ocupan las primeras direcciones y los
        datos del ejemplo viven en 10, 11 y 12. Límite de seguridad: 200 pasos.
      </p>
    </>
  );
}
