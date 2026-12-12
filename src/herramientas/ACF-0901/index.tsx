import {useState} from 'react';
import {funciones,formato,leerNumero,secante} from '../../core/calculo';
import type {Funcion} from '../../core/calculo';
import {Plano,trazo} from '../../core/Plano';
const inicio={k:'cuadratica' as Funcion,x:'2',h:'1'};
export default function Tangente(){
 const [v,setV]=useState(inicio);
 function calcular(){try{const x=leerNumero(v.x,-5,5),h=leerNumero(v.h,-3,3);return {x,h,...secante(v.k,x,h)};}catch(e){return (e as Error).message;}}
 const r=calcular(),f=funciones[v.k].f;
 return <><h1>De la secante a la tangente</h1><p>La secante usa dos puntos de la curva. Reduce el paso h para comparar su pendiente con la derivada.</p><div className="fila"><label>Función<select value={v.k} onChange={e=>setV({...v,k:e.target.value as Funcion})}>{Object.entries(funciones).map(([k,f])=><option value={k} key={k}>{f.nombre}</option>)}</select></label><label>Punto x<input inputMode="decimal" value={v.x} onChange={e=>setV({...v,x:e.target.value})}/></label><label>Paso h<input inputMode="decimal" value={v.h} onChange={e=>setV({...v,h:e.target.value})}/></label><button onClick={()=>setV(inicio)}>Reiniciar ejemplo</button></div>
 {typeof r==='string'?<p role="alert">{r}</p>:<><p role="status">Secante: {formato(r.pendiente)}. Tangente: {formato(r.tangente)}. Diferencia absoluta: {formato(Math.abs(r.pendiente-r.tangente))}.</p><p>Curva: azul. Secante: naranja discontinua. Tangente: verde continua.</p>{(()=>{const a=Math.min(r.x,r.x+r.h)-.75,b=Math.max(r.x,r.x+r.h)+.75,pts=trazo(f,a,b),s=(x:number)=>r.y+r.pendiente*(x-r.x),t=(x:number)=>r.y+r.tangente*(x-r.x);return <Plano titulo="Curva y comparación de la secante con la tangente" x0={a} x1={b} ys={[...pts.map(p=>p.y),s(a),s(b),t(a),t(b)]}>{(X,Y)=><><polyline points={pts.map(p=>`${X(p.x)},${Y(p.y)}`).join(' ')} fill="none" stroke="#244bb2" strokeWidth="3"/><line x1={X(a)} y1={Y(s(a))} x2={X(b)} y2={Y(s(b))} stroke="#b34d00" strokeDasharray="5 4" strokeWidth="2"/><line x1={X(a)} y1={Y(t(a))} x2={X(b)} y2={Y(t(b))} stroke="#005951" strokeWidth="2"/><circle cx={X(r.x)} cy={Y(r.y)} r="4"/><circle cx={X(r.x+r.h)} cy={Y(r.yh)} r="4"/></>}</Plano>;})()}</>}</>;
}
