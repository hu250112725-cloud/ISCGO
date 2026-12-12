import {useState} from 'react';
import {vector,comparar} from './vectores';
const init={a:'1 2 0',b:'2 0 1'};
const n=(x:number)=>Number(x.toPrecision(6));
export default function Vectores(){
 const [v,setV]=useState(init);
 let r:ReturnType<typeof comparar>|string;
 try{r=comparar(vector(v.a),vector(v.b))}catch(e){r=(e as Error).message}
 return <><h1>Producto punto y producto cruz</h1><p>Introduce dos vectores de tres componentes. El producto cruz apunta normal al plano cuando los vectores no son paralelos.</p><div className="fila"><label>Vector A<input value={v.a} onChange={e=>setV({...v,a:e.target.value})}/></label><label>Vector B<input value={v.b} onChange={e=>setV({...v,b:e.target.value})}/></label><button onClick={()=>setV(init)}>Reiniciar ejemplo</button></div>
 {typeof r==='string'?<p role="alert">{r}</p>:<section aria-live="polite"><dl><dt>Producto punto A · B</dt><dd>{n(r.d)}</dd><dt>Producto cruz A × B</dt><dd>({r.c.map(n).join(', ')})</dd><dt>Ángulo</dt><dd>{r.angulo===null?'No definido: hay un vector nulo.':n(r.angulo)+'°'}</dd><dt>Área del paralelogramo</dt><dd>{n(Math.hypot(...r.c))}</dd></dl><p>{r.angulo===null?'El vector cero no tiene dirección.':r.c.every(x=>x===0)?'Los vectores son paralelos; el área colapsa a cero.':r.d===0?'Los vectores son ortogonales.':'El signo del producto punto indica si el ángulo es agudo o mayor de 90°.'}</p></section>}</>;
}
