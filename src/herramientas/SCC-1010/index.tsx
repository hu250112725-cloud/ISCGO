import {useState} from 'react';
import {transforma} from './transforma';
import type {P} from './transforma';
const base={sx:'2',sy:'1',a:'90',tx:'2',ty:'0',orden:'RT' as 'RT'|'TR'};
const vertices:P[]=[[0,0],[2,0],[0,1]];
export default function Grafica(){
 const [v,set]=useState(base);let r:P[]|string;
 const n=(x:string)=>x.trim()?Number(x):NaN;
 try{r=vertices.map(p=>transforma(p,n(v.sx),n(v.sy),n(v.a),n(v.tx),n(v.ty),v.orden))}catch(e){r=(e as Error).message}
 return <><h1>Transformaciones de un triángulo</h1><p>Escala respecto del origen y cambia el orden de rotación y traslación. Las etiquetas muestran coordenadas cartesianas; x crece a la derecha, y hacia arriba.</p><div className="fila">{([['sx','Escala x'],['sy','Escala y'],['a','Grados'],['tx','Traslación x'],['ty','Traslación y']] as const).map(([k,t])=><label key={k}>{t}<input value={v[k]} inputMode="decimal" onChange={e=>set({...v,[k]:e.target.value})}/></label>)}<label>Orden<select aria-label="Orden" value={v.orden} onChange={e=>set({...v,orden:e.target.value as 'RT'|'TR'})}><option value="RT">Escalar, rotar, trasladar</option><option value="TR">Escalar, trasladar, rotar</option></select></label><button onClick={()=>set(base)}>Reiniciar ejemplo</button></div>
 {typeof r==='string'?<p role="alert">{r}</p>:(()=>{const m=Math.max(4,...[...vertices,...r].flat().map(Math.abs))*1.15,X=(x:number)=>150+x*130/m,Y=(y:number)=>150-y*130/m,pol=(a:P[])=>a.map(p=>X(p[0])+','+Y(p[1])).join(' ');return <><svg viewBox="0 0 300 300" role="img" aria-label="Triángulo original discontinuo y transformado continuo" style={{width:'100%',maxWidth:430,display:'block'}}><path d="M10 150H290 M150 10V290" stroke="#596875"/><polygon points={pol(vertices)} fill="none" stroke="#23469e" strokeWidth="2" strokeDasharray="5 3"/><polygon points={pol(r)} fill="#abdcd1" fillOpacity=".6" stroke="#005951" strokeWidth="2"/></svg><p role="status">Vértices transformados: {r.map(p=>'('+p.map(x=>Number(x.toFixed(4))).join(', ')+')').join('; ')}.</p>{(Number(v.sx)===0||Number(v.sy)===0)&&<p>Una escala cero colapsa el triángulo; la transformación no es invertible.</p>}</>})()}</>;
}
