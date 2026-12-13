import {useState} from 'react';
import {formato,funciones,leerNumero,riemann} from '../../core/calculo';
import type {Funcion} from '../../core/calculo';
import {Plano,trazo} from '../../core/Plano';
const inicio={k:'cuadratica' as Funcion,a:'0',b:'2',n:'4'};
export default function Rectangulos(){
 const [v,setV]=useState(inicio);
 function calcular(){try{const a=leerNumero(v.a,-5,5),b=leerNumero(v.b,-5,5),n=leerNumero(v.n,1,100);return {a,b,...riemann(v.k,a,b,n)};}catch(e){return (e as Error).message;}}
 const r=calcular();
 return <><h1>Rectángulos de Riemann</h1><p>La altura de cada rectángulo se toma en su punto medio. La integral muestra área con signo, no área geométrica total.</p><div className="fila"><label>Función<select value={v.k} onChange={e=>setV({...v,k:e.target.value as Funcion})}>{Object.entries(funciones).map(([k,f])=><option key={k} value={k}>{f.nombre}</option>)}</select></label>{([['a','Límite inferior'],['b','Límite superior'],['n','Rectángulos']] as const).map(([k,n])=><label key={k}>{n}<input inputMode="decimal" value={v[k]} onChange={e=>setV({...v,[k]:e.target.value})}/></label>)}<button onClick={()=>setV(inicio)}>Reiniciar ejemplo</button></div>
 {typeof r==='string'?<p role="alert">{r}</p>:<><p role="status">Suma: {formato(r.suma)}. Integral exacta: {formato(r.exacta)}. Error absoluto: {formato(Math.abs(r.suma-r.exacta))}.</p><Plano titulo="Curva y rectángulos con altura tomada en el punto medio" x0={r.a} x1={r.b} ys={trazo(funciones[v.k].f,r.a,r.b).map(p=>p.y)}>{(X,Y)=><>{r.serie.map(s=><rect key={s.x} x={X(s.x)} y={Math.min(Y(0),Y(s.y))} width={X(s.x+r.dx)-X(s.x)} height={Math.abs(Y(s.y)-Y(0))} fill="#abdcd1" stroke="#005951"/>)}<polyline points={trazo(funciones[v.k].f,r.a,r.b).map(p=>`${X(p.x)},${Y(p.y)}`).join(' ')} fill="none" stroke="#244bb2" strokeWidth="3"/></>}</Plano></>}</>;
}
