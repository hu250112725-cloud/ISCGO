export type Rol='dueño'|'grupo'|'otros';
export type Operacion='leer'|'escribir'|'ejecutar';
export function acceso(roles:Rol,operacion:Operacion,modos:string[]){
 if(modos.length!==3||modos.some(m=>!/^[0-7]{3}$/.test(m))) throw new Error('Cada modo usa tres dígitos del 0 al 7.');
 const i=({'dueño':0,grupo:1,otros:2} as const)[roles], bit={leer:4,escribir:2,ejecutar:1}[operacion];
 const rutas=['/laboratorio','/laboratorio/guias','/laboratorio/guias/notas.txt'];
 const pasos=modos.map((m,j)=>{
  const necesario=j<2?1:bit;
  return {ruta:rutas[j],permiso:j<2?'atravesar':operacion,permitido:(Number(m[i])&necesario)!==0};
 });
 const bloqueo=pasos.find(p=>!p.permitido);
 return {pasos,bloqueo,permitido:!bloqueo};
}
