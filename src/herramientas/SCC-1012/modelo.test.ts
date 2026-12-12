import { expect, test } from 'vitest';
import { LABERINTO_INICIAL, buscar, comparar, editarCelda } from './modelo';

test('normal: laberinto precargado BFS 18/10, DFS 13/12, A* 11/10', () => {
  const [bfs, dfs, astar] = comparar(LABERINTO_INICIAL);
  expect(bfs.expandidos).toHaveLength(18);
  expect(bfs.pasosCamino).toBe(10);
  expect(bfs.optimo).toBe(true);
  expect(dfs.expandidos).toHaveLength(13);
  expect(dfs.pasosCamino).toBe(12);
  expect(dfs.optimo).toBe(false);
  expect(astar.expandidos).toHaveLength(11);
  expect(astar.pasosCamino).toBe(10);
  expect(astar.optimo).toBe(true);
  expect(bfs.camino?.map((p) => `(${p.fila},${p.columna})`).join('→')).toBe(
    '(0,0)→(0,1)→(0,2)→(0,3)→(1,3)→(2,3)→(2,2)→(2,1)→(2,0)→(3,0)→(4,0)',
  );
});

test('límite: inicio junto a la meta sin paredes = 1 paso en los tres; rejilla 3×3 válida', () => {
  const junto = ['SG.', '...', '...'];
  for (const r of comparar(junto)) {
    expect(r.pasosCamino).toBe(1);
    expect(r.optimo).toBe(true);
  }
  const minima = buscar(['S..', '...', '..G'], 'A*');
  expect(minima.pasosCamino).toBe(4);
});

test('inválida: meta encerrada sin camino; pared sobre meta e inicio = meta rechazados', () => {
  const encerrada = ['S..', '###', '..G'];
  for (const r of comparar(encerrada)) {
    expect(r.camino).toBeNull();
    expect(r.pasosCamino).toBeNull();
    expect(r.expandidos.length).toBeGreaterThan(0);
  }
  expect(() => editarCelda(LABERINTO_INICIAL, { fila: 4, columna: 0 }, 'pared')).toThrow(
    'pared sobre la meta',
  );
  expect(() => editarCelda(LABERINTO_INICIAL, { fila: 0, columna: 0 }, 'pared')).toThrow(
    'pared sobre el inicio',
  );
  expect(() => editarCelda(LABERINTO_INICIAL, { fila: 4, columna: 0 }, 'inicio')).toThrow(
    'coincidir con la meta',
  );
  expect(() => buscar(['S.', '.G'], 'BFS')).toThrow('entre 3 y 8');
});
