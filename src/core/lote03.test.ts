import {describe,expect,it} from 'vitest';
import {resolver} from '../herramientas/ACF-0903/matriz';
import {comparar,vector} from '../herramientas/ACF-0904/vectores';
import {escenario,diferencia} from '../herramientas/ACD-0908/consumo';
import {evaluar} from '../herramientas/SCC-1005/valor';
describe('Matrices',()=>{
 it('resuelve el ejemplo',()=>expect(resolver([[2,1,5],[1,-1,1]]).solucion).toEqual([2,1]));
 it('distingue singulares',()=>{expect(resolver([[1,1,2],[2,2,4]]).estado).toBe('infinitas soluciones');expect(resolver([[1,1,2],[2,2,5]]).estado).toBe('sin solución');});
 it('rechaza dimensiones incompletas',()=>expect(()=>resolver([[2,1],[2,1]])).toThrow());
});
describe('Vectores',()=>{
 it('calcula punto y cruz',()=>expect(comparar([1,2,0],[2,0,1])).toMatchObject({d:2,c:[2,-1,-4]}));
 it('detecta vector nulo y ortogonalidad',()=>{expect(comparar([0,0,0],[1,0,0]).angulo).toBeNull();expect(comparar([1,0,0],[0,1,0]).angulo).toBe(90);});
 it('rechaza valores no finitos o componentes faltantes',()=>{expect(()=>vector('1 2')).toThrow();expect(()=>vector('1 Infinity 3')).toThrow();});
});
describe('Mercado',()=>{
 const h={segmento:'Talleres',problema:'Pierden citas',propuesta:'Agenda ligera'};
 it('calcula proporción de la muestra',()=>expect(evaluar(h,'5','3').proporcion).toBe(.6));
 it('no divide entre cero',()=>expect(evaluar(h,'0','0').proporcion).toBeNull());
 it('rechaza confirmaciones que exceden entrevistas',()=>expect(()=>evaluar(h,'4','5')).toThrow());
});
describe('Agua',()=>{
 it('calcula 900 litros y 37.5 %',()=>expect(diferencia(escenario('30','10','8'),escenario('30','10','5'))).toEqual({ahorro:900,porcentaje:37.5}));
 it('acepta base cero con porcentaje no definido',()=>expect(diferencia(escenario('0','0','0'),0).porcentaje).toBeNull());
 it('rechaza días imposibles',()=>expect(()=>escenario('372','1','1')).toThrow());
});
