import {useState} from 'react';
import {acceso,type Rol,type Operacion} from './modelo';
const inicial=['750','750','640'];
const rutas=['Modo de /laboratorio','Modo de /laboratorio/guias','Modo de notas.txt'];
export default function Permisos(){
 const [modos,setModos]=useState(inicial),[rol,setRol]=useState<Rol>('grupo'),[operacion,setOperacion]=useState<Operacion>('leer');
 let r:ReturnType<typeof acceso>|string;try{r=acceso(rol,operacion,modos);}catch(e){r=(e as Error).message;}
 return <><h1>Permisos en un árbol de archivos virtual</h1><p>Modelo simplificado de permisos POSIX. El rol es el mismo en cada nodo y la raíz ya es accesible. Para llegar al archivo se requiere x en cada directorio. No aplica ACL, privilegios especiales, enlaces ni permisos para eliminar archivos. No modifica tu equipo.</p>
 <p>Para cada rol: r vale 4, w vale 2 y x vale 1. El modo contiene dueño, grupo y otros en ese orden.</p>
 <div className="fila">{rutas.map((ruta,j)=><label key={ruta}>{ruta}<input value={modos[j]} maxLength={3} inputMode="numeric" onChange={e=>setModos(modos.map((m,k)=>k===j?e.target.value:m))}/></label>)}</div>
 <div className="fila"><label>Rol<select value={rol} onChange={e=>setRol(e.target.value as Rol)}><option>dueño</option><option>grupo</option><option>otros</option></select></label>
 <label>Operación<select value={operacion} onChange={e=>setOperacion(e.target.value as Operacion)}><option>leer</option><option>escribir</option><option>ejecutar</option></select></label>
 <button onClick={()=>{setRol('grupo');setOperacion('leer');setModos(inicial);}}>Reiniciar ejemplo</button></div>
 {typeof r==='string'?<p role="alert">{r}</p>:<><p role="status">{r.permitido?'Acceso permitido.':'Acceso denegado en '+r.bloqueo?.ruta+'.'}</p><ol>{r.pasos.map(p=><li key={p.ruta}><code>{p.ruta}</code>: {p.permiso}, {p.permitido?'sí':'no'} según el modo.</li>)}</ol></>}</>;
}
