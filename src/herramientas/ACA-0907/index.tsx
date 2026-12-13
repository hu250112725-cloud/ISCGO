import {useState} from 'react';
import {revisar} from './dilema';
import type {Dilema} from './dilema';
const ejemplo={opcion:'Desactivar el campo de ubicación hasta tener un uso justificado.',afectados:[{nombre:'Estudiantes',impacto:'Se evita exponer rutas y horarios.',medida:'No pedir la ubicación para marcar asistencia.'},{nombre:'Personal de soporte',impacto:'Debe adaptar la validación de asistencia.',medida:'Probar códigos temporales y ofrecer alternativa accesible.'}],argumento:'La ubicación precisa no es necesaria para el propósito. Elegir la alternativa menos invasiva.'};
const sin=()=>({nombre:'',impacto:'',medida:''});
export default function Debate(){
 const [d,setD]=useState<Dilema>(ejemplo),[mensaje,setMensaje]=useState(''),[salida,setSalida]=useState<ReturnType<typeof revisar>>();
 function editar(n:Dilema){setD(n);setSalida(undefined);setMensaje('');}
 return <><h1>Mapa de un dilema ético</h1><p>Una app de asistencia pide ubicación precisa, aunque otras opciones podían verificar presencia. Compara una decisión y sus consecuencias sin introducir datos reales.</p>
 <div className="fila"><button onClick={()=>editar({opcion:'',afectados:[sin(),sin()],argumento:''})}>Probar otra decisión</button><button onClick={()=>editar(ejemplo)}>Reiniciar ejemplo</button></div>
 <form onSubmit={e=>{e.preventDefault();try{setSalida(revisar(d));setMensaje('Caso completo para discutir. No implica aprobación ética.');}catch(err){setSalida(undefined);setMensaje((err as Error).message)}}}>
 <p><label>Decisión <input value={d.opcion} maxLength={160} onChange={e=>editar({...d,opcion:e.target.value})}/></label></p>
 {d.afectados.map((a,i)=><fieldset key={i}><legend>Grupo {i+1}</legend><div className="fila">{([['nombre','Quién'],['impacto','Efecto'],['medida','Medida de cuidado']] as const).map(([k,t])=><label key={k}>{t}<input value={a[k]} maxLength={140} onChange={e=>editar({...d,afectados:d.afectados.map((b,j)=>i===j?{...b,[k]:e.target.value}:b)})}/></label>)}</div></fieldset>)}
 <p><label>Justificación <textarea value={d.argumento} maxLength={500} onChange={e=>editar({...d,argumento:e.target.value})}/></label></p>
 <div className="fila"><button type="button" disabled={d.afectados.length>=8} onClick={()=>editar({...d,afectados:[...d.afectados,sin()]})}>Agregar grupo</button><button>Revisar razonamiento</button></div></form><p role="status">{mensaje}</p>
 {salida&&<><h2>Mapa de consecuencias</h2><ul>{salida.map(a=><li key={a.nombre}><strong>{a.nombre}</strong>: {a.impacto} Medida: {a.medida}</li>)}</ul><h3>Rúbrica para comparar alternativas</h3><ol><li>Explica cómo comprobaste que el dato era necesario.</li><li>Identifica el riesgo que queda para cada grupo.</li><li>Compara con al menos una opción menos invasiva y di cuándo revisarías la decisión.</li></ol></>}</>;
}
