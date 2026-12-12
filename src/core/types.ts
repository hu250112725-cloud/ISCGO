export interface Fuente {id:string;url:string;institucion:string;version:string;paginas:number[];consulta:string}
export interface Recurso {id:string;url:string;titulo:string;autor:string;idioma:string;tipo:string;unidad:string;seccion:string;acceso:string;licencia:string;consulta:string;estado:'verificado'|'pendiente'|'retirado'}
export interface Unidad {
 id:string;titulo:string;subtemas:{id:string;resumen:string;fuenteId:string;paginas:number[]}[];
 aplicacion:string;ejemplo:{enunciado:string;pasos:string[]};ejercicios:{enunciado:string;pista:string;solucion:string}[];
 preguntas:{enunciado:string;opciones:{texto:string;correcta:boolean;retroalimentacion:string}[]}[];recursoIds:string[];
}
export interface Materia {clave:string;nombre:string;semestre:number;creditos:number;estado:'pendiente'|'borrador'|'revisada';fuentes:Fuente[];competencias:string[];previos:string[];practicas?:string[];unidades:Unidad[];recursos:Recurso[];herramienta:{titulo:string}}
