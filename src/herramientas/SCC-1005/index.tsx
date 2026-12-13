import {useState} from 'react';
import {evaluar} from './valor';
const base={segmento:'Pequeños talleres',problema:'Pierden citas entre mensajes',propuesta:'Agenda sencilla con recordatorio',n:'5',x:'3'};
export default function Valor(){
 const [v,setV]=useState(base);let r:ReturnType<typeof evaluar>|string;
 try{r=evaluar(v,v.n,v.x)}catch(e){r=(e as Error).message}
 return <><h1>Propuesta de valor: hipótesis y evidencia</h1><p>Escribe supuestos y cuenta cuántas entrevistas ficticias confirmaron el problema. No incluyas nombres, teléfonos ni datos reales de entrevistados.</p><div className="fila">{([['segmento','Segmento'],['problema','Problema'],['propuesta','Propuesta'],['n','Entrevistas realizadas'],['x','Entrevistas que confirmaron el problema']] as const).map(([k,t])=><label key={k}>{t}<input value={v[k]} maxLength={120} onChange={e=>setV({...v,[k]:e.target.value})}/></label>)}<button onClick={()=>setV(base)}>Reiniciar ejemplo</button></div>
 {typeof r==='string'?<p role="alert">{r}</p>:<section aria-live="polite"><h2>Hipótesis</h2><p>Para {v.segmento}, que enfrentan «{v.problema}», probar «{v.propuesta}».</p><p>{r.proporcion===null?'Aún no hay entrevistas: reúne evidencia antes de sacar conclusiones.':`${r.x} de ${r.n} (${(r.proporcion*100).toFixed(1)} %) confirmaron el problema en esta muestra. No prueba demanda general ni disposición a pagar.`}</p><p>Siguiente paso: pregunta cuándo ocurrió por última vez, cómo lo resolvieron y qué costo tuvo. Después prueba una opción pequeña y documenta rechazos.</p></section>}</>;
}
