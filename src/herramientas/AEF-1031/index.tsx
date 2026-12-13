import { useState } from 'react';
import { MAX_ATRIBUTOS, MAX_ENTIDADES, MAX_RELACIONES, convertir } from './modelo';
import type { Cardinalidad, Participacion, Relacion, Resultado } from './modelo';

interface EntidadTexto {
  nombre: string;
  atributos: string;
  clave: string;
}

interface RelacionTexto extends Omit<Relacion, 'atributos'> {
  atributos: string;
}

interface Entrada {
  entidades: EntidadTexto[];
  relaciones: RelacionTexto[];
}

const INICIAL: Entrada = {
  entidades: [
    { nombre: 'Editorial', atributos: 'id, nombre', clave: 'id' },
    { nombre: 'Libro', atributos: 'isbn, titulo', clave: 'isbn' },
    { nombre: 'Autor', atributos: 'id, nombre', clave: 'id' },
  ],
  relaciones: [
    {
      nombre: 'publica',
      origen: 'Editorial',
      destino: 'Libro',
      cardinalidad: '1:N',
      atributos: '',
      participacionOrigen: 'opcional',
      participacionDestino: 'opcional',
      rol: '',
    },
    {
      nombre: 'escribe',
      origen: 'Autor',
      destino: 'Libro',
      cardinalidad: 'N:M',
      atributos: '',
      participacionOrigen: 'opcional',
      participacionDestino: 'opcional',
      rol: '',
    },
  ],
};

function lista(texto: string): string[] {
  return texto
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s !== '');
}

function calcular(e: Entrada): Resultado {
  return convertir(
    e.entidades.map((entidad) => ({
      nombre: entidad.nombre.trim(),
      atributos: lista(entidad.atributos),
      clave: entidad.clave,
    })),
    e.relaciones.map((relacion) => ({ ...relacion, atributos: lista(relacion.atributos) })),
  );
}

export default function ConvertidorRelaciones() {
  const [entrada, setEntrada] = useState<Entrada>(INICIAL);
  const [resultado, setResultado] = useState<Resultado>(() => calcular(INICIAL));
  const [error, setError] = useState('');

  function aplicar(nueva: Entrada) {
    setEntrada(nueva);
    try {
      setResultado(calcular(nueva));
      setError('');
    } catch (e) {
      // Se conserva la última conversión válida, con aviso.
      setError(e instanceof Error ? e.message : 'Entrada no válida.');
    }
  }

  function editarEntidad(i: number, campo: keyof EntidadTexto, valor: string) {
    const anterior = entrada.entidades[i].nombre;
    const entidades = entrada.entidades.map((entidad, j) =>
      j === i ? { ...entidad, [campo]: valor } : entidad,
    );
    // Al renombrar una entidad, las relaciones la siguen; al borrarla,
    // la relación queda apuntando a una entidad inexistente y se avisa.
    const relaciones =
      campo === 'nombre'
        ? entrada.relaciones.map((relacion) => ({
            ...relacion,
            origen: relacion.origen === anterior ? valor : relacion.origen,
            destino: relacion.destino === anterior ? valor : relacion.destino,
          }))
        : entrada.relaciones;
    aplicar({ entidades, relaciones });
  }

  function editarRelacion(i: number, campo: keyof RelacionTexto, valor: string) {
    aplicar({
      ...entrada,
      relaciones: entrada.relaciones.map((relacion, j) =>
        j === i ? { ...relacion, [campo]: valor } : relacion,
      ),
    });
  }

  function anadirEntidad() {
    if (entrada.entidades.length >= MAX_ENTIDADES) {
      setError(`Máximo ${MAX_ENTIDADES} entidades en esta herramienta; elimina alguna primero.`);
      return;
    }
    const n = entrada.entidades.length + 1;
    aplicar({
      ...entrada,
      entidades: [
        ...entrada.entidades,
        { nombre: `Entidad${n}`, atributos: 'id, nombre', clave: 'id' },
      ],
    });
  }

  function anadirRelacion() {
    if (entrada.relaciones.length >= MAX_RELACIONES) {
      setError(
        `Máximo ${MAX_RELACIONES} relaciones en esta herramienta; elimina alguna primero.`,
      );
      return;
    }
    const primera = entrada.entidades[0]?.nombre ?? '';
    const segunda = entrada.entidades[1]?.nombre ?? primera;
    aplicar({
      ...entrada,
      relaciones: [
        ...entrada.relaciones,
        {
          nombre: `relacion${entrada.relaciones.length + 1}`,
          origen: primera,
          destino: segunda,
          cardinalidad: '',
          atributos: '',
          participacionOrigen: 'opcional',
          participacionDestino: 'opcional',
          rol: '',
        },
      ],
    });
  }

  function reiniciar() {
    setEntrada(INICIAL);
    setResultado(calcular(INICIAL));
    setError('');
  }

  const nombres = entrada.entidades.map((e) => e.nombre);

  return (
    <>
      <h1>Convertidor de relaciones y cardinalidades a tablas con claves</h1>
      <p>
        Edita entidades y relaciones de ejemplo (sin datos personales) y mira dónde va la clave
        foránea según la cardinalidad, o cuándo hace falta una tabla intermedia. Máximo{' '}
        {MAX_ENTIDADES} entidades, {MAX_ATRIBUTOS} atributos por entidad y {MAX_RELACIONES}{' '}
        relaciones; nombres con letras, dígitos y guion bajo, sin empezar con dígito.
      </p>

      <h2>Entidades</h2>
      {entrada.entidades.map((entidad, i) => {
        const atributos = lista(entidad.atributos);
        const opcionesClave = atributos.includes(entidad.clave)
          ? atributos
          : [entidad.clave, ...atributos];
        return (
          <fieldset key={i}>
            <legend>Entidad {i + 1}: {entidad.nombre || '(sin nombre)'}</legend>
            <div className="fila">
              <label>
                Nombre de la entidad
                <input
                  value={entidad.nombre}
                  maxLength={40}
                  onChange={(e) => editarEntidad(i, 'nombre', e.target.value)}
                />
              </label>
              <label>
                Atributos (separados por comas)
                <input
                  value={entidad.atributos}
                  maxLength={200}
                  onChange={(e) => editarEntidad(i, 'atributos', e.target.value)}
                />
              </label>
              <label>
                Atributo clave (PK)
                <select
                  value={entidad.clave}
                  onChange={(e) => editarEntidad(i, 'clave', e.target.value)}
                >
                  <option value="">Elige la clave…</option>
                  {opcionesClave
                    .filter((a) => a !== '')
                    .map((atributo) => (
                      <option key={atributo} value={atributo}>
                        {atributo}
                      </option>
                    ))}
                </select>
              </label>
              <button
                onClick={() =>
                  aplicar({
                    ...entrada,
                    entidades: entrada.entidades.filter((_, j) => j !== i),
                  })
                }
              >
                Eliminar entidad {entidad.nombre || i + 1}
              </button>
            </div>
          </fieldset>
        );
      })}
      <button onClick={anadirEntidad}>Añadir entidad</button>

      <h2>Relaciones</h2>
      {entrada.relaciones.map((relacion, i) => (
        <fieldset key={i}>
          <legend>
            Relación {i + 1}: {relacion.origen} {relacion.nombre} {relacion.destino}
            {relacion.cardinalidad ? ` (${relacion.cardinalidad})` : ''}
          </legend>
          <div className="fila">
            <label>
              Nombre de la relación
              <input
                value={relacion.nombre}
                maxLength={40}
                onChange={(e) => editarRelacion(i, 'nombre', e.target.value)}
              />
            </label>
            <label>
              Entidad origen
              <select
                value={relacion.origen}
                onChange={(e) => editarRelacion(i, 'origen', e.target.value)}
              >
                {!nombres.includes(relacion.origen) && (
                  <option value={relacion.origen}>{relacion.origen} (no existe)</option>
                )}
                {nombres.map((nombre) => (
                  <option key={nombre} value={nombre}>
                    {nombre}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Entidad destino
              <select
                value={relacion.destino}
                onChange={(e) => editarRelacion(i, 'destino', e.target.value)}
              >
                {!nombres.includes(relacion.destino) && (
                  <option value={relacion.destino}>{relacion.destino} (no existe)</option>
                )}
                {nombres.map((nombre) => (
                  <option key={nombre} value={nombre}>
                    {nombre}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Cardinalidad
              <select
                value={relacion.cardinalidad}
                onChange={(e) =>
                  editarRelacion(i, 'cardinalidad', e.target.value as Cardinalidad)
                }
              >
                <option value="">Elige cardinalidad…</option>
                <option value="1:1">1:1</option>
                <option value="1:N">1:N (origen 1, destino N)</option>
                <option value="N:M">N:M</option>
              </select>
            </label>
            <label>
              Participación del origen
              <select
                value={relacion.participacionOrigen}
                onChange={(e) =>
                  editarRelacion(i, 'participacionOrigen', e.target.value as Participacion)
                }
              >
                <option value="opcional">opcional</option>
                <option value="obligatoria">obligatoria</option>
              </select>
            </label>
            <label>
              Participación del destino
              <select
                value={relacion.participacionDestino}
                onChange={(e) =>
                  editarRelacion(i, 'participacionDestino', e.target.value as Participacion)
                }
              >
                <option value="opcional">opcional</option>
                <option value="obligatoria">obligatoria</option>
              </select>
            </label>
            <label>
              Atributos propios de la relación (por comas, opcional)
              <input
                value={relacion.atributos}
                maxLength={200}
                placeholder="p. ej. fecha_prestamo"
                onChange={(e) => editarRelacion(i, 'atributos', e.target.value)}
              />
            </label>
            <label>
              Rol para FK reflexiva (opcional)
              <input
                value={relacion.rol}
                maxLength={40}
                placeholder="p. ej. supervisor"
                onChange={(e) => editarRelacion(i, 'rol', e.target.value)}
              />
            </label>
            <button
              onClick={() =>
                aplicar({
                  ...entrada,
                  relaciones: entrada.relaciones.filter((_, j) => j !== i),
                })
              }
            >
              Eliminar relación {relacion.nombre || i + 1}
            </button>
          </div>
        </fieldset>
      ))}
      <div className="fila" role="group" aria-label="Controles de relaciones">
        <button onClick={anadirRelacion}>Añadir relación</button>
        <button onClick={reiniciar}>Reiniciar</button>
      </div>

      {error && (
        <p role="alert">
          {error} Se sigue mostrando la última conversión válida (anterior), que no refleja la
          edición actual.
        </p>
      )}

      <section aria-live="polite">
        <h2>Tablas resultantes{error ? ' (anteriores, válidas)' : ''}</h2>
        <p>
          Se obtuvieron {resultado.tablas.length} tablas:{' '}
          {resultado.tablas.map((t) => t.nombre).join(', ')}.
        </p>
        {resultado.explicaciones.map((explicacion) => (
          <p key={explicacion}>{explicacion}</p>
        ))}
      </section>

      {resultado.tablas.map((tabla) => (
        <div className="tabla" key={tabla.nombre}>
          <table>
            <caption>
              Tabla {tabla.nombre}:{' '}
              {tabla.columnas
                .map((c) => `${c.nombre}${c.clave !== '—' ? ` ${c.clave}` : ''}`)
                .join(', ')}
            </caption>
            <thead>
              <tr>
                <th scope="col">Columna</th>
                <th scope="col">Tipo de clave</th>
                <th scope="col">Referencia</th>
                <th scope="col">Restricciones</th>
              </tr>
            </thead>
            <tbody>
              {tabla.columnas.map((columna) => (
                <tr key={columna.nombre}>
                  <th scope="row">{columna.nombre}</th>
                  <td>{columna.clave === '—' ? '— (sin clave)' : columna.clave}</td>
                  <td>{columna.referencia}</td>
                  <td>{columna.restricciones}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  );
}
