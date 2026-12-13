export type Ruta={tipo:'inicio'|'guardados'|'requisitos'|'invalida'}|{tipo:'semestre';semestre:number}|{tipo:'materia'|'herramienta';clave:string}|{tipo:'unidad';clave:string;unidad:string};
export function ruta(hash:string):Ruta {
 const p=hash.replace(/^#\/?/,'').replace(/\/$/,'').split('/');
 if(p.length===1){if(!p[0])return {tipo:'inicio'};if(p[0]==='guardados'||p[0]==='requisitos')return {tipo:p[0]};}
 if(p.length===2&&p[0]==='semestre'&&/^[1-9]$/.test(p[1]))return {tipo:'semestre',semestre:Number(p[1])};
 if(p.length===2&&(p[0]==='materia'||p[0]==='herramienta')&&/^[a-z]{3}-\d{4}$/i.test(p[1]))return {tipo:p[0],clave:p[1].toUpperCase()};
 if(p.length===4&&p[0]==='materia'&&/^[a-z]{3}-\d{4}$/i.test(p[1])&&p[2]==='unidad'&&/^[1-9]\d{0,2}$/.test(p[3]))return {tipo:'unidad',clave:p[1].toUpperCase(),unidad:p[3]};
 return {tipo:'invalida'};
}
