import {useState} from 'react';
import {simular} from './modelo';
const ejemplo={serie:'23,24,23,22,?,25',on:'24',off:'22'};
export default function Sensor(){
 const [s,set]=useState(ejemplo),[r,setR]=useState(()=>simular(ejemplo.serie,24,22)),[err,setErr]=useState('');
 return <><h1>Sensor y LED virtual: dos umbrales</h1><p>Usa lecturas ficticias de temperatura. El LED enciende en el umbral alto y apaga en el bajo. Entre ambos conserva el estado previo. Un dato ausente, indicado con ?, apaga el LED y se muestra como tal. No se conecta a hardware.</p>
 <form onSubmit={e=>{e.preventDefault();try{setR(simular(s.serie,s.on.trim()?Number(s.on):NaN,s.off.trim()?Number(s.off):NaN));setErr('');}catch(x){setErr((x as Error).message);}}}>
 <label>Lecturas en °C<input value={s.serie} maxLength={360} onChange={e=>set({...s,serie:e.target.value})}/></label>
 <label>Umbral de encendido<input inputMode="decimal" value={s.on} onChange={e=>set({...s,on:e.target.value})}/></label>
 <label>Umbral de apagado<input inputMode="decimal" value={s.off} onChange={e=>set({...s,off:e.target.value})}/></label>
 <button>Simular muestras</button><button type="button" onClick={()=>{set(ejemplo);setR(simular(ejemplo.serie,24,22));setErr('');}}>Reiniciar ejemplo</button></form>
 {err&&<p role="alert">{err} Se conserva la simulación anterior.</p>}
 <p role="status">Última muestra: {r.at(-1)?.valido?'LED '+(r.at(-1)?.led?'encendido':'apagado'):'sin datos, LED apagado'}.</p>
 <div className="tabla"><table><caption>Lecturas y estado después de cada muestra</caption><thead><tr><th>Muestra</th><th>Temperatura</th><th>LED</th></tr></thead><tbody>{r.map((x,i)=><tr key={i}><th scope="row">{i+1}</th><td>{x.valido?x.dato+' °C':'Sin datos'}</td><td>{x.led?'Encendido':'Apagado'}</td></tr>)}</tbody></table></div></>;
}
