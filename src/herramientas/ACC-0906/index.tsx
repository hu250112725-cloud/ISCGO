import { useState } from 'react';
import {
  ejemploPrecargado, enlaceInvalido, evaluarMatriz, exportarCSV, exportarJSON,
  exportarMarkdown, importarJSON, matrizVacia,
} from './modelo';
import type { Evaluacion, FilaFuente, Juicio, Matriz, TipoFuente } from './modelo';

const boton44 = { minHeight: '2.75rem' } as const;
const CLAVE_GUARDADO = 'acc-0906-matriz-v1';
const TIPOS: [TipoFuente, string][] = [
  ['primaria', 'Primaria'], ['secundaria', 'Secundaria'],
  ['terciaria', 'Terciaria'], ['instrumento-propio', 'Instrumento propio'],
];
const JUICIOS: [Juicio, string][] = [
  ['alta', 'Alta'], ['media', 'Media'], ['baja', 'Baja'], ['sin-verificar', 'Sin verificar'],
];
const ICONO = { 'sin cobertura': '✗', 'débil': '⚠', 'cubierto': '✓' } as const;

export default function MatrizFuentes() {
  const [matriz, setMatriz] = useState<Matriz>(ejemploPrecargado);
  const [evaluacion, setEvaluacion] = useState<Evaluacion>(() => evaluarMatriz(ejemploPrecargado()));
  const [errorEnlace, setErrorEnlace] = useState('');
  const [aviso, setAviso] = useState('');
  const [exportado, setExportado] = useState('');
  const [importado, setImportado] = useState('');
  const [contador, setContador] = useState(4);

  function actualizar(nueva: Matriz) {
    setMatriz(nueva);
    const invalido = nueva.filas.map((f) => enlaceInvalido(f.urlOIdentificador)).find(Boolean);
    if (invalido) {
      // Se rechaza el enlace y se conserva la última evaluación válida.
      setErrorEnlace(`${invalido} Se conserva la última evaluación válida.`);
    } else {
      setErrorEnlace('');
      setEvaluacion(evaluarMatriz(nueva));
    }
  }

  function editarFila(id: string, cambios: Partial<FilaFuente>) {
    actualizar({
      ...matriz,
      filas: matriz.filas.map((f) => (f.id === id ? { ...f, ...cambios } : f)),
    });
  }

  function agregarFila() {
    const id = `f${contador}`;
    setContador(contador + 1);
    actualizar({
      ...matriz,
      filas: [...matriz.filas, {
        id, referencia: '', tipo: 'secundaria', urlOIdentificador: 'sin enlace',
        evidencia: '', aspectos: [], relevancia: 'media', credibilidad: 'sin-verificar',
        justificacion: '', cita: '', verificada: false,
      }],
    });
    setAviso('Fila agregada al final: complétala y marca verificada solo tras abrir el destino exacto.');
  }

  function mover(id: string, direccion: -1 | 1) {
    const i = matriz.filas.findIndex((f) => f.id === id);
    const j = i + direccion;
    if (i < 0 || j < 0 || j >= matriz.filas.length) return;
    const filas = [...matriz.filas];
    [filas[i], filas[j]] = [filas[j], filas[i]];
    actualizar({ ...matriz, filas });
  }

  return (
    <>
      <h1>Constructor de matriz de fuentes y evidencias</h1>
      <p>
        Convierte tu pregunta en una matriz trazable: pregunta → aspectos → fuentes →
        evidencia localizada → juicio argumentado → cita lista. La herramienta no declara
        ninguna fuente «verdadera»: evalúa cobertura, completitud y alertas. Ejemplo
        precargado con tres filas (una sin verificar y un aspecto débil); las filas
        ficticias están etiquetadas como tales. Sin datos personales: registra entrevistas
        por rol, nunca nombre, correo ni matrícula. Los enlaces se muestran como texto y
        no se abren automáticamente.
      </p>
      <label>
        Pregunta de investigación
        <textarea
          value={matriz.pregunta}
          onChange={(e) => actualizar({ ...matriz, pregunta: e.target.value })}
        />
      </label>
      <div className="fila">
        {matriz.aspectos.map((aspecto) => (
          <label key={aspecto.id}>
            Aspecto {aspecto.id}
            <input
              value={aspecto.texto}
              onChange={(e) => actualizar({
                ...matriz,
                aspectos: matriz.aspectos.map((a) =>
                  a.id === aspecto.id ? { ...a, texto: e.target.value } : a),
              })}
            />
          </label>
        ))}
      </div>
      <div className="fila">
        <button type="button" style={boton44} onClick={agregarFila}>Agregar fila</button>
        <button
          type="button" style={boton44}
          onClick={() => {
            if (window.confirm('¿Reiniciar al ejemplo precargado? Se pierde la matriz actual si no la exportaste.')) {
              actualizar(ejemploPrecargado());
              setAviso('Ejemplo precargado restaurado.');
            }
          }}
        >
          Reiniciar al ejemplo
        </button>
        <button
          type="button" style={boton44}
          onClick={() => {
            if (window.confirm('¿Empezar con una matriz vacía? Se pierden las filas actuales si no las exportaste.')) {
              actualizar(matrizVacia());
              setAviso('Matriz vacía: todos los aspectos están sin cobertura.');
            }
          }}
        >
          Matriz vacía
        </button>
      </div>
      {errorEnlace && <p role="alert">⚠ {errorEnlace}</p>}
      <p aria-live="polite">{aviso}</p>

      {matriz.filas.map((fila, indice) => (
        <fieldset key={fila.id}>
          <legend>Fila {indice + 1}: {fila.referencia.trim() || 'sin referencia todavía'}</legend>
          <label>
            Referencia (autor/institución, año o «s. f.», título) — fila {indice + 1}
            <input
              value={fila.referencia}
              onChange={(e) => editarFila(fila.id, { referencia: e.target.value })}
            />
          </label>
          <div className="fila">
            <label>
              Tipo de fuente — fila {indice + 1}
              <select
                value={fila.tipo}
                onChange={(e) => editarFila(fila.id, { tipo: e.target.value as TipoFuente })}
              >
                {TIPOS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </label>
            <label>
              URL, DOI, ISBN o «sin enlace» — fila {indice + 1}
              <input
                value={fila.urlOIdentificador}
                onChange={(e) => editarFila(fila.id, { urlOIdentificador: e.target.value })}
              />
            </label>
            <label>
              Relevancia — fila {indice + 1}
              <select
                value={fila.relevancia}
                onChange={(e) => editarFila(fila.id, { relevancia: e.target.value as Juicio })}
              >
                {JUICIOS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </label>
            <label>
              Credibilidad — fila {indice + 1}
              <select
                value={fila.credibilidad}
                onChange={(e) => editarFila(fila.id, { credibilidad: e.target.value as Juicio })}
              >
                {JUICIOS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </label>
          </div>
          <label>
            Evidencia localizada (qué afirma y dónde: página, sección o minuto) — fila {indice + 1}
            <input
              value={fila.evidencia}
              onChange={(e) => editarFila(fila.id, { evidencia: e.target.value })}
            />
          </label>
          <div className="fila" role="group" aria-label={`Aspectos que cubre la fila ${indice + 1}`}>
            {matriz.aspectos.map((aspecto) => (
              <label key={aspecto.id} className="opcion">
                <input
                  type="checkbox"
                  checked={fila.aspectos.includes(aspecto.id)}
                  onChange={(e) => editarFila(fila.id, {
                    aspectos: e.target.checked
                      ? [...fila.aspectos, aspecto.id]
                      : fila.aspectos.filter((a) => a !== aspecto.id),
                  })}
                />{' '}
                Cubre {aspecto.id} ({aspecto.texto})
              </label>
            ))}
            <label className="opcion">
              <input
                type="checkbox" checked={fila.verificada}
                onChange={(e) => editarFila(fila.id, { verificada: e.target.checked })}
              />{' '}
              Verificada: abrí el destino exacto
            </label>
          </div>
          <label>
            Justificación del juicio (criterios visibles) — fila {indice + 1}
            <input
              value={fila.justificacion}
              onChange={(e) => editarFila(fila.id, { justificacion: e.target.value })}
            />
          </label>
          <label>
            Cita en el texto, lista para pegar — fila {indice + 1}
            <input
              value={fila.cita}
              onChange={(e) => editarFila(fila.id, { cita: e.target.value })}
            />
          </label>
          <div className="fila">
            <button type="button" style={boton44} onClick={() => mover(fila.id, -1)}>
              Subir fila {indice + 1}
            </button>
            <button type="button" style={boton44} onClick={() => mover(fila.id, 1)}>
              Bajar fila {indice + 1}
            </button>
            <button
              type="button" style={boton44}
              onClick={() => {
                const id = `f${contador}`;
                setContador(contador + 1);
                actualizar({ ...matriz, filas: [...matriz.filas, { ...fila, id }] });
                setAviso(`Fila ${indice + 1} duplicada al final; si conserva el mismo identificador contará como una sola fuente.`);
              }}
            >
              Duplicar fila {indice + 1}
            </button>
            <button
              type="button" style={boton44}
              onClick={() => {
                if (window.confirm(`¿Eliminar la fila ${indice + 1}?`)) {
                  actualizar({ ...matriz, filas: matriz.filas.filter((f) => f.id !== fila.id) });
                }
              }}
            >
              Eliminar fila {indice + 1}
            </button>
          </div>
        </fieldset>
      ))}

      <section aria-live="polite">
        <h2>Cobertura por aspecto</h2>
        <div className="tabla">
          <table>
            <caption>Estado de cobertura: cubierto, débil o sin cobertura, con conteo de fuentes independientes</caption>
            <thead>
              <tr>
                <th scope="col">Aspecto</th><th scope="col">Estado</th>
                <th scope="col">Fuentes independientes verificadas</th>
              </tr>
            </thead>
            <tbody>
              {evaluacion.cobertura.map((c) => (
                <tr key={c.aspectoId}>
                  <th scope="row">{c.aspectoId}: {c.texto}</th>
                  <td>{ICONO[c.estado]} {c.estado}</td>
                  <td>{c.independientes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>{evaluacion.interpretacion}</p>
        <h2>Alertas ({evaluacion.alertas.length})</h2>
        {evaluacion.alertas.length === 0 ? (
          <p>✓ Sin alertas: la matriz está completa según estos criterios.</p>
        ) : (
          <ul>
            {evaluacion.alertas.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        )}
        <h2>Siguientes acciones sugeridas</h2>
        <ul>
          {evaluacion.sugerencias.map((s, i) => <li key={i}>{s}</li>)}
        </ul>
      </section>

      <h2>Exportar, importar y guardar en este dispositivo</h2>
      <div className="fila">
        <button type="button" style={boton44} onClick={() => setExportado(exportarMarkdown(matriz))}>
          Exportar a Markdown
        </button>
        <button type="button" style={boton44} onClick={() => setExportado(exportarCSV(matriz))}>
          Exportar a CSV seguro
        </button>
        <button type="button" style={boton44} onClick={() => setExportado(exportarJSON(matriz))}>
          Exportar a JSON
        </button>
        <button
          type="button" style={boton44}
          onClick={() => {
            localStorage.setItem(CLAVE_GUARDADO, exportarJSON(matriz));
            setAviso('Matriz guardada en este dispositivo (versión 1). No se envió a ningún servidor.');
          }}
        >
          Guardar en este dispositivo
        </button>
        <button
          type="button" style={boton44}
          onClick={() => {
            const guardado = localStorage.getItem(CLAVE_GUARDADO);
            if (!guardado) { setAviso('No hay ninguna matriz guardada en este dispositivo.'); return; }
            try {
              actualizar(importarJSON(guardado));
              setAviso('Matriz guardada cargada.');
            } catch (e) {
              setAviso(e instanceof Error ? e.message : 'No se pudo cargar el guardado.');
            }
          }}
        >
          Cargar guardado
        </button>
        <button
          type="button" style={boton44}
          onClick={() => {
            if (window.confirm('¿Borrar la matriz guardada en este dispositivo?')) {
              localStorage.removeItem(CLAVE_GUARDADO);
              setAviso('Guardado borrado de este dispositivo.');
            }
          }}
        >
          Borrar guardado
        </button>
      </div>
      <label>
        Resultado de la exportación (cópialo donde lo necesites)
        <textarea readOnly value={exportado} placeholder="Pulsa un botón de exportar…" />
      </label>
      <label>
        Importar JSON (se valida el esquema; si falla, se conserva tu matriz actual)
        <textarea value={importado} onChange={(e) => setImportado(e.target.value)} />
      </label>
      <button
        type="button" style={boton44}
        onClick={() => {
          try {
            actualizar(importarJSON(importado));
            setAviso('Matriz importada y validada.');
          } catch (e) {
            setAviso(e instanceof Error ? e.message : 'Importación rechazada.');
          }
        }}
      >
        Importar JSON
      </button>
    </>
  );
}
