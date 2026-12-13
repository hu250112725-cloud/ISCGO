import {useState} from 'react';
import {plan,procesos} from './modelo';
const ejemplo='A,0,5\nB,0,2';
const fmt=(n:number)=>new Intl.NumberFormat('es-MX',{maximumFractionDigits:2}).format(n);
export default function Planificacion(){
 const [entrada,setEntrada]=useState(ejemplo),[q,setQ]=useState('2');
 const [resultado,setResultado]=useState(()=>[plan(procesos(ejemplo)),plan(procesos(ejemplo),2)]);
 const [error,setError]=useState('');
 function calcular(){try{
  const p=procesos(entrada);setResultado([plan(p),plan(p,Number(q))]);setError('');
 }catch(e){setError((e as Error).message);}}
 return <><h1>Planificación FCFS y Round Robin</h1><p>Un núcleo, sin E/S ni costo de cambio. Cada fila: identificador, llegada y ráfaga. Los empates conservan el orden de entrada; las llegadas al final de un turno entran antes de reencolarlo.</p>
 <form onSubmit={e=>{e.preventDefault();calcular();}}><label>Procesos<textarea value={entrada} maxLength={700} rows={5} onChange={e=>setEntrada(e.target.value)}/></label><label>Cuanto<input value={q} onChange={e=>setQ(e.target.value)} inputMode="numeric"/></label><button>Comparar</button><button type="button" onClick={()=>{setEntrada(ejemplo);setQ('2');setResultado([plan(procesos(ejemplo)),plan(procesos(ejemplo),2)]);setError('');}}>Reiniciar ejemplo</button></form>
 {error&&<p role="alert">{error} Se conserva la comparación anterior.</p>}
 <p role="status">Espera media: FCFS {fmt(resultado[0].espera)}; Round Robin {fmt(resultado[1].espera)}.</p>
 {resultado.map((r,i)=><section key={i}><h2>{i===0?'FCFS':'Round Robin'}</h2><div className="tabla"><table><caption>Tiempos por proceso</caption><thead><tr><th>Proceso</th><th>Respuesta</th><th>Retorno</th><th>Espera</th></tr></thead><tbody>{r.filas.map(p=><tr key={p.id}><th scope="row">{p.id}</th><td>{p.respuesta}</td><td>{p.retorno}</td><td>{p.espera}</td></tr>)}</tbody></table></div>
 <details><summary>Ver intervalos de CPU</summary><ol>{r.traza.map(x=><li key={x.inicio}>{x.inicio} a {x.fin}: {x.id}</li>)}</ol></details></section>)}</>;
}
