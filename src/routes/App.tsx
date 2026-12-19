import {lazy,Suspense,useEffect,useState,useMemo,useRef,Component} from 'react';
import type {ReactNode} from 'react';
import {buscar,canonica,carga,disponible,indice} from '../core/catalogo';
import type {Entrada} from '../core/catalogo';
import {escribir,guardarArchivo,importar,leer,llave,vacio} from '../core/progreso';
import type {Progreso} from '../core/progreso';
import {referenciaSubtema} from '../core/types';
import type {Materia,Unidad} from '../core/types';
import {ruta} from './rutas';
const herramientas=import.meta.glob<{default:React.ComponentType}>('../herramientas/*/index.tsx');
const fichasDisponibles=indice.filter(e=>disponible(e.clave)).length;
const link=(clave:string)=>`#/materia/${clave}`;
const fuente='https://enlinea.tsj.mx/wp-content/uploads/2025/06/Folleto-Ingenieria-en-Sistemas-Computacionales.pdf#page=2';
class ErrorHerramienta extends Component<{children:ReactNode},{error:boolean}>{
 state={error:false};
 static getDerivedStateFromError(){return {error:true};}
 render(){return this.state.error?<p role="alert">No se pudo cargar la herramienta. Conserva tu avance y vuelve a intentar recargando.</p>:this.props.children;}
}
export function App(){
 const [hash,setHash]=useState(location.hash), [q,setQ]=useState(''),[aviso,setAviso]=useState('');
 const [estado,setEstado]=useState(()=>{try{return {p:leer(localStorage),error:'',soloSesion:false}}catch{return {p:vacio(),error:'No se pudo leer el avance local. Puedes estudiar sin guardar.',soloSesion:false}}});
 const actual=useRef(estado);
 const p=estado.p, r=ruta(hash);
 const clave='clave' in r?canonica(r.clave):undefined;
 useEffect(()=>{const f=()=>{setHash(location.hash);requestAnimationFrame(()=>document.getElementById('contenido')?.focus());};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f);},[]);
 useEffect(()=>{
  const sincronizar=(e:StorageEvent)=>{
   if((e.key!==llave&&e.key!==null)||actual.current.soloSesion)return;
   try{
    if(e.storageArea!==localStorage)return;
    const estado={p:leer(localStorage),error:'',soloSesion:false};
    actual.current=estado;
    setEstado(estado);
   }catch{/* Una señal inválida no elimina el avance visible. */}
  };
  addEventListener('storage',sincronizar);
  return()=>removeEventListener('storage',sincronizar);
 },[]);
 function avanceReciente(){
  if(!actual.current.soloSesion)try{return leer(localStorage);}catch{/* Conserva la copia de esta pestaña. */}
  return actual.current.p;
 }
 function guardar(next:Progreso,reemplazo=false){
  let nuevo={p:next,error:'',soloSesion:false};
  try{
   if(!reemplazo&&actual.current.soloSesion)throw Error('Avance en memoria.');
   escribir(localStorage,next);
  }catch{
   nuevo={p:next,error:'No hay acceso al almacenamiento. El avance queda solo en esta sesión; puedes exportarlo.',soloSesion:true};
  }
  actual.current=nuevo;
  setEstado(nuevo);
 }
 function favorito(k:string){
  const añadir=!p.favoritos.includes(k);
  const base=avanceReciente();
  const otros=base.favoritos.filter(x=>x!==k);
  guardar({...base,favoritos:añadir?[...otros,k]:otros});
 }
 function completar(k:string,u:string){
  const añadir=!p.terminadas[k]?.includes(u);
  const base=avanceReciente();
  const otros=(base.terminadas[k]??[]).filter(x=>x!==u);
  guardar({...base,terminadas:{...base.terminadas,[k]:añadir?[...otros,u]:otros}});
 }
 const [ficha,setFicha]=useState<Materia>(),[errorFicha,setErrorFicha]=useState('');
 useEffect(()=>{let sigue=true;setFicha(undefined);setErrorFicha(''); if(clave)carga(clave)?.then(x=>{if(sigue)setFicha(x)}).catch(()=>{if(sigue)setErrorFicha('No se pudo cargar la ficha.');});return()=>{sigue=false;};},[clave]);
 const curso=indice.find(x=>x.clave===clave);
 const herramienta=useMemo(()=>{const f=herramientas[`../herramientas/${clave}/index.tsx`];return f?lazy(f):null},[clave]);
 const H=herramienta;
 const lista=(filas:Entrada[])=>filas.length?<ul className="materias">{filas.map(e=><li key={e.clave}><a href={link(e.clave)}><strong>{e.nombre}</strong></a><small>{e.clave} · Semestre {e.semestre} · {e.creditos} créditos · {disponible(e.clave)?'Ficha disponible':'En preparación'}</small></li>)}</ul>:<p>No se encontraron materias.</p>;
 return <><a className="salto" href="#contenido" onClick={e=>{e.preventDefault();document.getElementById('contenido')?.focus();}}>Saltar al contenido</a><header><a className="marca" href="#/">Apuntes ISC</a><nav aria-label="Principal"><a href="#/">Retícula</a><a href="#/guardados">Guardados</a><a href="#/requisitos">Requisitos</a></nav></header>
 <main id="contenido" tabIndex={-1}>
 {estado.error&&<p role="alert">{estado.error}</p>}
 {(r.tipo==='inicio'||r.tipo==='semestre')&&<><p className="etiqueta">INGENIERÍA EN SISTEMAS COMPUTACIONALES</p><h1>{r.tipo==='semestre'?'Semestre '+r.semestre:'Tu mapa de estudio'}</h1><p>Explora las {indice.length} materias del plan ISIC-2010-224. Hay {fichasDisponibles} fichas disponibles; el resto se indica como «En preparación».</p><label>Buscar por materia, clave o tema <input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Ej. calculo o AEC-1008"/></label><nav className="semestres" aria-label="Semestres">{Array.from({length:9},(_,i)=>i+1).map(n=><a key={n} href={'#/semestre/'+n} aria-current={r.tipo==='semestre'&&r.semestre===n?'page':undefined}>{n}</a>)}</nav>{lista(buscar(q,r.tipo==='semestre'?r.semestre:undefined))}</>}
 {r.tipo==='guardados'&&<><h1>Guardados</h1><p>El avance y los favoritos quedan en este navegador. Exporta una copia para moverlos a otro dispositivo.</p>{lista(indice.filter(e=>p.favoritos.includes(e.clave)))}<ul>{Object.entries(p.terminadas).filter(([,v])=>v.length).map(([k,v])=><li key={k}><a href={link(k)}>{indice.find(e=>e.clave===k)?.nombre}</a>: {v.length} unidades completadas</li>)}</ul><button onClick={()=>guardarArchivo('avance-isc.json',JSON.stringify(avanceReciente(),null,2),'application/json')}>Exportar avance</button> <button onClick={()=>{if(confirm('¿Borrar avance y favoritos de este navegador?'))guardar(vacio(),true);}}>Borrar avance</button><p><label>Importar avance (reemplaza el actual) <input type="file" accept=".json,application/json" onChange={async e=>{const f=e.currentTarget.files?.[0];if(f)try{if(f.size>100000)throw Error('Archivo demasiado grande.');guardar(importar(await f.text()),true);setAviso('Avance importado.');}catch{setAviso('No se importó: el archivo no tiene un formato de avance válido.');}}}/></label></p><p role="status">{aviso}</p></>}
 {r.tipo==='requisitos'&&<><h1>Créditos y requisitos adicionales</h1><p>La retícula reúne 210 créditos genéricos. El total de referencia es 260 créditos.</p><ul><li>Especialidad: 25 créditos</li><li>Residencia profesional: 10 créditos</li><li>Servicio social: 10 créditos</li><li>Actividades complementarias: 5 créditos</li></ul><p>Confirma los requisitos y las opciones de especialidad con tu unidad académica y periodo. <a href={fuente}>Folleto del Tecnológico Superior de Jalisco, página 2</a>.</p></>}
 {(r.tipo==='invalida'||('clave'in r&&!curso))&&<><h1>Ruta no encontrada</h1><p><a href="#/">Volver a la retícula</a></p></>}
 {curso&&r.tipo==='materia'&&<><p><a href={'#/semestre/'+curso.semestre}>Semestre {curso.semestre}</a> · {curso.clave} · {curso.creditos} créditos</p><h1>{curso.nombre}</h1><button aria-pressed={p.favoritos.includes(curso.clave)} onClick={()=>favorito(curso.clave)}>{p.favoritos.includes(curso.clave)?'Quitar de favoritos':'Guardar en favoritos'}</button>
 {errorFicha&&<p role="alert">{errorFicha}</p>}
 {!ficha&&!errorFicha&&<p>{disponible(curso.clave)?'Cargando ficha…':'Ficha en preparación.'}</p>}
 {ficha&&<><p>Estado de la ficha: {ficha.estado}{ficha.estado==='borrador'?' · Pendiente de revisión cruzada':''}.</p><h2>Programa de referencia</h2>{ficha.satca&&<p>SATCA: {ficha.satca}</p>}<p>{ficha.competencias.join(' ')}</p><p>Conocimientos previos: {ficha.previos.length?ficha.previos.join('; '):'El programa no especifica requisitos previos.'}</p><ul>{ficha.fuentes.map(f=><li key={f.id}><a href={f.url}>{f.institucion} · {f.version}</a> (pp. {f.paginas.join(', ')})</li>)}</ul>{ficha.practicas?.length?<><h3>Prácticas propuestas en el programa</h3><ul>{ficha.practicas.map(t=><li key={t}>{t}</li>)}</ul></>:null}<h2>Unidades</h2><ol>{ficha.unidades.map(u=><li key={u.id}><a href={link(curso.clave)+'/unidad/'+u.id}>{u.titulo}</a> {p.terminadas[curso.clave]?.includes(u.id)?'✓':''}</li>)}</ol>{H&&<a className="boton" href={'#/herramienta/'+curso.clave}>{ficha.herramienta.titulo}</a>}{ficha.herramienta.estado&&<p>Estado de herramienta: {ficha.herramienta.estado}.</p>}{ficha.herramienta.ejemploPrecargado&&<p>Ejemplo de la herramienta: {ficha.herramienta.ejemploPrecargado}</p>}</>}</>}
 {curso&&r.tipo==='unidad'&&<><p><a href={link(curso.clave)}>{curso.nombre}</a> · Unidad {r.unidad}</p>{ficha?.unidades.find(x=>x.id===r.unidad)?<Leccion key={curso.clave+r.unidad} f={ficha} u={ficha.unidades.find(x=>x.id===r.unidad)!} hecho={p.terminadas[curso.clave]?.includes(r.unidad)??false} toggle={()=>completar(curso.clave,r.unidad)}/>:<h1>{disponible(curso.clave)&&!ficha&&!errorFicha?'Cargando unidad…':'Unidad no disponible'}</h1>}</>}
 {curso&&r.tipo==='herramienta'&&<><p><a href={link(curso.clave)}>{curso.nombre}</a></p>{H?<ErrorHerramienta key={curso.clave}><Suspense fallback={<p>Cargando herramienta…</p>}><H/></Suspense></ErrorHerramienta>:<h1>Herramienta en preparación</h1>}</>}
 </main><footer>Apuntes ISC · Proyecto estudiantil independiente, sin aval institucional.</footer></>;
}
function Leccion({f,u,hecho,toggle}:{f:Materia;u:Unidad;hecho:boolean;toggle:()=>void}){
 const [respuestas,setRespuestas]=useState<Record<number,number>>({});
 return <><h1>{u.titulo}</h1>{u.estado&&<p>Estado de la unidad: {u.estado}.</p>}{u.objetivo&&<p><strong>Objetivo: </strong>{u.objetivo}</p>}<section><h2>Temario oficial resumido</h2><ul>{u.subtemas.map(s=>{const ref=referenciaSubtema(s,u),fuente=f.fuentes.find(x=>x.id===ref.fuenteId);return <li key={s.id}><strong>{s.id}{s.titulo?' · '+s.titulo:''}</strong> {s.resumen} {s.etiqueta&&<small>{s.etiqueta}</small>} {fuente&&ref.paginas.length>0&&<a href={fuente.url.split('#')[0]+'#page='+ref.paginas[0]}>Fuente, p. {ref.paginas[0]}</a>}</li>})}</ul></section><section>{u.resumen&&<><h2>Explicación</h2><p>{u.resumen}</p></>}<h2>Aplicación a sistemas</h2><p>{u.aplicacion}</p><h2>Ejemplo resuelto{u.ejemplo.titulo?': '+u.ejemplo.titulo:''}</h2>{u.ejemplo.etiqueta&&<small>{u.ejemplo.etiqueta}</small>}<p>{u.ejemplo.enunciado}</p><ol>{u.ejemplo.pasos.map(t=><li key={t}>{t}</li>)}</ol>{u.ejemplo.pruebaEscritorio?.length?<details><summary>Prueba de escritorio</summary><ol>{u.ejemplo.pruebaEscritorio.map((v,i)=><li key={i}>{v}</li>)}</ol></details>:null}<h2>Ejercicios</h2>{u.ejercicios.map(e=><div key={e.enunciado}><p>{e.enunciado}</p><details><summary>Pista</summary><p>{e.pista}</p></details><details><summary>Solución</summary><p>{e.solucion}</p></details>{e.rubrica?.length?<details><summary>Rúbrica</summary><ul>{e.rubrica.map((v,i)=><li key={i}>{v}</li>)}</ul></details>:null}</div>)}<h2>Autoevaluación</h2>{u.preguntas.map((q,i)=><fieldset key={q.enunciado}><legend>{q.enunciado}</legend>{q.opciones.map((o,j)=><label key={o.texto} className="opcion"><input type="radio" name={'pregunta-'+i} checked={respuestas[i]===j} onChange={()=>setRespuestas({...respuestas,[i]:j})}/> {o.texto}</label>)}<p role="status">{respuestas[i]!==undefined?(q.opciones[respuestas[i]].correcta?'Correcto. ':'Revisa. ')+q.opciones[respuestas[i]].retroalimentacion:''}</p></fieldset>)}</section><h2>Recursos</h2><ul>{f.recursos.filter(r=>u.recursoIds.includes(r.id)).map(r=><li key={r.id}>{r.estado==='retirado'?r.titulo:<a href={r.url}>{r.titulo}</a>} · {r.seccion}{r.minuto!=null?' · minuto '+r.minuto:''} · {r.acceso}{r.costo?' · '+r.costo:''} {r.estado!=='verificado'?'('+r.estado+')':''}</li>)}</ul><button aria-pressed={hecho} onClick={toggle}>{hecho?'Unidad completada: desmarcar':'Marcar como completada'}</button></>;
}
