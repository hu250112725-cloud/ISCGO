type Proceso={id:string;llega:number;cpu:number};
export function procesos(texto:string):Proceso[]{
 const lines=texto.trim().split(/\r?\n/);
 if(lines.length>20||!texto.trim()) throw new Error('Escribe de 1 a 20 procesos.');
 const r=lines.map(l=>{
  const m=/^\s*([A-Za-z0-9]{1,8})\s*,\s*(\d{1,3})\s*,\s*(\d{1,2})\s*$/.exec(l);
  if(!m||Number(m[3])===0) throw new Error('Usa identificador, llegada 0–999 y CPU 1–99, separados por comas.');
  return {id:m[1],llega:Number(m[2]),cpu:Number(m[3])};
 });
 if(new Set(r.map(x=>x.id)).size!==r.length) throw new Error('Los identificadores no se pueden repetir.');
 return r;
}
export function plan(datos:Proceso[],cuanto?:number){
 if(cuanto!==undefined&&(!Number.isInteger(cuanto)||cuanto<1||cuanto>99)) throw new Error('El cuanto debe ser un entero de 1 a 99.');
 const pendientes=datos.map(p=>({...p,resta:p.cpu,primera:-1,fin:-1})).sort((a,b)=>a.llega-b.llega);
 const lista:typeof pendientes=[]; const traza:{id:string;inicio:number;fin:number}[]=[];
 const tareas=[...pendientes]; let t=0,i=0;
 function admitir(){while(i<tareas.length&&tareas[i].llega<=t) lista.push(tareas[i++]);}
 while(i<tareas.length||lista.length){
  if(!lista.length&&i<tareas.length&&t<tareas[i].llega){traza.push({id:'Inactivo',inicio:t,fin:tareas[i].llega});t=tareas[i].llega;}
  admitir();
  const p=lista.shift(); if(!p) break;
  if(p.primera<0) p.primera=t;
  const uso=Math.min(p.resta,cuanto??p.resta);
  traza.push({id:p.id,inicio:t,fin:t+uso});t+=uso;p.resta-=uso;
  admitir(); // Llegadas al límite del turno entran antes que la tarea que vuelve a la cola.
  if(p.resta) lista.push(p);else p.fin=t;
 }
 const filas=tareas.map(p=>({id:p.id,respuesta:p.primera-p.llega,retorno:p.fin-p.llega,espera:p.fin-p.llega-p.cpu}));
 return {traza,filas,espera:filas.reduce((s,p)=>s+p.espera,0)/(filas.length||1)};
}
