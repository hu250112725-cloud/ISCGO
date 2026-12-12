import {useState} from 'react';
import {diferencia,escenario} from './consumo';
const base=['30','10','8'],propuesta=['30','10','5'];
const f=(x:number)=>new Intl.NumberFormat('es-MX',{maximumFractionDigits:2}).format(x);
export default function Agua(){
 const [a,setA]=useState(base),[b,setB]=useState(propuesta);
 const leer=(x:string[])=>escenario(x[0],x[1],x[2]);let r:{a:number;b:number;ahorro:number;porcentaje:number|null}|string;
 try{const aa=leer(a),bb=leer(b);r={a:aa,b:bb,...diferencia(aa,bb)};}catch(e){r=(e as Error).message;}
 return <><h1>Comparador de consumo de agua</h1><p>Modelo ilustrativo: litros = días × minutos por día × litros por minuto. Iguala el periodo para comparar escenarios o explica la diferencia.</p>{([[a,setA,'Base'],[b,setB,'Propuesta']] as const).map(([x,set,t])=><fieldset key={t}><legend>{t}</legend><div className="fila">{['Días','Minutos diarios','Litros por minuto'].map((n,i)=><label key={n}>{n}<input value={x[i]} inputMode="decimal" onChange={e=>set(x.map((v,j)=>j===i?e.target.value:v))}/></label>)}</div></fieldset>)}
 <button onClick={()=>{setA(base);setB(propuesta)}}>Reiniciar ejemplo</button>{typeof r==='string'?<p role="alert">{r}</p>:<p role="status">Base: {f(r.a)} L. Propuesta: {f(r.b)} L. {r.ahorro<0?'Aumento':'Ahorro'}: {f(Math.abs(r.ahorro))} L. {r.porcentaje===null?'Porcentaje no definido (base cero).':`Cambio relativo: ${f(Math.abs(r.porcentaje))} %${r.porcentaje<0?' más':' de ahorro'}.`}</p>}</>;
}
