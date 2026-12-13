import { expect, test } from 'vitest';
import { EJEMPLO, calcular } from './modelo';

test('normal: red precargada dura 17, crítica A-B-C-E-F, holgura de D = 1', () => {
  const r = calcular(EJEMPLO);
  expect(r.duracionProyecto).toBe(17);
  expect(r.rutaCritica).toEqual(['A', 'B', 'C', 'E', 'F']);
  const d = r.filas.find((f) => f.id === 'D');
  expect(d).toMatchObject({ es: 7, ef: 12, ls: 8, lf: 13, holgura: 1, critica: false });
  expect(r.filas.find((f) => f.id === 'E')?.es).toBe(13);
  expect(r.filas.find((f) => f.id === 'F')?.ef).toBe(17);
});

test('límite: hito de duración 0 (2 + 0 + 3 = 5, todo crítico) y una sola actividad', () => {
  const conHito = calcular([
    { id: 'A', nombre: 'Inicio', duracion: '2', predecesoras: '' },
    { id: 'B', nombre: 'Hito', duracion: '0', predecesoras: 'A' },
    { id: 'C', nombre: 'Cierre', duracion: '3', predecesoras: 'B' },
  ]);
  expect(conHito.duracionProyecto).toBe(5);
  expect(conHito.filas.every((f) => f.critica && f.holgura === 0)).toBe(true);

  const sola = calcular([{ id: 'A', nombre: 'Única', duracion: '4', predecesoras: '' }]);
  expect(sola.duracionProyecto).toBe(4);
  expect(sola.filas[0]).toMatchObject({ es: 0, ef: 4, ls: 0, lf: 4, holgura: 0 });
});

test('inválidas: ciclo A↔B, duración −1, predecesora desconocida, id duplicado, tabla vacía', () => {
  expect(() =>
    calcular([
      { id: 'A', nombre: 'A', duracion: '1', predecesoras: 'B' },
      { id: 'B', nombre: 'B', duracion: '1', predecesoras: 'A' },
    ]),
  ).toThrow('Ciclo de dependencias');
  expect(() => calcular([{ id: 'A', nombre: 'A', duracion: '-1', predecesoras: '' }])).toThrow(
    'no puede ser negativa',
  );
  expect(() => calcular([{ id: 'A', nombre: 'A', duracion: '366', predecesoras: '' }])).toThrow(
    'supera el máximo de 365',
  );
  expect(() => calcular([{ id: 'A', nombre: 'A', duracion: '1', predecesoras: 'Z' }])).toThrow(
    'la predecesora «Z» no existe',
  );
  expect(() =>
    calcular([
      { id: 'A', nombre: 'A', duracion: '1', predecesoras: '' },
      { id: 'A', nombre: 'Otra', duracion: '2', predecesoras: '' },
    ]),
  ).toThrow('Id duplicado');
  expect(() => calcular([])).toThrow('tabla está vacía');
});
