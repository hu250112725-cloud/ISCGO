import {useState} from 'react';
import {euler} from './euler';
const ej={k:'-1',y:'1',t:'1',n:'10'};
const fmt=(x:number)=>new Intl.NumberFormat('es-MX',{maximumFractionDigits:6}).format(x);
export default function Euler(){
 const [s,set]=useState(ej);let r:ReturnType<typeof euler>|string;
 try{const num=(v:string)=>v.trim()?Number(v):NaN;r=euler(num(s.k),num(s.y),num(s.t),num(s.n));}catch(e){r=(e as Error).message}
 return <><h1>Euler frente a la solución exacta</h1><p>Modelo y′ = k·y, con y(0)=y₀. Euler usa la pendiente actual; la solución de referencia es y₀eᵏᵗ.</p><div className="fila">{([['k','Coeficiente k'],['y','Valor inicial y₀'],['t','Tiempo final'],['n','Pasos']] as const).map(([k,t])=><label key={k}>{t}<input value={s[k]} inputMode="decimal" onChange={e=>set({...s,[k]:e.target.value})}/></label>)}<button onClick={()=>set(ej)}>Reiniciar ejemplo</button></div>
 {typeof r==='string'?<p role="alert">{r}</p>:<><p role="status">Euler: {fmt(r.filas.at(-1)!.y)}. Exacta: {fmt(r.filas.at(-1)!.exacta)}. Error absoluto: {fmt(r.filas.at(-1)!.error)}.</p>{Math.abs(1+Number(s.k)*r.h)>1&&Number(s.k)<0&&<p>Advertencia: con este paso Euler puede crecer en vez de decaer.</p>}<div className="tabla"><table><caption>Trayectoria con h={fmt(r.h)}</caption><thead><tr><th>Paso</th><th>Tiempo</th><th>Euler</th><th>Exacta</th></tr></thead><tbody>{r.filas.map(f=><tr key={f.i}><th scope="row">{f.i}</th><td>{fmt(f.x)}</td><td>{fmt(f.y)}</td><td>{fmt(f.exacta)}</td></tr>)}</tbody></table></div></>}</>;
}
