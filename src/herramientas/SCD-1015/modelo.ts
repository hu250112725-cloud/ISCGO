export type Estado='A'|'B';
export type Tabla=Record<`${Estado}${'0'|'1'}`,Estado>;
export const paridad:Tabla={A0:'A',A1:'B',B0:'B',B1:'A'};
export function recorrer(tabla:Tabla,fin:Estado,inicio:Estado,cadena:string){
 if(!/^[01]{0,40}$/.test(cadena)) throw new Error('Usa hasta 40 símbolos binarios; vacío representa ε.');
 let estado=inicio; const pasos:{simbolo:string;desde:Estado;hasta:Estado}[]=[];
 for(const simbolo of cadena){
  const desde=estado;estado=tabla[`${desde}${simbolo as '0'|'1'}`];pasos.push({simbolo,desde,hasta:estado});
 }
 return {pasos,estado,acepta:estado===fin};
}
