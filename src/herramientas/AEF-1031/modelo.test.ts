import { expect, test } from 'vitest';
import { convertir } from './modelo';
import type { Entidad, Relacion } from './modelo';

const entidades: Entidad[] = [
  { nombre: 'Editorial', atributos: ['id', 'nombre'], clave: 'id' },
  { nombre: 'Libro', atributos: ['isbn', 'titulo'], clave: 'isbn' },
  { nombre: 'Autor', atributos: ['id', 'nombre'], clave: 'id' },
];

function relacion(parcial: Partial<Relacion>): Relacion {
  return {
    nombre: 'relacion',
    origen: 'Editorial',
    destino: 'Libro',
    cardinalidad: '1:N',
    atributos: [],
    participacionOrigen: 'opcional',
    participacionDestino: 'opcional',
    rol: '',
    ...parcial,
  };
}

test('normal: biblioteca produce 4 tablas, FK editorial_id en Libro e intermedia LibroAutor', () => {
  const r = convertir(entidades, [
    relacion({ nombre: 'publica', origen: 'Editorial', destino: 'Libro', cardinalidad: '1:N' }),
    relacion({ nombre: 'escribe', origen: 'Autor', destino: 'Libro', cardinalidad: 'N:M' }),
  ]);
  expect(r.tablas.map((t) => t.nombre)).toEqual(['Editorial', 'Libro', 'Autor', 'LibroAutor']);
  const libro = r.tablas.find((t) => t.nombre === 'Libro');
  expect(libro?.columnas).toContainEqual(
    expect.objectContaining({
      nombre: 'editorial_id',
      clave: 'FK',
      referencia: 'Editorial.id',
    }),
  );
  const intermedia = r.tablas.find((t) => t.nombre === 'LibroAutor');
  expect(intermedia?.columnas.map((c) => [c.nombre, c.clave, c.referencia])).toEqual([
    ['libro_isbn', 'PK/FK', 'Libro.isbn'],
    ['autor_id', 'PK/FK', 'Autor.id'],
  ]);
  expect(r.explicaciones.join(' ')).toContain('tabla intermedia LibroAutor');
});

test('límite: 1:1 produce FK única sin tabla intermedia', () => {
  const r = convertir(
    [
      { nombre: 'Persona', atributos: ['id', 'nombre'], clave: 'id' },
      { nombre: 'Pasaporte', atributos: ['numero', 'pais'], clave: 'numero' },
    ],
    [
      relacion({
        nombre: 'tiene',
        origen: 'Persona',
        destino: 'Pasaporte',
        cardinalidad: '1:1',
        participacionDestino: 'obligatoria',
      }),
    ],
  );
  expect(r.tablas).toHaveLength(2);
  const pasaporte = r.tablas.find((t) => t.nombre === 'Pasaporte');
  expect(pasaporte?.columnas).toContainEqual(
    expect.objectContaining({
      nombre: 'persona_id',
      clave: 'FK',
      restricciones: 'única, NOT NULL',
    }),
  );
});

test('límite: reflexiva 1:N pone FK de rol supervisor_id en la misma tabla', () => {
  const r = convertir(
    [{ nombre: 'Empleado', atributos: ['id', 'nombre'], clave: 'id' }],
    [
      relacion({
        nombre: 'supervisa',
        origen: 'Empleado',
        destino: 'Empleado',
        cardinalidad: '1:N',
        rol: 'supervisor',
      }),
    ],
  );
  expect(r.tablas).toHaveLength(1);
  expect(r.tablas[0].columnas).toContainEqual(
    expect.objectContaining({
      nombre: 'supervisor_id',
      clave: 'FK',
      referencia: 'Empleado.id',
    }),
  );
});

test('límite: N:M con atributo propio lo coloca en la intermedia', () => {
  const r = convertir(
    [
      { nombre: 'Alumno', atributos: ['matricula', 'nombre'], clave: 'matricula' },
      { nombre: 'Libro', atributos: ['isbn', 'titulo'], clave: 'isbn' },
    ],
    [
      relacion({
        nombre: 'presta',
        origen: 'Alumno',
        destino: 'Libro',
        cardinalidad: 'N:M',
        atributos: ['fecha_prestamo'],
      }),
    ],
  );
  const intermedia = r.tablas.find((t) => t.nombre === 'LibroAlumno');
  expect(intermedia?.columnas.map((c) => c.nombre)).toEqual([
    'libro_isbn',
    'alumno_matricula',
    'fecha_prestamo',
  ]);
});

test('inválidas: sin clave, sin cardinalidad, destino inexistente y duplicado se rechazan', () => {
  expect(() =>
    convertir([{ nombre: 'Libro', atributos: ['isbn'], clave: '' }], []),
  ).toThrow('La entidad Libro no tiene clave');
  expect(() =>
    convertir(entidades, [relacion({ nombre: 'publica', cardinalidad: '' })]),
  ).toThrow('La relación publica no tiene cardinalidad: elige 1:1, 1:N o N:M');
  expect(() =>
    convertir(entidades, [relacion({ nombre: 'publica', destino: 'Revista' })]),
  ).toThrow('no existe o fue borrada');
  expect(() =>
    convertir(
      [
        { nombre: 'Libro', atributos: ['isbn'], clave: 'isbn' },
        { nombre: 'Libro', atributos: ['id'], clave: 'id' },
      ],
      [],
    ),
  ).toThrow('Nombre de entidad duplicado');
  expect(() =>
    convertir([{ nombre: '1Libro', atributos: ['isbn'], clave: 'isbn' }], []),
  ).toThrow('sin empezar con dígito');
  expect(() =>
    convertir([{ nombre: 'Libro', atributos: ['isbn', 'isbn'], clave: 'isbn' }], []),
  ).toThrow('Atributo duplicado');
});
