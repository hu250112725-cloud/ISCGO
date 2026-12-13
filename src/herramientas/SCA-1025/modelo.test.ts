import { expect, test } from 'vitest';
import { CONSULTA_GUIADA, ejecutar, estadoPrecargado } from './modelo';

test('normal: la consulta guiada devuelve Ana 900 y Beto 300 en ese orden', () => {
  const { resultado } = ejecutar(estadoPrecargado(), CONSULTA_GUIADA);
  expect(resultado.filas).toEqual([
    ['Ana', 900],
    ['Beto', 300],
  ]);
});

test('límite: ciudad sin clientes es válida y muestra «sin resultados»; reiniciar restaura', () => {
  const { resultado } = ejecutar(
    estadoPrecargado(),
    "SELECT nombre FROM clientes WHERE ciudad = 'Mérida'",
  );
  expect(resultado.filas).toEqual([]);
  expect(resultado.mensaje).toContain('Sin resultados');
  const modificada = ejecutar(
    estadoPrecargado(),
    "INSERT INTO clientes (id, nombre, ciudad, correo) VALUES (4, 'Dora', 'CDMX', 'dora@ejemplo.invalid')",
  ).estado;
  expect(modificada.tablas.clientes.filas).toHaveLength(4);
  const reiniciada = estadoPrecargado();
  expect(reiniciada.tablas.clientes.filas).toHaveLength(3);
  expect(reiniciada.tablas.pedidos.filas).toHaveLength(3);
});

test('inválida: sintaxis, clave foránea y CHECK se rechazan sin alterar las tablas', () => {
  const base = estadoPrecargado();
  expect(() => ejecutar(base, 'SELEC nombre FORM clientes')).toThrow('Error de sintaxis');
  expect(() =>
    ejecutar(base, "INSERT INTO pedidos (id, cliente_id, producto, cantidad, precio) VALUES (9, 99, 'X', 1, 10)"),
  ).toThrow('clave foránea');
  expect(() =>
    ejecutar(base, "INSERT INTO pedidos (id, cliente_id, producto, cantidad, precio) VALUES (9, 1, 'X', 0, 10)"),
  ).toThrow('CHECK');
  expect(base.tablas.pedidos.filas).toHaveLength(3);
});

test('retos: LEFT JOIN con Cora en 0, GRANT denegado, ROLLBACK y parámetro anti-inyección', () => {
  const left = ejecutar(
    estadoPrecargado(),
    'SELECT c.nombre, COALESCE(SUM(p.cantidad * p.precio), 0) AS ventas FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id GROUP BY c.nombre ORDER BY ventas DESC',
  ).resultado;
  expect(left.filas).toEqual([
    ['Ana', 900],
    ['Beto', 300],
    ['Cora', 0],
  ]);
  expect(() => ejecutar(estadoPrecargado(), 'GRANT SELECT ON clientes TO ana')).toThrow(
    'SQLite no tiene usuarios',
  );
  let estado = ejecutar(estadoPrecargado(), 'BEGIN').estado;
  estado = ejecutar(estado, "UPDATE clientes SET ciudad = 'Puebla' WHERE id = 1").estado;
  estado = ejecutar(estado, 'ROLLBACK').estado;
  expect(estado.tablas.clientes.filas[0].ciudad).toBe('CDMX');
  const param = ejecutar(
    estadoPrecargado(),
    'SELECT nombre FROM clientes WHERE ciudad = ?',
    "' OR '1'='1",
  ).resultado;
  expect(param.filas).toEqual([]);
});

test('trigger de auditoría: insertar un pedido agrega la fila de auditoría', () => {
  let estado = ejecutar(
    estadoPrecargado(),
    'CREATE TABLE auditoria (id INTEGER, pedido_id INTEGER, nota TEXT, CHECK (pedido_id > 0))',
  ).estado;
  estado = ejecutar(
    estado,
    "CREATE TRIGGER auditar_pedido AFTER INSERT ON pedidos BEGIN INSERT INTO auditoria (id, pedido_id, nota) VALUES (NEW.id, NEW.id, 'pedido nuevo'); END",
  ).estado;
  estado = ejecutar(
    estado,
    "INSERT INTO pedidos (id, cliente_id, producto, cantidad, precio) VALUES (4, 3, 'Producto D', 1, 50)",
  ).estado;
  expect(estado.tablas.auditoria.filas).toEqual([
    { id: 4, pedido_id: 4, nota: 'pedido nuevo' },
  ]);
});
