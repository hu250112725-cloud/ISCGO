import {useState} from 'react';
import {organigrama} from './arbol';
import type {Puesto} from './arbol';
const ejemplo=[{rol:'Dirección',jefe:''},{rol:'Desarrollo',jefe:'Dirección'},{rol:'Soporte',jefe:'Dirección'},{rol:'Pruebas',jefe:'Desarrollo'}];
export default function Taller(){
 const [rows,setRows]=useState(ejemplo);
 let resultado:ReturnType<typeof organigrama>|string;
 try{resultado=organigrama(rows);}catch(e){resultado=(e as Error).message;}
 const cambiar=(i:number,k:keyof Puesto,v:string)=>setRows(rows.map((p,j)=>i===j?{...p,[k]:v}:p));
 function render(p:Puesto,h:(p:Puesto)=>Puesto[]){const sub=h(p);return <li key={p.rol}>{p.rol}{sub.length>0&&<ul>{sub.map(n=>render(n,h))}</ul>}</li>}
 return <><h1>Organigrama y cadenas de reporte</h1><p>Escribe quién reporta a quién. Deja sin jefatura al puesto raíz. Este mapa muestra autoridad formal, no todos los vínculos de colaboración.</p>
 <div className="fila"><button disabled={rows.length>=30} onClick={()=>setRows([...rows,{rol:'',jefe:''}])}>Agregar puesto</button><button onClick={()=>setRows(ejemplo)}>Reiniciar ejemplo</button></div>
 {rows.map((p,i)=><fieldset key={i}><legend>Puesto {i+1}</legend><div className="fila"><label>Nombre del puesto<input value={p.rol} maxLength={70} onChange={e=>cambiar(i,'rol',e.target.value)}/></label><label>Jefatura<input value={p.jefe} maxLength={70} onChange={e=>cambiar(i,'jefe',e.target.value)}/></label><button onClick={()=>setRows(rows.filter((_,j)=>i!==j))}>Quitar puesto {i+1}</button></div></fieldset>)}
 <h2>Cadena de reporte</h2>{typeof resultado==='string'?<p role="alert">{resultado}</p>:<><p role="status">{resultado.total} puestos. Raíz: {resultado.raiz.rol}.</p><ul>{render(resultado.raiz,resultado.hijos)}</ul></>}</>;
}
