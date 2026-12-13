import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
const dir=new URL('../content/materias/',import.meta.url);
const out={};
for(const archivo of readdirSync(dir).filter(x=>x.endsWith('.json')).sort()){
 const datos=JSON.parse(readFileSync(new URL(archivo,dir),'utf8'));
 out[datos.clave]=datos.unidades.flatMap(u=>[u.titulo,...u.subtemas.flatMap(t=>[t.titulo,t.resumen].filter(Boolean))]).join(' ');
}
const url=new URL('../content/busqueda.json',import.meta.url);
const datos=JSON.stringify(out,null,2)+'\n';
if(process.argv.includes('--check')){if(readFileSync(url,'utf8')!==datos)throw Error('Regenera el índice con npm run index:search.');}else writeFileSync(url,datos);
