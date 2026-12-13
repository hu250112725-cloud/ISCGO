import { useState } from 'react';
import {
  APARTADOS,
  EJEMPLO,
  ESTADO_VACIO,
  MAX_ELEMENTOS,
  agregarElemento,
  alternarVinculo,
  analizar,
  editarTexto,
  eliminarElemento,
  exportarJSON,
  exportarMarkdown,
  importarJSON,
} from './modelo';
import type { Estado, TipoLista } from './modelo';

const TITULOS: Record<TipoLista, string> = {
  objetivos: 'Objetivos',
  resultados: 'Resultados',
  conclusiones: 'Conclusiones',
};

export default function TrazabilidadDefensa() {
  const [estado, setEstado] = useState<Estado>(EJEMPLO);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [borradores, setBorradores] = useState<Record<string, string>>({});
  const [nuevos, setNuevos] = useState<Record<TipoLista, string>>({
    objetivos: '',
    resultados: '',
    conclusiones: '',
  });
  const [confirmando, setConfirmando] = useState<string>('');
  const [confirmarReinicio, setConfirmarReinicio] = useState(false);
  const [jsonTexto, setJsonTexto] = useState('');

  const analisis = analizar(estado);

  function intentar(accion: () => Estado, ok = '') {
    try {
      setEstado(accion());
      setError('');
      setMensaje(ok);
    } catch (e) {
      // Se conserva el último estado válido.
      setError(e instanceof Error ? e.message : 'Entrada no válida.');
    }
  }

  function confirmarTexto(tipo: TipoLista, id: string, textoActual: string) {
    const borrador = borradores[id];
    if (borrador === undefined || borrador === textoActual) return;
    try {
      setEstado(editarTexto(estado, tipo, id, borrador));
      setError('');
      setBorradores((b) => {
        const copia = { ...b };
        delete copia[id];
        return copia;
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Texto no válido.');
      setBorradores((b) => {
        const copia = { ...b };
        delete copia[id]; // vuelve el texto anterior válido
        return copia;
      });
    }
  }

  function eliminar(tipo: TipoLista, id: string) {
    if (confirmando === id) {
      try {
        const r = eliminarElemento(estado, tipo, id, true);
        setEstado(r.estado);
        setError('');
        setMensaje(
          `Se eliminó ${id} y se retiraron los vínculos: ${r.vinculosRetirados.join(', ') || 'ninguno'}.`,
        );
      } catch (e) {
        setError(e instanceof Error ? e.message : 'No se pudo eliminar.');
      }
      setConfirmando('');
      return;
    }
    try {
      const r = eliminarElemento(estado, tipo, id, false);
      setEstado(r.estado);
      setError('');
      setMensaje(`Se eliminó ${id}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo eliminar.');
      setConfirmando(id);
    }
  }

  function descargarMarkdown() {
    const blob = new Blob([exportarMarkdown(estado)], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = 'trazabilidad-defensa.md';
    enlace.click();
    URL.revokeObjectURL(url);
    setMensaje('Se descargó la matriz y la lista de defensa en Markdown.');
  }

  function listaEditable(tipo: TipoLista) {
    const destinos = tipo === 'resultados' ? estado.objetivos : tipo === 'conclusiones' ? estado.resultados : [];
    return (
      <fieldset key={tipo}>
        <legend>
          {TITULOS[tipo]} (máximo {MAX_ELEMENTOS})
        </legend>
        {estado[tipo].length === 0 && <p>Sin elementos todavía.</p>}
        {estado[tipo].map((elemento) => (
          <div key={elemento.id} className="panel">
            <label>
              {elemento.id} (identificador fijo)
              <input
                value={borradores[elemento.id] ?? elemento.texto}
                maxLength={300}
                onChange={(e) => setBorradores({ ...borradores, [elemento.id]: e.target.value })}
                onBlur={() => confirmarTexto(tipo, elemento.id, elemento.texto)}
              />
            </label>
            {tipo !== 'objetivos' && (
              <div className="fila" role="group" aria-label={`Vínculos de ${elemento.id}`}>
                <span>
                  {tipo === 'resultados' ? 'Responde a:' : 'Se apoya en:'}
                </span>
                {destinos.length === 0 && <span>no hay elementos destino todavía</span>}
                {destinos.map((destino) => (
                  <label key={destino.id}>
                    <input
                      type="checkbox"
                      checked={elemento.vinculos.includes(destino.id)}
                      onChange={() =>
                        intentar(() =>
                          alternarVinculo(estado, tipo as 'resultados' | 'conclusiones', elemento.id, destino.id),
                        )
                      }
                    />{' '}
                    {destino.id}
                  </label>
                ))}
              </div>
            )}
            <button onClick={() => eliminar(tipo, elemento.id)}>
              {confirmando === elemento.id
                ? `Confirmar eliminación de ${elemento.id} y sus vínculos`
                : `Eliminar ${elemento.id}`}
            </button>
          </div>
        ))}
        <div className="fila">
          <label>
            Nuevo {TITULOS[tipo].slice(0, -1).toLowerCase()}
            <input
              value={nuevos[tipo]}
              maxLength={300}
              onChange={(e) => setNuevos({ ...nuevos, [tipo]: e.target.value })}
            />
          </label>
          <button
            disabled={estado[tipo].length >= MAX_ELEMENTOS}
            onClick={() => {
              intentar(() => agregarElemento(estado, tipo, nuevos[tipo]));
              setNuevos({ ...nuevos, [tipo]: '' });
            }}
          >
            Agregar a {TITULOS[tipo].toLowerCase()}
          </button>
        </div>
      </fieldset>
    );
  }

  return (
    <>
      <h1>Vinculador de resultados con objetivos y preparación de defensa</h1>
      <p>
        Proyecto ficticio «Prototipo de registro de tutorías» con datos simulados (10 registros,
        media antes 13.5 min, después 7.5 min). Todo el contenido precargado es ficticio; no
        escribas datos personales. Comprueba que cada objetivo tenga un resultado y que cada
        conclusión se apoye en un resultado registrado.
      </p>
      <div className="fila">
        {confirmarReinicio ? (
          <button
            onClick={() => {
              setEstado(EJEMPLO);
              setBorradores({});
              setError('');
              setConfirmarReinicio(false);
              setMensaje('Se restableció el ejemplo precargado.');
            }}
          >
            Confirmar reinicio al ejemplo precargado
          </button>
        ) : (
          <button onClick={() => setConfirmarReinicio(true)}>Reiniciar</button>
        )}
        <button
          onClick={() => {
            setEstado(ESTADO_VACIO);
            setBorradores({});
            setError('');
            setMensaje('Listas vacías: estado inicial, sin avisos de cobertura.');
          }}
        >
          Vaciar todo
        </button>
        <button onClick={descargarMarkdown}>Exportar Markdown</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {mensaje && <p aria-live="polite">{mensaje}</p>}

      {(['objetivos', 'resultados', 'conclusiones'] as TipoLista[]).map(listaEditable)}

      <h2>Avisos de trazabilidad</h2>
      <div aria-live="polite">
        {analisis.avisos.length === 0 ? (
          <p>✓ Sin avisos: objetivos cubiertos y conclusiones con evidencia.</p>
        ) : (
          <ul>
            {analisis.avisos.map((aviso, i) => (
              <li key={i}>{aviso.texto}</li>
            ))}
          </ul>
        )}
        <p>{analisis.interpretacion}</p>
      </div>

      <h2>Matriz de trazabilidad</h2>
      <p aria-hidden="true">
        Diagrama: {estado.objetivos.map((o) => o.id).join(', ') || '—'} →{' '}
        {estado.resultados.map((r) => r.id).join(', ') || '—'} →{' '}
        {estado.conclusiones.map((c) => c.id).join(', ') || '—'}.
      </p>
      <div className="tabla">
        <table>
          <caption>Objetivos por resultados que los responden (sí / —)</caption>
          <thead>
            <tr>
              <th scope="col">Objetivo</th>
              {estado.resultados.map((r) => (
                <th key={r.id} scope="col">
                  {r.id}
                </th>
              ))}
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {estado.objetivos.map((o) => (
              <tr key={o.id}>
                <th scope="row">
                  {o.id}: {o.texto}
                </th>
                {estado.resultados.map((r) => (
                  <td key={r.id}>{r.vinculos.includes(o.id) ? 'sí' : '—'}</td>
                ))}
                <td>{analisis.objetivosCubiertos.includes(o.id) ? 'cubierto' : 'sin resultado'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="tabla">
        <table>
          <caption>Conclusiones por resultados que las apoyan (sí / —)</caption>
          <thead>
            <tr>
              <th scope="col">Conclusión</th>
              {estado.resultados.map((r) => (
                <th key={r.id} scope="col">
                  {r.id}
                </th>
              ))}
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {estado.conclusiones.map((c) => (
              <tr key={c.id}>
                <th scope="row">
                  {c.id}: {c.texto}
                </th>
                {estado.resultados.map((r) => (
                  <td key={r.id}>{c.vinculos.includes(r.id) ? 'sí' : '—'}</td>
                ))}
                <td>
                  {analisis.conclusionesEvidenciadas.includes(c.id) ? 'con evidencia' : 'sin evidencia'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Lista de verificación de defensa</h2>
      <div className="fila">
        <label>
          <input
            type="checkbox"
            checked={estado.manuales.limitaciones}
            onChange={(e) =>
              setEstado({ ...estado, manuales: { ...estado.manuales, limitaciones: e.target.checked } })
            }
          />{' '}
          Limitaciones declaradas
        </label>
        {APARTADOS.map((apartado, i) => (
          <label key={apartado}>
            <input
              type="checkbox"
              checked={estado.manuales.apartados[i]}
              onChange={(e) =>
                setEstado({
                  ...estado,
                  manuales: {
                    ...estado.manuales,
                    apartados: estado.manuales.apartados.map((a, j) => (j === i ? e.target.checked : a)),
                  },
                })
              }
            />{' '}
            Apartado {apartado} del informe completo
          </label>
        ))}
        <label>
          <input
            type="checkbox"
            checked={estado.manuales.ensayo}
            onChange={(e) =>
              setEstado({ ...estado, manuales: { ...estado.manuales, ensayo: e.target.checked } })
            }
          />{' '}
          Presentación oral ensayada
        </label>
      </div>
      <div className="tabla">
        <table>
          <caption>Estado de preparación y acción siguiente</caption>
          <thead>
            <tr>
              <th scope="col">Renglón</th>
              <th scope="col">Estado</th>
              <th scope="col">Acción siguiente</th>
            </tr>
          </thead>
          <tbody>
            {analisis.defensa.map((renglon, i) => (
              <tr key={i}>
                <th scope="row">{renglon.texto}</th>
                <td>{renglon.listo ? '✓ listo' : 'pendiente'}</td>
                <td>{renglon.accion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Importar / exportar JSON</h2>
      <label>
        JSON del estado (esquema propio, versión 1)
        <textarea
          value={jsonTexto}
          onChange={(e) => setJsonTexto(e.target.value)}
          placeholder="Pega aquí un JSON exportado para importarlo"
        />
      </label>
      <div className="fila">
        <button onClick={() => setJsonTexto(exportarJSON(estado))}>Exportar JSON al cuadro</button>
        <button
          onClick={() =>
            intentar(() => importarJSON(jsonTexto), 'Se importó el estado; revisa los avisos.')
          }
        >
          Importar JSON del cuadro
        </button>
      </div>
    </>
  );
}
