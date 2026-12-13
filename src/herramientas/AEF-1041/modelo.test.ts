import { expect, test } from 'vitest';
import { analizarComparacion, analizarUna, ErrorLogica } from './modelo';

const columna = (texto: string) =>
  analizarUna(texto).filas.map((f) => (f.resultado ? 'V' : 'F')).join('');

function codigo(texto: string): string {
  try {
    analizarUna(texto);
    return 'sin-error';
  } catch (e) {
    return e instanceof ErrorLogica ? e.codigo : 'otro';
  }
}

test('normal: p→q ≡ ¬p∨q y leyes de De Morgan', () => {
  const r = analizarComparacion('p → q', '¬p ∨ q');
  expect(r.equivalentes).toBe(true);
  expect(r.filas.map((f) => (f.a ? 'V' : 'F')).join('')).toBe('VFVV');
  expect(r.resumen).toContain('coinciden en las 4 filas');
  expect(analizarComparacion('¬(p∧q)', '¬p∨¬q').equivalentes).toBe(true);
  expect(columna('¬(p∧q)')).toBe('FVVV');
  expect(analizarComparacion('¬(p∨q)', '¬p∧¬q').equivalentes).toBe(true);
  expect(columna('¬(p∨q)')).toBe('FFFV');
});

test('normal: no equivalentes con primer contraejemplo p=V, q=F', () => {
  const r = analizarComparacion('p∧q', 'p∨q');
  expect(r.equivalentes).toBe(false);
  expect(r.difieren).toBe(2);
  expect(r.contraejemplo).toBe(1);
  expect(r.resumen).toContain('p=V y q=F');
  expect(analizarComparacion('p→q', 'q→p').contraejemplo).toBe(1);
  // Unión de variables: p frente a p∧(q∨¬q) se compara en 4 filas.
  const union = analizarComparacion('p', 'p∧(q∨¬q)');
  expect(union.variables).toEqual(['p', 'q']);
  expect(union.filas).toHaveLength(4);
  expect(union.equivalentes).toBe(true);
});

test('normal: clasificación, operadores y subexpresiones', () => {
  expect(analizarUna('p∨¬p').clasificacion).toEqual({ tipo: 'tautología', verdaderas: 2, total: 2 });
  expect(columna('p∨¬p')).toBe('VV');
  expect(analizarUna('p∧¬p').clasificacion.tipo).toBe('contradicción');
  expect(columna('p∧¬p')).toBe('FF');
  expect(analizarUna('p∧q').clasificacion).toEqual({ tipo: 'contingencia', verdaderas: 1, total: 4 });
  expect(columna('p∧q')).toBe('VFFF');
  expect(columna('p⊕q')).toBe('FVVF');
  expect(columna('p↔q')).toBe('VFFV');
  expect(columna('¬p')).toBe('FV');
  expect(analizarUna('¬p∨q').subexpresiones).toEqual(['¬p', '(¬p ∨ q)']);
});

test('precedencia y asociatividad', () => {
  expect(columna('¬p∧q')).toBe('FFVF'); // (¬p)∧q
  // p∨q∧r = p∨(q∧r): con p=V,q=F,r=F da V; (p∨q)∧r da F.
  expect(analizarUna('p∨q∧r').filas[3].resultado).toBe(true);
  expect(analizarUna('(p∨q)∧r').filas[3].resultado).toBe(false);
  // p→q→r = p→(q→r): con todo F da V; (p→q)→r da F.
  expect(analizarUna('p→q→r').filas[7].resultado).toBe(true);
  expect(analizarUna('(p→q)→r').filas[7].resultado).toBe(false);
});

test('límite: 4 variables = 16 filas, 1 variable, alias y paréntesis redundantes', () => {
  const r = analizarUna('(p∧q)∨(r∧s)');
  expect(r.filas).toHaveLength(16);
  expect(r.clasificacion).toEqual({ tipo: 'contingencia', verdaderas: 7, total: 16 });
  expect(r.filas[0].resultado).toBe(true);
  expect(r.filas[15].resultado).toBe(false);
  expect(columna('p')).toBe('VF');
  expect(columna('((p))')).toBe('VF');
  expect(analizarComparacion('p -> q', '~p | q').equivalentes).toBe(true);
  expect(columna('p <-> q')).toBe('VFFV');
  expect(columna('p ^ q')).toBe('FVVF');
  expect(columna('p & q')).toBe('VFFF');
});

test('inválidas: códigos y mensajes específicos de la especificación', () => {
  expect(codigo('')).toBe('expresion_vacia');
  expect(codigo('   ')).toBe('expresion_vacia');
  expect(codigo('p ∧ $ q')).toBe('simbolo_no_valido');
  expect(() => analizarUna('p ∧ $ q')).toThrow('«$» en la posición 5');
  expect(codigo('p ∧ 1')).toBe('simbolo_no_valido');
  expect(codigo('(p ∧ q')).toBe('parentesis_sin_cerrar');
  expect(() => analizarUna('(p ∧ q')).toThrow('posición 1');
  expect(codigo('p ∧ q)')).toBe('parentesis_sobra');
  expect(() => analizarUna('p ∧ q)')).toThrow('posición 6');
  expect(codigo('p ∧ t')).toBe('variable_no_declarada');
  expect(codigo('P ∧ q')).toBe('variable_no_declarada');
  expect(codigo('p∧q∧r∧s∧t')).toBe('demasiadas_variables');
  expect(codigo('p ∧')).toBe('falta_operando');
  expect(codigo('∧ p')).toBe('falta_operando');
  expect(codigo('p ∧ ∧ q')).toBe('falta_operando');
  expect(codigo('p q')).toBe('falta_operador');
  expect(() => analizarUna('p q')).toThrow('posición 3');
  expect(codigo('p ∧ ()')).toBe('parentesis_vacios');
  expect(codigo('p∧'.repeat(60) + 'p')).toBe('demasiado_larga');
});
