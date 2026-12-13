import {canonica} from './catalogo';
export interface Progreso {version:1;favoritos:string[];terminadas:Record<string,string[]>}
export const vacio=():Progreso=>({version:1,favoritos:[],terminadas:{}});
export const llave='apuntes-isc:progreso';
export function importar(raw:string):Progreso {
 if(raw.length>100_000) throw Error('Archivo demasiado grande.');
 const x=JSON.parse(raw);
 if(x?.version!==1||!Array.isArray(x.favoritos)||!x.terminadas||typeof x.terminadas!=='object'||Array.isArray(x.terminadas)) throw Error('Formato de avance no válido.');
 if(!x.favoritos.every((k:unknown)=>typeof k==='string'&&canonica(k)) || Object.entries(x.terminadas).some(([k,v])=>!canonica(k)||!Array.isArray(v)||!v.every(i=>typeof i==='string'&&/^[1-9]\d{0,2}$/.test(i)))) throw Error('Hay claves o unidades no válidas.');
 const terminadas:Record<string,string[]>={};
 for(const [k,v] of Object.entries(x.terminadas)){const id=canonica(k)!;terminadas[id]=[...new Set([...(terminadas[id]??[]),...(v as string[])])];}
 return {version:1,favoritos:[...new Set<string>(x.favoritos.map((k:string)=>canonica(k)!))],terminadas};
}
export const leer=(s:Pick<Storage,'getItem'>):Progreso=>importar(s.getItem(llave)??JSON.stringify(vacio()));
export function escribir(s:Pick<Storage,'setItem'>,p:Progreso){s.setItem(llave,JSON.stringify(p));}
export function guardarArchivo(nombre:string,texto:string,tipo:string){
 const url=URL.createObjectURL(new Blob([texto],{type:tipo}));const a=document.createElement('a');a.href=url;a.download=nombre;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
