const valido=(n:number)=>Number.isFinite(n)&&n>=-40&&n<=125;
export function simular(texto:string,enciende:number,apaga:number){
 if(!valido(enciende)||!valido(apaga)||apaga>=enciende)throw new Error('Usa umbrales entre −40 y 125 °C; apagar debe ser menor que encender.');
 const muestras=texto.split(',').map(x=>x.trim());
 if(muestras.length>40||!muestras.every(Boolean))throw new Error('Escribe de 1 a 40 lecturas separadas por comas.');
 let led=false;
 return muestras.map(t=>{
  if(t==='?'){led=false;return {dato:null,led,valido:false};}
  const dato=Number(t);
  if(!/^-?\d+(?:\.\d+)?$/.test(t)||!valido(dato))throw new Error('Cada lectura debe estar entre −40 y 125 °C o ser ? (sin dato). Usa punto decimal.');
  if(dato>=enciende)led=true;else if(dato<=apaga)led=false;
  return {dato,led,valido:true};
 });
}
