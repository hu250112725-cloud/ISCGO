export function escenario(dias:string,volumen:string,caudal:string){
 const valores=[dias,volumen,caudal].map(v=>v.trim()?Number(v):NaN);
 const [d,v,c]=valores;
 if(valores.some(x=>!Number.isFinite(x)||x<0||x>100000)||!Number.isInteger(d)||d>366)throw Error('Captura días enteros de 0 a 366 y cantidades de 0 a 100000.');
 return d*v*c;
}
export function diferencia(base:number,propuesta:number){return {ahorro:base-propuesta,porcentaje:base===0?null:100*(base-propuesta)/base};}
