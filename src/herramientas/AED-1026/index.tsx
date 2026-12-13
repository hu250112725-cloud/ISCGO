import { useState } from 'react';
import {
  aplicarPasoGuiado, cambiarCapacidad, describirCola, describirPila, ejemploPrecargado,
  extraer, insertar, SECUENCIA_GUIADA, verCimaFrente,
} from './modelo';
import type { Estado, Modo, ResultadoOperacion } from './modelo';

const boton44 = { minHeight: '2.75rem' } as const;

export default function PilasColas() {
  const [estado, setEstado] = useState<Estado>(ejemploPrecargado);
  const [pasados, setPasados] = useState<Estado[]>([]);
  const [futuros, setFuturos] = useState<Estado[]>([]);
  const [pasoGuiado, setPasoGuiado] = useState(0);
  const [valor, setValor] = useState('10');
  const [capacidad, setCapacidad] = useState('5');
  const [modo, setModo] = useState<Modo>('ambas');
  const [aviso, setAviso] = useState(
    'Ambas estructuras vacías (paso 0 de la secuencia guiada). Avanza para insertar 10, 20 y 30 y extraer tres veces, o opera por tu cuenta.',
  );

  function aplicar(r: ResultadoOperacion, nuevoPasoGuiado?: number) {
    setPasados([...pasados, estado]);
    setFuturos([]);
    setEstado(r.estado);
    setAviso(r.mensaje);
    if (nuevoPasoGuiado !== undefined) setPasoGuiado(nuevoPasoGuiado);
  }

  function retroceder() {
    if (pasados.length === 0) {
      setAviso('Ya estás en el paso 0: no se puede retroceder más. El historial manual se conserva.');
      return;
    }
    setFuturos([estado, ...futuros]);
    setEstado(pasados[pasados.length - 1]);
    setPasados(pasados.slice(0, -1));
    setPasoGuiado(Math.max(0, pasoGuiado - 1));
    setAviso('Retrocediste un paso: se restauró exactamente el estado anterior en ambas estructuras.');
  }

  function avanzar() {
    if (futuros.length > 0) {
      setPasados([...pasados, estado]);
      setEstado(futuros[0]);
      setFuturos(futuros.slice(1));
      setPasoGuiado(Math.min(SECUENCIA_GUIADA.length, pasoGuiado + 1));
      setAviso('Avanzaste un paso sobre la secuencia ya recorrida.');
      return;
    }
    if (pasoGuiado >= SECUENCIA_GUIADA.length) {
      setAviso('Ya estás en el último paso guiado (paso 6 de 6): no hay más pasos que avanzar. Puedes seguir operando por tu cuenta.');
      return;
    }
    aplicar(aplicarPasoGuiado(estado, pasoGuiado), pasoGuiado + 1);
  }

  function reiniciar() {
    setEstado(ejemploPrecargado());
    setPasados([]);
    setFuturos([]);
    setPasoGuiado(0);
    setValor('10');
    setCapacidad('5');
    setModo('ambas');
    setAviso('Ejemplo reiniciado: capacidad 5, ambas vacías, paso guiado 0 de 6.');
  }

  const modoTexto =
    modo === 'ambas'
      ? 'Modo activo: ambas estructuras reciben las mismas operaciones.'
      : modo === 'pila'
        ? 'Modo activo: solo opera la pila; la cola queda como está para comparar después.'
        : 'Modo activo: solo opera la cola; la pila queda como está para comparar después.';

  return (
    <>
      <h1>Animador de pilas y colas</h1>
      <p>
        La misma secuencia de inserciones produce salidas distintas: la pila es LIFO (el
        último en entrar es el primero en salir) y la cola es FIFO (el primero en entrar es
        el primero en salir). Ejemplo precargado: capacidad 5; insertar 10, 20, 30 y
        extraer tres veces con Avanzar/Retroceder.
      </p>
      <fieldset>
        <legend>Estructura que recibe las operaciones</legend>
        {([['ambas', 'Ambas sincronizadas'], ['pila', 'Solo pila'], ['cola', 'Solo cola']] as [Modo, string][]).map(
          ([valorModo, etiqueta]) => (
            <label key={valorModo} className="opcion">
              <input
                type="radio" name="aed1026-modo" checked={modo === valorModo}
                onChange={() => setModo(valorModo)}
              />{' '}
              {etiqueta}
            </label>
          ),
        )}
      </fieldset>
      <p>{modoTexto}</p>
      <div className="fila">
        <label>
          Valor a insertar (entero −999 a 999 o etiqueta de hasta 8 caracteres, p. ej. T3)
          <input value={valor} maxLength={16} onChange={(e) => setValor(e.target.value)} />
        </label>
        <button type="button" style={boton44} onClick={() => aplicar(insertar(estado, valor, modo))}>
          Insertar (push/enqueue)
        </button>
        <button type="button" style={boton44} onClick={() => aplicar(extraer(estado, modo))}>
          Extraer (pop/dequeue)
        </button>
        <button type="button" style={boton44} onClick={() => aplicar(verCimaFrente(estado, modo))}>
          Ver cima/frente (peek)
        </button>
      </div>
      <div className="fila">
        <button type="button" style={boton44} onClick={retroceder}>Retroceder</button>
        <button type="button" style={boton44} onClick={avanzar}>
          Avanzar paso guiado ({pasoGuiado} de {SECUENCIA_GUIADA.length})
        </button>
        <label>
          Capacidad (1 a 10)
          <input
            inputMode="numeric" value={capacidad}
            onChange={(e) => setCapacidad(e.target.value)}
          />
        </label>
        <button
          type="button" style={boton44}
          onClick={() => aplicar(cambiarCapacidad(estado, capacidad))}
        >
          Aplicar capacidad
        </button>
        <button type="button" style={boton44} onClick={reiniciar}>Reiniciar</button>
      </div>
      <p aria-live="polite">{aviso}</p>
      <div className="fila">
        <section className="panel" aria-label="Estado de la pila">
          <h2>Pila (base → cima) — {estado.pila.length}/{estado.capacidad}</h2>
          <p>{describirPila(estado.pila)}</p>
          <ol>
            {[...estado.pila].reverse().map((v, i) => (
              <li key={i}>{v}{i === 0 ? ' ← cima' : ''}{i === estado.pila.length - 1 ? ' ← base' : ''}</li>
            ))}
          </ol>
          <p>Orden de salida acumulado: {estado.salidasPila.join(', ') || '—'}</p>
        </section>
        <section className="panel" aria-label="Estado de la cola">
          <h2>Cola (frente → final) — {estado.cola.length}/{estado.capacidad}</h2>
          <p>{describirCola(estado.cola)}</p>
          <ol>
            {estado.cola.map((v, i) => (
              <li key={i}>
                {v}{i === 0 ? ' ← frente' : ''}{i === estado.cola.length - 1 ? ' ← final' : ''}
              </li>
            ))}
          </ol>
          <p>Orden de salida acumulado: {estado.salidasCola.join(', ') || '—'}</p>
        </section>
      </div>
      <section aria-live="polite">
        <h2>Interpretación</h2>
        <p>
          Insertaste 10, 20 y 30 en ambas. La pila devuelve 30, 20, 10 porque solo se
          accede por la cima; la cola devuelve 10, 20, 30 porque se inserta por el final y
          se extrae por el frente. Elige pila cuando importa deshacer lo más reciente
          (llamadas, historial, paréntesis) y cola cuando importa atender en orden de
          llegada (tareas, impresión, mensajes).
        </p>
        <p>
          Costo con su supuesto: esta herramienta simula un arreglo acotado con cima/frente
          como índices (índices circulares en la cola), así que insertar y extraer son O(1)
          porque no se recorren ni desplazan los demás elementos; si la cola se implementara
          desplazando el arreglo al extraer, dequeue sería O(n). No hay animación que
          desactivar: cada estado se declara en texto.
        </p>
      </section>
      <h2>Historial de operaciones</h2>
      {estado.historial.length === 0 ? (
        <p>Todavía no hay operaciones.</p>
      ) : (
        <ol>
          {estado.historial.map((h, i) => <li key={i}>{h}</li>)}
        </ol>
      )}
    </>
  );
}
