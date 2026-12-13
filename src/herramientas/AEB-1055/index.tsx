import {useState} from 'react';
import {documento} from './modelo';
const ejemplo={html:'<article class="tarjeta">\n  <h2>Guía de estudio</h2>\n  <p>Practica con el modelo de caja.</p>\n</article>',css:'.tarjeta { box-sizing: border-box; width: 200px; padding: 12px; border-width: 2px; border-style: solid; border-color: #285699; background-color: #eef5ff; }'};
export default function Vista(){
 const [v,set]=useState(ejemplo),[vista,setVista]=useState(()=>documento(ejemplo.html,ejemplo.css)),[error,setError]=useState(''),[n,setN]=useState(1);
 return <><h1>Vista previa aislada de HTML y CSS</h1><p>Prueba la estructura y la caja con marcado básico. No hay scripts, enlaces, formularios ni recursos externos. Esto no ejecuta aplicaciones ni se conecta a un servidor.</p>
 <details><summary>Etiquetas y estilos admitidos</summary><p>article, section, div, h1, h2, h3, p, ul, ol, li, strong, em y code, con cierre obligatorio. Se admite una clase en minúsculas con guiones y atributo class entre comillas dobles. Para un signo menor o mayor en texto, usa &amp;lt; o &amp;gt;.</p><p>Selector de una etiqueta o clase. Colores hexadecimales en color, border-color y background-color; píxeles enteros o cero en width, max-width, padding, margin, border-width, border-radius y font-size. Se admite solid, dashed o none para border-style, left, center o right para text-align, y content-box o border-box para box-sizing.</p></details>
 <form onSubmit={e=>{e.preventDefault();try{setVista(documento(v.html,v.css));setError('');setN(n+1);}catch(x){setError((x as Error).message);}}}>
 <label>Marcado HTML<textarea rows={7} value={v.html} maxLength={2500} onChange={e=>set({...v,html:e.target.value})}/></label>
 <label>Reglas CSS<textarea rows={6} value={v.css} maxLength={1600} onChange={e=>set({...v,css:e.target.value})}/></label>
 <button>Actualizar vista previa</button><button type="button" onClick={()=>{set(ejemplo);setVista(documento(ejemplo.html,ejemplo.css));setError('');setN(1);}}>Reiniciar ejemplo</button></form>
 {error&&<p role="alert">{error} Se conserva la última vista válida.</p>}
 <p role="status">Versión de vista previa: {n}.</p><iframe title="Resultado de HTML y CSS" sandbox="" referrerPolicy="no-referrer" srcDoc={vista} style={{display:'block',width:'100%',height:240,border:'1px solid currentColor'}}/></>;
}
