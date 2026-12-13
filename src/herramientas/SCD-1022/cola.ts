const MOD=4294967296;
export function cola(semilla:number,n:number,servicio:number,tasa:number){
 if(![semilla,n,servicio,tasa].every(Number.isFinite)||!Number.isInteger(semilla)||semilla<0||semilla>=MOD||!Number.isInteger(n)||n<1||n>300||servicio<0.001||servicio>60||tasa<0.001||tasa>10)throw Error('Semilla entera de 0 a 4294967295, de 1 a 300 clientes, servicio entre 0.001 y 60 min y tasa entre 0.001 y 10 clientes/min.');
 let estado=semilla,llega=0,libre=0;
 const filas=Array.from({length:n},(_,i)=>{
  estado=(Math.imul(1664525,estado)+1013904223)>>>0;
  llega+=-Math.log1p(-(estado+.5)/MOD)/tasa;
  const empieza=Math.max(llega,libre),espera=empieza-llega;
  libre=empieza+servicio;return {id:i+1,llega,empieza,espera,sale:libre};
 });
 return {filas,media:filas.reduce((s,x)=>s+x.espera,0)/n,maxima:Math.max(...filas.map(x=>x.espera)),ocupacion:n*servicio/libre,carga:tasa*servicio};
}
