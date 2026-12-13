import {useState} from 'react';
import {cola} from './cola';
const ej={semilla:'7',n:'15',duracion:'2',tasa:'0.4'};
const fmt=(x:number)=>new Intl.NumberFormat('es-MX',{maximumFractionDigits:3}).format(x);
export default function Cola(){
 const [v,set]=useState(ej);let r:ReturnType<typeof cola>|string;
 const num=(x:string)=>x.trim()?Number(x):NaN;
 try{r=cola(num(v.semilla),num(v.n),num(v.duracion),num(v.tasa));}catch(e){r=(e as Error).message}
 return <><h1>Simulador de una fila FIFO</h1><p>Un servidor, llegadas con intervalos exponenciales y servicio de duración fija. Misma semilla y entradas, mismo resultado. La ocupación incluye el tiempo ocioso antes de la primera llegada.</p><div className="fila">{([['semilla','Semilla'],['n','Clientes'],['duracion','Servicio (min)'],['tasa','Llegadas por minuto']] as const).map(([k,t])=><label key={k}>{t}<input value={v[k]} inputMode="decimal" onChange={e=>set({...v,[k]:e.target.value})}/></label>)}<button onClick={()=>set(ej)}>Reiniciar ejemplo</button></div>
 {typeof r==='string'?<p role="alert">{r}</p>:<><p role="status">Espera media: {fmt(r.media)} min. Máxima: {fmt(r.maxima)} min. Ocupación observada: {fmt(100*r.ocupacion)} %.</p>{r.carga>=1&&<p role="alert">Carga teórica igual o mayor que 1: la tasa de llegada alcanza o supera la capacidad. Una corrida finita no demuestra estabilidad.</p>}<div className="tabla"><table><caption>Calendario en minutos</caption><thead><tr><th>Cliente</th><th>Llega</th><th>Inicia</th><th>Espera</th><th>Sale</th></tr></thead><tbody>{r.filas.map(x=><tr key={x.id}><th scope="row">{x.id}</th>{([x.llega,x.empieza,x.espera,x.sale]).map((v,i)=><td key={i}>{fmt(v)}</td>)}</tr>)}</tbody></table></div></>}</>;
}
