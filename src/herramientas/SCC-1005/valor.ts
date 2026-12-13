type Hipotesis={segmento:string;problema:string;propuesta:string};
export function evaluar(h:Hipotesis,entrevistas:string,confirman:string){
 if([h.segmento,h.problema,h.propuesta].some(v=>v.trim().length<4))throw Error('Define un segmento, un problema y una propuesta específicos.');
 if(!/^\d+$/.test(entrevistas.trim())||!/^\d+$/.test(confirman.trim()))throw Error('Escribe cantidades enteras de entrevistas.');
 const n=Number(entrevistas),x=Number(confirman);
 if(!Number.isSafeInteger(n)||n>1000||x>n)throw Error('Usa de 0 a 1000 entrevistas y confirma como máximo las realizadas.');
 return {n,x,proporcion:n===0?null:x/n};
}
