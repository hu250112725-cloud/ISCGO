export type Dilema={opcion:string;afectados:{nombre:string;impacto:string;medida:string}[];argumento:string};
export function revisar(d:Dilema){
 if(!d.opcion.trim())throw Error('Describe una decisión concreta.');
 if(d.afectados.length<2||d.afectados.some(a=>!a.nombre.trim()||!a.impacto.trim()||!a.medida.trim()))throw Error('Documenta al menos dos grupos afectados, un efecto y una medida para cada uno.');
 if(new Set(d.afectados.map(a=>a.nombre.trim().toLocaleLowerCase('es-MX'))).size!==d.afectados.length)throw Error('Identifica grupos afectados distintos.');
 if(d.argumento.trim().length<24)throw Error('Explica la razón de tu decisión en al menos 24 caracteres.');
 return d.afectados.map(a=>({nombre:a.nombre.trim(),impacto:a.impacto.trim(),medida:a.medida.trim()}));
}
