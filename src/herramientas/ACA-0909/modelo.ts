export type Diseno='medicion'|'comparacion'|'interpretacion';
export type Metodo='entrevista'|'observacional'|'experimento';
export type Campos={objetivo:string;variable:string;unidad:string;poblacion:string;instrumento:string;diseno:Diseno;metodo:Metodo;causa:boolean;privacidad:boolean};
export const ejemplo:Campos={objetivo:'Comparar la duración de registro en dos prototipos',variable:'Tiempo de registro',unidad:'segundos',poblacion:'Personas voluntarias del laboratorio',instrumento:'Cronómetro y formato anónimo de registro',diseno:'comparacion',metodo:'observacional',causa:false,privacidad:true};
export function coherencia(c:Campos){
 const requeridos=[['objetivo',c.objetivo],['variable o categoría',c.variable],['población',c.poblacion],['instrumento',c.instrumento]];
 const faltantes=requeridos.filter(([,v])=>!v.trim()).map(([t])=>t);
 if(faltantes.length)throw new Error('Falta: '+faltantes.join(', ')+'.');
 const observaciones:string[]=[];
 if(c.diseno!=='interpretacion'&&!c.unidad.trim())observaciones.push('Indica una unidad o escala y cómo se mide.');
 if(c.diseno==='interpretacion'&&c.metodo!=='entrevista')observaciones.push('Explica cómo capturarás significados o experiencias con el método elegido.');
 if(c.diseno!=='interpretacion'&&c.metodo==='entrevista')observaciones.push('Explica qué datos observables produce la entrevista y cómo los codificarás de forma comparable.');
 if(c.causa&&c.metodo!=='experimento')observaciones.push('Este diseño no establece causalidad por sí solo; cambia la afirmación o justifica un diseño causal válido.');
 if(c.causa&&c.metodo==='experimento')observaciones.push('Describe asignación y comparación, control de factores, pérdidas y condiciones éticas.');
 if(!c.privacidad)observaciones.push('Explica cómo evitarás datos personales innecesarios y cómo resguardarás lo indispensable.');
 return observaciones;
}
