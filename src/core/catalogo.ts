import index from '../../content/indice.json';
import terminos from '../../content/busqueda.json';
import type {Materia} from './types';
export const indice = index;
export type Entrada = typeof index[number];
const fichas = import.meta.glob<Materia>('../../content/materias/*.json',{import:'default'});
export const normaliza = (value:string) => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
export const canonica = (value:string) => indice.find(e=>e.clave===value.toUpperCase() || e.alias.includes(value.toUpperCase()))?.clave;
export const carga = (clave:string) => fichas[`../../content/materias/${clave}.json`]?.();
export function buscar(query:string,semestre?:number) {
 const tokens=normaliza(query).split(/\s+/).filter(Boolean);
 return indice.filter(e=>{
  if(semestre!==undefined && e.semestre!==semestre) return false;
  const texto=normaliza([e.clave,e.nombre,...e.alias,(terminos as Record<string,string>)[e.clave]??''].join(' '));
  return tokens.every(t=>texto.includes(t));
 });
}
export const disponible=(clave:string)=>Boolean(fichas[`../../content/materias/${clave}.json`]);
