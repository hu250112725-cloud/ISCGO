import {useState} from 'react';
import {resolver} from './matriz';
const base='2 1 5\n1 -1 1';
export default function Matriz(){
 const [entrada,setEntrada]=useState(base),[i,setI]=useState(0);
 let r:ReturnType<typeof resolver>|string;
 try{r=resolver(entrada.trim().split(/\r?\n/).map(f=>f.trim().split(/\s+/).map(x=>x.trim()===''?NaN:Number(x))));}catch(e){r=(e as Error).message;}
 const f=(x:number)=>Math.abs(x)<1e-9?'0':String(Number(x.toPrecision(6)));
 return <><h1>Sistemas lineales, fila por fila</h1><p>Escribe una ecuación por renglón, separa los números por espacios y pon el término independiente al final. El cálculo usa pivoteo parcial y tolerancia numérica de 10⁻⁹; casos casi singulares pueden requerir verificación simbólica.</p><label>Matriz aumentada<textarea value={entrada} onChange={e=>{setEntrada(e.target.value);setI(0);}} maxLength={360}/></label><button onClick={()=>{setEntrada(base);setI(0)}}>Reiniciar ejemplo</button>
 {typeof r==='string'?<p role="alert">{r}</p>:<><p role="status">Sistema: {r.estado}. {r.solucion.map((x,j)=>`x${j+1} = ${f(x)}`).join(', ')} {r.estado==='infinitas soluciones'?`Variables libres: ${r.libres.map(n=>'x'+n).join(', ')}.`:''}</p>
 <div className="fila"><button onClick={()=>setI(Math.max(0,i-1))} disabled={!i}>Paso anterior</button><button onClick={()=>setI(i+1)} disabled={i+1>=r.pasos.length}>Siguiente paso</button></div>
 <div className="tabla"><table><caption>Paso {i+1} de {r.pasos.length}: {r.pasos[i].operacion}</caption><thead><tr>{r.pasos[i].matriz[0].map((_,j)=><th key={j}>{j===r.pasos[i].matriz.length?'Resultado':'x'+(j+1)}</th>)}</tr></thead><tbody>{r.pasos[i].matriz.map((row,j)=><tr key={j}>{row.map((x,k)=><td key={k}>{f(x)}</td>)}</tr>)}</tbody></table></div></>}</>;
}
