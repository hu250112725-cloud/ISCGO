import {describe,expect,it} from 'vitest';
import {buscar,canonica,indice} from './catalogo';
import {escribir,importar,leer,vacio} from './progreso';
import {ruta} from '../routes/rutas';
describe('Retícula',()=>{
 it('mantiene 46 materias, 210 créditos y 23 claves por agente',()=>{expect(indice).toHaveLength(46);expect(indice.reduce((s,e)=>s+e.creditos,0)).toBe(210);expect(indice.filter(e=>e.responsable==='Dot')).toHaveLength(23);});
 it('busca sin tildes, por alias o subtema',()=>{expect(buscar('calculo').map(e=>e.clave)).toContain('ACF-0901');expect(canonica('scd-1008')).toBe('AED-1285');expect(canonica('SCD-1020')).toBe('AED-1286');expect(buscar('razones').map(e=>e.clave)).toContain('AEC-1008');});
 it('acepta rutas directas y rechaza rutas inválidas',()=>{expect(ruta('#/materia/AEC-1008/unidad/3')).toEqual({tipo:'unidad',clave:'AEC-1008',unidad:'3'});expect(ruta('#/semestre/10')).toEqual({tipo:'invalida'});});
 it('restaura progreso y rechaza archivos de estructura inválida',()=>{const data=new Map<string,string>();const s={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}};const p={...vacio(),favoritos:['AEC-1008'],terminadas:{'AEC-1008':['3']}};escribir(s,p);expect(leer(s)).toEqual(p);expect(()=>importar('{"version":1,"favoritos":["MAL"],"terminadas":{}}')).toThrow();});
});
