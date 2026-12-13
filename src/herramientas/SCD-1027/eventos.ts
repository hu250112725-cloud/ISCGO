export type Evento='clic'|'tarea'|'lectura';
export function reproducir(eventos:Evento[]){
 if(eventos.length>20||eventos.some(x=>!['clic','tarea','lectura'].includes(x)))throw Error('Usa de 0 a 20 eventos conocidos.');
 const salida:string[]=[];
 for(const [i,e] of eventos.entries()){
  if(e==='clic')salida.push(`${i+1}. El listener de clic actualiza el contador.`);
  if(e==='tarea')salida.push(`${i+1}. Se inicia la tarea; se encola su respuesta.`);
  if(e==='lectura')salida.push(`${i+1}. Se solicita leer datos de ejemplo.`);
 }
 for(const [i,e] of eventos.entries()){
  if(e==='tarea')salida.push(`${i+1}. Se recibe la respuesta de la tarea.`);
  if(e==='lectura')salida.push(`${i+1}. Finaliza la lectura de datos ficticios.`);
 }
 return salida;
}
