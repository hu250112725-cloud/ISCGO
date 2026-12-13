import {useState} from 'react';
import {secuencia} from './modelo';
const ejemplo='Estudiante -> Portal: solicita un laboratorio\nPortal -> Agenda: valida disponibilidad\nAgenda -> Portal: devuelve un horario\nPortal -> Estudiante: muestra confirmación';
export default function Secuencia(){
 const [v,setV]=useState(ejemplo),[r,setR]=useState(()=>secuencia(ejemplo)),[e,setE]=useState('');
 const alto=72+r.mensajes.length*58, ancho=r.participantes.length*170;
 const pos=(x:string)=>85+r.participantes.indexOf(x)*170;
 return <><h1>Diagrama de secuencia desde una historia</h1><p>Escribe mensajes en orden. Este diagrama representa un camino; para un rechazo o una alternativa, crea una segunda historia.</p>
 <form onSubmit={ev=>{ev.preventDefault();try{setR(secuencia(v));setE('');}catch(x){setE((x as Error).message);}}}>
 <label>Historia de mensajes<textarea rows={6} maxLength={1800} value={v} onChange={ev=>setV(ev.target.value)}/></label>
 <button>Dibujar secuencia</button><button type="button" onClick={()=>{setV(ejemplo);setR(secuencia(ejemplo));setE('');}}>Reiniciar ejemplo</button></form>
 {e&&<p role="alert">{e} Se conserva el último diagrama válido.</p>}
 <p role="status">{r.mensajes.length} {r.mensajes.length===1?'mensaje':'mensajes'} entre {r.participantes.length} participantes.</p>
 <div className="tabla" tabIndex={0} aria-label="Diagrama desplazable"><svg role="img" aria-label="Diagrama de secuencia; versión textual a continuación." width={ancho} height={alto}>
 <defs><marker id="secuencia-flecha" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="currentColor"/></marker></defs>
 {r.participantes.map(p=><g key={p}><text x={pos(p)} y="25" textAnchor="middle" textLength={p.length>19?145:undefined} lengthAdjust="spacingAndGlyphs" fill="currentColor">{p}</text><line x1={pos(p)} x2={pos(p)} y1="35" y2={alto-12} stroke="currentColor" strokeDasharray="6 6"/></g>)}
 {r.mensajes.map((p,i)=><g key={i}><line x1={pos(p.origen)} x2={pos(p.destino)} y1={62+i*58} y2={62+i*58} stroke="currentColor" markerEnd="url(#secuencia-flecha)"/><text x={(pos(p.origen)+pos(p.destino))/2} y={54+i*58} textAnchor="middle" fill="currentColor">Mensaje {i+1}</text></g>)}
 </svg></div><ol aria-label="Mensajes en orden">{r.mensajes.map((p,i)=><li key={i}>{p.origen} → {p.destino}: {p.mensaje}</li>)}</ol></>;
}
