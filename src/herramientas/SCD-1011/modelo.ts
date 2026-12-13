export function secuencia(texto:string){
 const lineas=texto.trim().split(/\r?\n/);
 if(!texto.trim()||lineas.length>12)throw new Error('Escribe entre 1 y 12 mensajes.');
 const partes=new Set<string>();
 const mensajes=lineas.map((l,i)=>{
  const m=/^\s*([\p{L}][\p{L}\p{N}_ -]{0,23}?)\s*->\s*([\p{L}][\p{L}\p{N}_ -]{0,23}?)\s*:\s*(.{1,80}?)\s*$/u.exec(l);
  if(!m||!m[3].trim())throw new Error('Línea '+(i+1)+': usa Origen -> Destino: mensaje (hasta 80 caracteres).');
  const origen=m[1].trim(),destino=m[2].trim();
  if(origen===destino)throw new Error('Línea '+(i+1)+': usa dos participantes distintos.');
  partes.add(origen);partes.add(destino);
  return {origen,destino,mensaje:m[3]};
 });
 if(partes.size>6)throw new Error('Usa como máximo seis participantes.');
 return {participantes:[...partes],mensajes};
}
