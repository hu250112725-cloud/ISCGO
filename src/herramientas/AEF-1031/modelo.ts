// AEF-1031: conversión de entidades y cardinalidades a tablas con claves.
// Selectores cerrados y nombres validados; sin eval ni SQL libre.

export type Cardinalidad = '' | '1:1' | '1:N' | 'N:M';
export type Participacion = 'opcional' | 'obligatoria';

export interface Entidad {
  nombre: string;
  atributos: string[];
  clave: string;
}

export interface Relacion {
  nombre: string;
  origen: string;
  destino: string;
  cardinalidad: Cardinalidad;
  atributos: string[];
  participacionOrigen: Participacion;
  participacionDestino: Participacion;
  /** Nombre de rol para la FK en relaciones reflexivas, p. ej. «supervisor». */
  rol: string;
}

export interface Columna {
  nombre: string;
  clave: 'PK' | 'FK' | 'PK/FK' | '—';
  referencia: string;
  restricciones: string;
}

export interface Tabla {
  nombre: string;
  columnas: Columna[];
}

export interface Resultado {
  tablas: Tabla[];
  explicaciones: string[];
}

export const MAX_ENTIDADES = 6;
export const MAX_ATRIBUTOS = 8;
export const MAX_RELACIONES = 8;

const NOMBRE_VALIDO = /^[\p{L}_][\p{L}\p{N}_]*$/u;

function validarNombre(nombre: string, que: string): void {
  if (nombre.trim() === '') {
    throw new Error(`El nombre de ${que} está vacío: escribe un nombre con letras, dígitos y guion bajo.`);
  }
  if (!NOMBRE_VALIDO.test(nombre.trim())) {
    throw new Error(
      `El nombre «${nombre}» de ${que} no es válido: usa letras, dígitos y guion bajo, sin espacios y sin empezar con dígito.`,
    );
  }
}

function nombreFk(entidadReferenciada: Entidad): string {
  return `${entidadReferenciada.nombre.toLowerCase()}_${entidadReferenciada.clave}`;
}

function columnaUnica(tabla: Tabla, base: string, relacion: string): string {
  if (!tabla.columnas.some((c) => c.nombre === base)) return base;
  const conRelacion = `${base}_${relacion.toLowerCase()}`;
  if (!tabla.columnas.some((c) => c.nombre === conRelacion)) return conRelacion;
  let i = 2;
  while (tabla.columnas.some((c) => c.nombre === `${conRelacion}_${i}`)) i++;
  return `${conRelacion}_${i}`;
}

export function convertir(entidades: Entidad[], relaciones: Relacion[]): Resultado {
  if (entidades.length === 0) {
    throw new Error('Añade al menos una entidad antes de convertir.');
  }
  if (entidades.length > MAX_ENTIDADES) {
    throw new Error(`Máximo ${MAX_ENTIDADES} entidades en esta herramienta.`);
  }
  if (relaciones.length > MAX_RELACIONES) {
    throw new Error(`Máximo ${MAX_RELACIONES} relaciones en esta herramienta.`);
  }

  const porNombre = new Map<string, Entidad>();
  for (const entidad of entidades) {
    validarNombre(entidad.nombre, 'la entidad');
    const claveNombre = entidad.nombre.trim().toLowerCase();
    if (porNombre.has(claveNombre)) {
      throw new Error(
        `Nombre de entidad duplicado: «${entidad.nombre}» ya existe; cada entidad necesita un nombre distinto.`,
      );
    }
    porNombre.set(claveNombre, entidad);
    if (entidad.atributos.length === 0) {
      throw new Error(`La entidad ${entidad.nombre} no tiene atributos: añade al menos su clave.`);
    }
    if (entidad.atributos.length > MAX_ATRIBUTOS) {
      throw new Error(
        `La entidad ${entidad.nombre} supera el máximo de ${MAX_ATRIBUTOS} atributos.`,
      );
    }
    const vistos = new Set<string>();
    for (const atributo of entidad.atributos) {
      validarNombre(atributo, `un atributo de ${entidad.nombre}`);
      const k = atributo.trim().toLowerCase();
      if (vistos.has(k)) {
        throw new Error(
          `Atributo duplicado en ${entidad.nombre}: «${atributo}» aparece dos veces.`,
        );
      }
      vistos.add(k);
    }
    if (entidad.clave.trim() === '') {
      throw new Error(
        `La entidad ${entidad.nombre} no tiene clave: elige el atributo que identifica cada fila antes de convertir.`,
      );
    }
    if (!entidad.atributos.includes(entidad.clave)) {
      throw new Error(
        `La clave «${entidad.clave}» de ${entidad.nombre} no está entre sus atributos: elige una de la lista.`,
      );
    }
  }

  const tablas: Tabla[] = entidades.map((entidad) => ({
    nombre: entidad.nombre,
    columnas: entidad.atributos.map((atributo) => ({
      nombre: atributo,
      clave: atributo === entidad.clave ? ('PK' as const) : ('—' as const),
      referencia: atributo === entidad.clave ? 'clave primaria de la tabla' : '—',
      restricciones: atributo === entidad.clave ? 'NOT NULL, única' : '—',
    })),
  }));
  const tablaDe = (nombre: string): Tabla => {
    const tabla = tablas.find((t) => t.nombre.toLowerCase() === nombre.trim().toLowerCase());
    if (!tabla) throw new Error(`La entidad «${nombre}» no existe.`);
    return tabla;
  };
  const entidadDe = (nombre: string, relacion: string, lado: string): Entidad => {
    const entidad = porNombre.get(nombre.trim().toLowerCase());
    if (!entidad) {
      throw new Error(
        `La relación «${relacion}» apunta a la entidad ${lado} «${nombre}», que no existe o fue borrada: elige una entidad de la lista.`,
      );
    }
    return entidad;
  };

  const explicaciones: string[] = [];

  for (const relacion of relaciones) {
    validarNombre(relacion.nombre, 'la relación');
    if (relacion.cardinalidad === '') {
      throw new Error(
        `La relación ${relacion.nombre} no tiene cardinalidad: elige 1:1, 1:N o N:M.`,
      );
    }
    const origen = entidadDe(relacion.origen, relacion.nombre, 'origen');
    const destino = entidadDe(relacion.destino, relacion.nombre, 'destino');
    const reflexiva = origen === destino;
    if (relacion.rol.trim() !== '') validarNombre(relacion.rol, 'el rol de la relación');
    const vistosRel = new Set<string>();
    for (const atributo of relacion.atributos) {
      validarNombre(atributo, `un atributo de la relación ${relacion.nombre}`);
      const k = atributo.trim().toLowerCase();
      if (vistosRel.has(k)) {
        throw new Error(
          `Atributo duplicado en la relación ${relacion.nombre}: «${atributo}» aparece dos veces.`,
        );
      }
      vistosRel.add(k);
    }

    if (relacion.cardinalidad === '1:N') {
      const tablaN = tablaDe(destino.nombre);
      const base = reflexiva
        ? `${(relacion.rol.trim() || relacion.nombre).toLowerCase()}_${origen.clave}`
        : nombreFk(origen);
      const fk = columnaUnica(tablaN, base, relacion.nombre);
      const obligatoria = relacion.participacionDestino === 'obligatoria';
      tablaN.columnas.push({
        nombre: fk,
        clave: 'FK',
        referencia: `${origen.nombre}.${origen.clave}`,
        restricciones: obligatoria ? 'NOT NULL' : 'admite nulos (participación opcional)',
      });
      for (const atributo of relacion.atributos) {
        tablaN.columnas.push({
          nombre: columnaUnica(tablaN, atributo, relacion.nombre),
          clave: '—',
          referencia: `atributo de la relación ${relacion.nombre}`,
          restricciones: '—',
        });
      }
      explicaciones.push(
        reflexiva
          ? `«${relacion.nombre}» es reflexiva 1:N: la FK ${fk} va en la misma tabla ${destino.nombre} con nombre de rol, referenciando ${origen.nombre}.${origen.clave}${obligatoria ? ' y es NOT NULL porque la participación es obligatoria' : ' y admite nulos porque la participación es opcional'}.`
          : `«${relacion.nombre}» es 1:N: la FK ${fk} va en ${destino.nombre} (el lado N), porque cada fila de ${destino.nombre} se relaciona con un solo ${origen.nombre} y la FK guarda ese único valor sin repetir filas${obligatoria ? '; es NOT NULL porque la participación del lado N es obligatoria' : '; admite nulos porque la participación del lado N es opcional'}.`,
      );
    } else if (relacion.cardinalidad === '1:1') {
      // La FK va en la entidad con participación obligatoria; si ninguna
      // (o ambas) lo es, la herramienta elige la segunda y lo declara.
      const enOrigen =
        relacion.participacionOrigen === 'obligatoria' &&
        relacion.participacionDestino !== 'obligatoria';
      const duena = enOrigen ? origen : destino;
      const referenciada = enOrigen ? destino : origen;
      const tabla = tablaDe(duena.nombre);
      const base = reflexiva
        ? `${(relacion.rol.trim() || relacion.nombre).toLowerCase()}_${referenciada.clave}`
        : nombreFk(referenciada);
      const fk = columnaUnica(tabla, base, relacion.nombre);
      const obligatoria = enOrigen
        ? relacion.participacionOrigen === 'obligatoria'
        : relacion.participacionDestino === 'obligatoria';
      tabla.columnas.push({
        nombre: fk,
        clave: 'FK',
        referencia: `${referenciada.nombre}.${referenciada.clave}`,
        restricciones: obligatoria ? 'única, NOT NULL' : 'única (admite nulos)',
      });
      for (const atributo of relacion.atributos) {
        tabla.columnas.push({
          nombre: columnaUnica(tabla, atributo, relacion.nombre),
          clave: '—',
          referencia: `atributo de la relación ${relacion.nombre}`,
          restricciones: '—',
        });
      }
      explicaciones.push(
        `«${relacion.nombre}» es 1:1: no hace falta tabla intermedia; la FK ${fk} va en ${duena.nombre}` +
          (enOrigen
            ? ' porque su participación es obligatoria'
            : relacion.participacionDestino === 'obligatoria'
              ? ' porque su participación es obligatoria'
              : ' (la herramienta elige la segunda entidad y lo declara)') +
          ` y lleva restricción de unicidad para no degradar a 1:N${obligatoria ? ', además de NOT NULL' : ''}.`,
      );
    } else {
      // N:M: tabla intermedia destino+origen (LibroAutor para Autor N:M Libro).
      let nombreIntermedia = reflexiva
        ? `${origen.nombre}${relacion.nombre[0].toUpperCase()}${relacion.nombre.slice(1)}`
        : `${destino.nombre}${origen.nombre}`;
      if (tablas.some((t) => t.nombre.toLowerCase() === nombreIntermedia.toLowerCase())) {
        nombreIntermedia = `${nombreIntermedia}_${relacion.nombre}`;
      }
      const fkDestino = reflexiva
        ? `${(relacion.rol.trim() || 'destino').toLowerCase()}_${destino.clave}`
        : nombreFk(destino);
      let fkOrigen = reflexiva
        ? `origen_${origen.clave}`
        : nombreFk(origen);
      if (fkOrigen === fkDestino) fkOrigen = `origen_${origen.clave}`;
      const intermedia: Tabla = {
        nombre: nombreIntermedia,
        columnas: [
          {
            nombre: fkDestino,
            clave: 'PK/FK',
            referencia: `${destino.nombre}.${destino.clave}`,
            restricciones: 'NOT NULL, parte de la PK compuesta',
          },
          {
            nombre: fkOrigen,
            clave: 'PK/FK',
            referencia: `${origen.nombre}.${origen.clave}`,
            restricciones: 'NOT NULL, parte de la PK compuesta',
          },
          ...relacion.atributos.map((atributo) => ({
            nombre: atributo,
            clave: '—' as const,
            referencia: `atributo de la relación ${relacion.nombre}`,
            restricciones: '—',
          })),
        ],
      };
      tablas.push(intermedia);
      explicaciones.push(
        `«${relacion.nombre}» es N:M: ninguna tabla puede guardar la lista del otro lado sin repetir filas o usar valores no atómicos, así que se creó la tabla intermedia ${nombreIntermedia} con PK compuesta (${fkDestino}, ${fkOrigen})` +
          (relacion.atributos.length > 0
            ? ` y los atributos propios de la relación (${relacion.atributos.join(', ')}) van en la intermedia.`
            : '.'),
      );
    }
  }

  return { tablas, explicaciones };
}
