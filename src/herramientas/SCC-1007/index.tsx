import {useState} from 'react';
import {casos,criterio,revisar,type Tipo} from './modelo';
type Campos={dado:string;cuando:string;entonces:string};
export default function Requisitos(){
 const [i,setI]=useState(0),[tipo,setTipo]=useState<Tipo>('Funcional'),[juicio,setJuicio]=useState<ReturnType<typeof revisar>>();
 const [v,set]=useState<Campos>({dado:'',cuando:'',entonces:''}),[borrador,mostrar]=useState(''),[error,setError]=useState('');
 const c=casos[i];
 function generar(){try{mostrar(criterio(v.dado,v.cuando,v.entonces));setError('');}catch(e){setError((e as Error).message);}}
 function reiniciar(){setI(0);setTipo('Funcional');setJuicio(undefined);set({dado:'',cuando:'',entonces:''});mostrar('');setError('');}
 function ejemplo(){set({dado:c.condicion,cuando:c.accion,entonces:c.evidencia});mostrar('');setError('');}
 return <><h1>Clasificador de requisitos y criterios</h1><p>Las reglas de dominio pueden originar funciones; clasifica según lo que destaca el enunciado. Revisa luego si tu criterio se puede probar: la herramienta no evalúa su significado.</p>
 <label>Caso<select value={i} onChange={e=>{setI(Number(e.target.value));setJuicio(undefined);set({dado:'',cuando:'',entonces:''});mostrar('');setError('');}}>{casos.map((_,n)=><option key={n} value={n}>Caso {n+1}</option>)}</select></label>
 <p>{c.texto}</p><label>Clasificación<select value={tipo} onChange={e=>{setTipo(e.target.value as Tipo);setJuicio(undefined);}}>{(['Funcional','No funcional','Dominio'] as const).map(t=><option key={t}>{t}</option>)}</select></label>
 <button type="button" onClick={()=>setJuicio(revisar(i,tipo))}>Revisar clasificación</button>
 <p role="status">{juicio&&((juicio.acierto?'Correcto. ':'La mejor clasificación aquí es '+juicio.tipo+'. ')+juicio.razon)}</p>
 <button type="button" onClick={reiniciar}>Reiniciar ejercicio</button><h2>Criterio de aceptación</h2><button type="button" onClick={ejemplo}>Cargar ejemplo</button>
 <form onSubmit={e=>{e.preventDefault();generar();}}>{(['dado','cuando','entonces'] as const).map(k=><label key={k}>{k[0].toUpperCase()+k.slice(1)}<textarea rows={2} maxLength={220} value={v[k]} onChange={e=>set({...v,[k]:e.target.value})}/></label>)}<button>Redactar criterio</button></form>
 {error&&<p role="alert">{error}</p>}{borrador&&<output aria-label="Criterio generado">{borrador}</output>}</>;
}
