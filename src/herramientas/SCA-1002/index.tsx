import {useState} from 'react';
import {disponibilidad} from './modelo';
const ejemplo='84,ok\n6,caida\n10,sin-dato\n5,mantenimiento';
const fmt=(n:number|null)=>n===null?'no calculable':new Intl.NumberFormat('es-MX',{maximumFractionDigits:2}).format(n)+' %';
export default function Disponibilidad(){
 const [texto,setTexto]=useState(ejemplo),[m,setM]=useState(false),[r,setR]=useState(()=>disponibilidad(ejemplo,false)),[error,setE]=useState('');
 return <><h1>Disponibilidad en intervalos simulados</h1><p>Escribe minutos y estado por fila: ok, caida, sin-dato o mantenimiento. Usa intervalos que no se superponen. La medición excluye periodos sin datos y, por defecto, mantenimiento. El rango supone primero que todos los minutos desconocidos fueron de caída y luego que todos estuvieron operativos.</p>
 <form onSubmit={e=>{e.preventDefault();try{setR(disponibilidad(texto,m));setE('');}catch(x){setE((x as Error).message);}}}>
 <label>Intervalos ficticios<textarea value={texto} maxLength={1800} rows={6} onChange={e=>setTexto(e.target.value)}/></label>
 <label><input type="checkbox" checked={m} onChange={e=>setM(e.target.checked)}/> Contar el mantenimiento como no disponible</label>
 <button>Calcular disponibilidad</button><button type="button" onClick={()=>{setTexto(ejemplo);setM(false);setR(disponibilidad(ejemplo,false));setE('');}}>Reiniciar ejemplo</button></form>
 {error&&<p role="alert">{error} Se conserva el resultado anterior.</p>}
 <p role="status">Disponibilidad observada: {fmt(r.disponibilidad)}. Cobertura: {fmt(r.cobertura)}.</p>
 <dl><dt>Minutos operativos conocidos</dt><dd>{r.totales.ok}</dd><dt>Minutos medidos</dt><dd>{r.observado}</dd><dt>Minutos incluidos</dt><dd>{r.incluido}</dd><dt>Minutos excluidos por mantenimiento</dt><dd>{r.excluido}</dd><dt>Rango posible en los minutos incluidos</dt><dd>{r.peor===null?'No hay minutos incluidos.':fmt(r.peor)+' a '+fmt(r.mejor)}</dd></dl></>;
}
