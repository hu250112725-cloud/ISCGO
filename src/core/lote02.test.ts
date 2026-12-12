import {describe,it,expect} from 'vitest';
import {secante,riemann,leerNumero} from './calculo';
import {organigrama} from '../herramientas/SCH-1024/arbol';
import {revisar} from '../herramientas/ACA-0907/dilema';
describe('secante',()=>{
 it('cuadrática x=2 y h=1',()=>expect(secante('cuadratica',2,1)).toMatchObject({pendiente:5,tangente:4}));
 it('acepta h negativo y pequeño',()=>expect(secante('cuadratica',2,-.001).pendiente).toBeCloseTo(3.999));
 it('rechaza h=0 y texto vacío',()=>{expect(()=>secante('cuadratica',2,0)).toThrow();expect(()=>leerNumero('',-5,5)).toThrow();});
});
describe('integral',()=>{
 it('aproxima por punto medio',()=>{const r=riemann('cuadratica',0,2,4);expect(r.suma).toBe(2.625);expect(r.exacta).toBeCloseTo(8/3);});
 it('muestra integral con signo y un rectángulo',()=>expect(riemann('cubica',-1,1,1).suma).toBe(0));
 it('rechaza límites invertidos o n decimal',()=>{expect(()=>riemann('seno',2,1,2)).toThrow();expect(()=>riemann('seno',1,2,2.5)).toThrow();});
});
describe('organigrama',()=>{
 it('identifica raíz y conexión sin importar mayúsculas',()=>{const x=organigrama([{rol:'Dirección',jefe:''},{rol:'TI',jefe:'dirección'}]);expect(x.hijos(x.raiz).map(y=>y.rol)).toEqual(['TI']);});
 it('admite un único puesto',()=>expect(organigrama([{rol:'TI',jefe:''}]).total).toBe(1));
 it('detecta ciclos y jefaturas faltantes',()=>{expect(()=>organigrama([{rol:'A',jefe:'B'},{rol:'B',jefe:'A'}])).toThrow(/ciclo/);expect(()=>organigrama([{rol:'A',jefe:'C'}])).toThrow(/no está/);});
});
describe('dilema',()=>{
 const caso={opcion:'Informar',argumento:'Una comunicación oportuna permite reducir el daño evitable.',afectados:[{nombre:'A',impacto:'privacidad',medida:'aviso'},{nombre:'B',impacto:'espera',medida:'soporte'}]};
 it('acepta un caso documentado',()=>expect(revisar(caso)).toHaveLength(2));
 it('acepta dos grupos con la justificación mínima',()=>expect(revisar({...caso,argumento:'abcdefghijklmnopqrstuvwx'})).toHaveLength(2));
 it('detecta duplicados y justificación insuficiente',()=>{expect(()=>revisar({...caso,afectados:[caso.afectados[0],caso.afectados[0]]})).toThrow(/distintos/);expect(()=>revisar({...caso,argumento:'no'})).toThrow(/24/);});
});
