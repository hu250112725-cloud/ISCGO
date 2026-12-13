import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const read = p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const indice=read('content/indice.json');
assert.equal(indice.length,46);assert.equal(indice.reduce((a,e)=>a+e.creditos,0),210);
const unicos=(arr)=>assert.equal(new Set(arr).size,arr.length,'Identificador duplicado');
unicos(indice.flatMap(e=>[e.clave,...e.alias]));
assert.equal(indice.filter(e=>e.responsable==='Dot').length,23);
assert.equal(indice.filter(e=>e.responsable==='Muse').length,23);
for(const e of indice){assert.match(e.clave,/^[A-Z]{3}-\d{4}$/);assert(e.semestre>=1&&e.semestre<=9&&e.creditos>=1&&e.creditos<=10);}
for(const file of readdirSync(new URL('../content/materias/',import.meta.url)).filter(f=>f.endsWith('.json'))){
 const f=read('content/materias/'+file), e=indice.find(i=>i.clave===f.clave);
 assert(e && file===f.clave+'.json');for(const k of ['nombre','semestre','creditos'])assert.equal(f[k],e[k]);
 assert(['pendiente','borrador','revisada'].includes(f.estado));assert(f.herramienta?.titulo);
 unicos(f.unidades.map(u=>u.id));unicos(f.fuentes.map(s=>s.id));unicos(f.recursos.map(r=>r.id));
 for(const s of [...f.fuentes,...f.recursos]) {assert.equal(new URL(s.url).protocol,'https:');assert.match(s.consulta,/^\d{4}-\d\d-\d\d$/);}
 for(const r of f.recursos){
  const ids=r.unidadIds??(r.unidad?[r.unidad]:[]);unicos(ids);assert(ids.every(id=>f.unidades.some(u=>u.id===id)));
  if(r.minuto!==undefined&&r.minuto!==null)assert(Number.isFinite(r.minuto)&&r.minuto>=0);
  if(r.costo!==undefined&&r.costo!==null)assert(typeof r.costo==='string');
 }
 for(const u of f.unidades){
  if(u.estado!==undefined)assert(['pendiente','borrador','revisada'].includes(u.estado));
  unicos(u.subtemas.map(s=>s.id));for(const s of u.subtemas){
   assert(s.id.startsWith(u.id+'.'));assert(s.titulo?.trim()||s.resumen?.trim());
   const fuente=s.fuenteId??u.fuenteId, paginas=s.paginas??u.paginas;
   assert(Array.isArray(paginas)&&paginas.length>0&&f.fuentes.some(x=>x.id===fuente&&paginas.every(p=>x.paginas.includes(p))));
  }
  assert(u.recursoIds.every(id=>f.recursos.some(r=>r.id===id)));
  for(const q of u.preguntas) assert.equal(q.opciones.filter(o=>o.correcta).length,1);
  if(f.estado==='revisada'){assert(u.aplicacion&&u.ejemplo.pasos.length>1&&u.ejercicios.length>=2&&u.preguntas.length>=3&&u.recursoIds.length);}
 }
}
console.log('Retícula verificada: 46 claves, 210 créditos; fichas coherentes con el índice.');
