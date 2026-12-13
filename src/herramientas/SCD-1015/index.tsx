import {useState} from 'react';
import {paridad,recorrer,type Estado,type Tabla} from './modelo';
export default function Automata(){
 const [tabla,setTabla]=useState(paridad),[fin,setFin]=useState<Estado>('A'),[inicio,setInicio]=useState<Estado>('A'),[cadena,setCadena]=useState('101');
 let r:ReturnType<typeof recorrer>|string;try{r=recorrer(tabla,fin,inicio,cadena);}catch(e){r=(e as Error).message;}
 const trans=Object.entries(tabla);
 return <><h1>Autómata finito de dos estados</h1><p>Alfabeto: 0 y 1. El conjunto de aceptación tiene un estado. Ajusta las cuatro transiciones; el ejemplo acepta una cantidad par de unos.</p>
 <div className="fila"><label>Inicial<select value={inicio} onChange={e=>setInicio(e.target.value as Estado)}><option>A</option><option>B</option></select></label>
 <label>Final<select value={fin} onChange={e=>setFin(e.target.value as Estado)}><option>A</option><option>B</option></select></label>
 <label>Cadena<input value={cadena} maxLength={41} onChange={e=>setCadena(e.target.value)}/></label><button onClick={()=>{setTabla(paridad);setInicio('A');setFin('A');setCadena('101');}}>Reiniciar ejemplo</button></div>
 <div className="fila">{trans.map(([k,v])=><label key={k}>Desde {k[0]} con {k[1]}<select value={v} onChange={e=>setTabla({...tabla,[k as keyof Tabla]:e.target.value as Estado})}><option>A</option><option>B</option></select></label>)}</div>
 <svg role="img" aria-label={trans.map(([k,v])=>k[0]+' con '+k[1]+' va a '+v).join('; ')} viewBox="0 0 300 150" style={{maxWidth:460,width:'100%'}}>
 <defs><marker id="afd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor"/></marker></defs>
 {(['A','B'] as const).map((s,i)=>{const x=i?230:70;return <g key={s}>
 <circle cx={x} cy="75" r="21" stroke="currentColor" fill="none"/>{fin===s&&<circle cx={x} cy="75" r="17" stroke="currentColor" fill="none"/>}<text x={x} y="80" fill="currentColor" textAnchor="middle">{s}</text>{inicio===s&&<path d={`M ${x-40} 75 H ${x-22}`} stroke="currentColor" markerEnd="url(#afd-arrow)"/>}
 {(['0','1'] as const).map((n,j)=>{const destino=tabla[`${s}${n}`];const abajo=i===1;const extremo=abajo?(j?92:84):(j?64:57);const medio=abajo?(j?135:112):(j?37:12);
 const path=destino===s?`M ${x-9} ${j?95:55} C ${x-35} ${j?144:7}, ${x+35} ${j?144:7}, ${x+9} ${j?95:55}`:`M ${x+(i?-16:16)} ${extremo} Q 150 ${medio} ${(i?70:230)+(i?16:-16)} ${extremo}`;
 return <g key={n}><path d={path} stroke="currentColor" fill="none" markerEnd="url(#afd-arrow)"/><text x={destino===s?x:(i?175:125)} y={destino===s?(j?134:25):((extremo+medio)/2+4)} fill="currentColor" textAnchor="middle">{n}</text></g>;
 })}
 </g>;})}</svg>
 {typeof r==='string'?<p role="alert">{r}</p>:<><p role="status">{r.acepta?'Aceptada':'Rechazada'}. Termina en {r.estado}.</p><ol>{r.pasos.map((p,j)=><li key={j}>{p.desde} con {p.simbolo} → {p.hasta}</li>)}</ol></>}</>;
}
