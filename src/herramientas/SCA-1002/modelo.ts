type Estado='ok'|'caida'|'sin-dato'|'mantenimiento';
export function disponibilidad(texto:string,contarMantenimiento:boolean){
 const lineas=texto.trim().split(/\r?\n/);
 if(!texto.trim()||lineas.length>60)throw new Error('Escribe de 1 a 60 intervalos no superpuestos.');
 const totales:Record<Estado,number>={ok:0,caida:0,'sin-dato':0,mantenimiento:0};
 for(const [i,linea] of lineas.entries()){
  const m=/^\s*(\d{1,4})\s*,\s*(ok|caida|sin-dato|mantenimiento)\s*$/.exec(linea);
  if(!m||Number(m[1])<1||Number(m[1])>1440)throw new Error('Fila '+(i+1)+': usa minutos enteros (1–1440), coma y un estado válido.');
  totales[m[2] as Estado]+=Number(m[1]);
 }
 const caida=totales.caida+(contarMantenimiento?totales.mantenimiento:0);
 const sinDato=totales['sin-dato'], observado=totales.ok+caida, incluido=observado+sinDato;
 return {
  totales,observado,incluido,
  excluido:contarMantenimiento?0:totales.mantenimiento,
  disponibilidad:observado?100*totales.ok/observado:null,
  cobertura:incluido?100*observado/incluido:null,
  peor:incluido?100*totales.ok/incluido:null,
  mejor:incluido?100*(totales.ok+sinDato)/incluido:null
 };
}
