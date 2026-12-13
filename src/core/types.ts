export type EstadoFicha = 'pendiente'|'borrador'|'revisada';
export type Etiqueta = 'oficial'|'propio'|'pendiente';
export interface Fuente {id:string;url:string;institucion:string;version:string;paginas:number[];paginasTexto?:string;consulta:string}
export interface Recurso {id:string;url:string;titulo:string;autor:string;idioma:string;tipo:string;unidad?:string;unidadIds?:string[];seccion:string;minuto?:number|null;acceso:string;costo?:string|null;licencia:string;consulta:string;estado:'verificado'|'pendiente'|'retirado'}
export interface Subtema {id:string;titulo?:string;resumen?:string;fuenteId?:string;paginas?:number[];etiqueta?:Etiqueta}
export interface Unidad {
 id:string;titulo:string;objetivo?:string;resumen?:string;estado?:EstadoFicha;fuenteId?:string;paginas?:number[];
 subtemas:Subtema[];aplicacion:string;
 ejemplo:{enunciado:string;pasos:string[];titulo?:string;etiqueta?:Etiqueta;pruebaEscritorio?:string[]};
 ejercicios:{enunciado:string;pista:string;solucion:string;rubrica?:string[]}[];
 preguntas:{enunciado:string;opciones:{texto:string;correcta:boolean;retroalimentacion:string}[]}[];recursoIds:string[];
}
export interface Materia {clave:string;nombre:string;semestre:number;creditos:number;satca?:string;estado:EstadoFicha;fuentes:Fuente[];competencias:string[];previos:string[];practicas?:string[];unidades:Unidad[];recursos:Recurso[];herramienta:{titulo:string;estado?:EstadoFicha;ejemploPrecargado?:string}}
export function referenciaSubtema(s:Subtema,u:Unidad){
 return {fuenteId:s.fuenteId??u.fuenteId,paginas:s.paginas??u.paginas??[]};
}
