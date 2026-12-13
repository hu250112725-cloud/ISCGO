import {useState} from 'react';
import {compilar,type Nodo} from './modelo';
const ejemplo='2 + 3 * 4';
function Arbol({n}:{n:Nodo}){
 return 'valor' in n?<code>{n.valor}</code>:<><code>{n.op}</code><ul><li>Izquierda: <Arbol n={n.izq}/></li><li>Derecha: <Arbol n={n.der}/></li></ul></>;
}
export default function Intermedio(){
 const [v,setV]=useState(ejemplo),[r,setR]=useState(()=>compilar(ejemplo)),[error,setError]=useState('');
 return <><h1>Árbol sintáctico y código intermedio</h1><p>Usa variables ASCII, enteros sin signo, paréntesis y +, −, * y / (escribe el guion normal para restar). No admite asignaciones, llamadas, signo unario ni ejecuta la expresión.</p>
 <form onSubmit={e=>{e.preventDefault();try{setR(compilar(v));setError('');}catch(x){setError((x as Error).message);}}}><label>Expresión<input value={v} maxLength={120} onChange={e=>setV(e.target.value)}/></label><button>Traducir</button><button type="button" onClick={()=>{setV(ejemplo);setR(compilar(ejemplo));setError('');}}>Reiniciar ejemplo</button></form>
 {error&&<p role="alert">{error} Se conserva la traducción anterior.</p>}
 <p role="status">Postfija: {r.post.join(' ')}.</p><h2>Árbol</h2><div className="tabla" tabIndex={0}><Arbol n={r.raiz}/></div><h2>Cuádruplos</h2>
 {r.codigo.length?<ol>{r.codigo.map(x=><li key={x.destino}><code>({x.op}, {x.a}, {x.b}, {x.destino})</code></li>)}</ol>:<p>Un solo operando no requiere temporales.</p>}</>;
}
