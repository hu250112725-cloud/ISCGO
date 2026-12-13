import {useMemo,useState} from 'react';
import {reproducir} from './eventos';
import type {Evento} from './eventos';
const ej:Evento[]=['clic','tarea','lectura','clic'];
export default function Eventos(){
 const [e,set]=useState(ej),[p,paso]=useState(0);
 const salida=useMemo(()=>reproducir(e),[e]);
 const cambia=(x:Evento[])=>{set(x);paso(0);};
 return <><h1>Traza de eventos y respuestas</h1><p>Arma una secuencia ficticia. Este modelo ejecuta primero los manejadores de la entrada y después entrega respuestas en orden de registro. Los temporizadores y operaciones reales pueden resolverse en otro orden.</p><div className="fila">{([['clic','Añadir clic'],['tarea','Añadir tarea'],['lectura','Añadir lectura']] as const).map(([id,t])=><button key={id} disabled={e.length>=20} onClick={()=>cambia([...e,id])}>{t}</button>)}<button disabled={!e.length} onClick={()=>cambia(e.slice(0,-1))}>Quitar último</button><button onClick={()=>cambia(ej)}>Reiniciar ejemplo</button></div>
 <p>Entrada: {e.length?e.join(' → '):'vacía'}. Máximo 20 eventos.</p><p role="status">Paso {p} de {salida.length}{!salida.length?' · No hay eventos para procesar.':''}</p>
 <div className="fila"><button onClick={()=>paso(p-1)} disabled={p===0}>Paso anterior</button><button onClick={()=>paso(p+1)} disabled={p===salida.length}>Siguiente paso</button><button onClick={()=>paso(salida.length)} disabled={p===salida.length}>Ver toda la traza</button></div><ol>{salida.slice(0,p).map((x,i)=><li key={i}>{x}</li>)}</ol></>;
}
