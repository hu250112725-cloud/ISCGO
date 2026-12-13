import {useState} from 'react';
import {coherencia,ejemplo,type Campos} from './modelo';
const textos={objetivo:'Objetivo',variable:'Variable o categoría',unidad:'Unidad o escala',poblacion:'Población',instrumento:'Instrumento'} as const;
export default function Protocolo(){
 const [c,set]=useState(ejemplo),[o,setO]=useState<string[]|null>(()=>coherencia(ejemplo)),[error,setE]=useState('');
 function cambio(p:Partial<Campos>){set({...c,...p});setO(null);setE('');}
 return <><h1>Revisión de coherencia del protocolo</h1><p>Lista de comprobaciones, no calificación ni revisión académica. Usa un caso ficticio: no escribas nombres ni datos de participantes.</p>
 <form onSubmit={e=>{e.preventDefault();try{setO(coherencia(c));setE('');}catch(x){setE((x as Error).message);setO(null);}}}>
 {(Object.keys(textos) as (keyof typeof textos)[]).map(k=><label key={k}>{textos[k]}<input maxLength={160} value={c[k]} onChange={e=>cambio({[k]:e.target.value})}/></label>)}
 <label>Objetivo del diseño<select value={c.diseno} onChange={e=>cambio({diseno:e.target.value as Campos['diseno']})}><option value="medicion">Medir</option><option value="comparacion">Comparar</option><option value="interpretacion">Interpretar experiencias</option></select></label>
 <label>Método<select value={c.metodo} onChange={e=>cambio({metodo:e.target.value as Campos['metodo']})}><option value="entrevista">Entrevista</option><option value="observacional">Observacional</option><option value="experimento">Experimento</option></select></label>
 <label><input type="checkbox" checked={c.causa} onChange={e=>cambio({causa:e.target.checked})}/> Pretendo afirmar causalidad</label>
 <label><input type="checkbox" checked={c.privacidad} onChange={e=>cambio({privacidad:e.target.checked})}/> Tengo un plan de privacidad</label>
 <button>Comprobar protocolo</button><button type="button" onClick={()=>{set(ejemplo);setO(coherencia(ejemplo));setE('');}}>Reiniciar ejemplo</button></form>
 {error&&<p role="alert">{error}</p>}{o&&<><p role="status">{o.length?o.length+' aspectos para revisar.':'Estas comprobaciones no detectaron incoherencias. Aún falta revisión académica.'}</p>{o.length>0&&<ul>{o.map(x=><li key={x}>{x}</li>)}</ul>}</>}</>;
}
