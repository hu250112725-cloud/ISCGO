const etiquetas=new Set(['article','section','div','h1','h2','h3','p','ul','ol','li','strong','em','code']);
const nombres=/^(?:article|section|div|h[1-3]|p|ul|ol|li|strong|em|code|[.][a-z][a-z0-9-]{0,23})$/;
const escapar=(s:string)=>s.replace(/&(?!(?:amp|lt|gt|quot|apos);)/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function htmlSeguro(s:string){
 if(!s.trim()||s.length>2500)throw new Error('Escribe entre 1 y 2500 caracteres de marcado.');
 const tokens=s.match(/<[^<>]*>|[^<>]+|[<>]/g)??[];
 const pila:string[]=[];const partes:string[]=[];
 for(const token of tokens){
  if(!token.startsWith('<')){
   if(token==='>')throw new Error('Hay un signo > fuera de una etiqueta; escribe &gt; como texto.');
   partes.push(escapar(token));continue;
  }
  const fin=/^<\/([a-z][a-z0-9]*)>$/.exec(token);
  if(fin){if(pila.pop()!==fin[1])throw new Error('Revisa el orden de las etiquetas de cierre.');partes.push(token);continue;}
  const inicio=/^<([a-z][a-z0-9]*)(?: class="([a-z][a-z0-9-]{0,23})")?>$/.exec(token);
  if(!inicio||!etiquetas.has(inicio[1]))throw new Error('Etiqueta o atributo no permitido. Solo se admite el subconjunto de marcado indicado.');
  pila.push(inicio[1]); if(pila.length>12)throw new Error('Usa como máximo 12 niveles de anidación.');
  partes.push(inicio[2]?'<'+inicio[1]+' class="'+inicio[2]+'">':'<'+inicio[1]+'>');
 }
 if(pila.length)throw new Error('Cierra la etiqueta <'+pila.at(-1)+'> antes de previsualizar.');
 return partes.join('');
}
function valorValido(prop:string,valor:string){
 if(['color','background-color','border-color'].includes(prop))return /^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(valor);
 if(prop==='border-style')return ['solid','dashed','none'].includes(valor);
 if(prop==='box-sizing')return ['border-box','content-box'].includes(valor);
 if(prop==='text-align')return ['left','center','right'].includes(valor);
 const medida=/^(0|([1-9]\d{0,2})px)$/;
 return ['padding','margin','width','max-width','border-width','font-size','border-radius'].includes(prop)&&medida.test(valor);
}
function cssSeguro(css:string){
 if(css.length>1600)throw new Error('Usa hasta 1600 caracteres de CSS.');
 let resto=css.trim();const reglas:string[]=[];
 while(resto){
  const m=/^([^{}]+)\{([^{}]+)\}/.exec(resto);
  if(!m||!nombres.test(m[1].trim()))throw new Error('Usa un selector de etiqueta o una sola clase por regla.');
  const declaraciones=m[2].trim().replace(/;$/,'').split(';').map(linea=>{
   const par=/^\s*([a-z-]+)\s*:\s*([^:]+?)\s*$/.exec(linea);
   if(!par||!valorValido(par[1],par[2]))throw new Error('Declara solo propiedades y valores de la guía; no se cargan recursos externos.');
   return par[1]+':'+par[2];
  });
  reglas.push(m[1].trim()+'{'+declaraciones.join(';')+'}');
  resto=resto.slice(m[0].length).trim();
 }
 return reglas.join('\n');
}
export function documento(html:string,css:string){
 const h=htmlSeguro(html),s=cssSeguro(css);
 return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+
 '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">'+
 '<title>Vista previa del laboratorio</title><style>body{font-family:system-ui;margin:12px;overflow-wrap:anywhere}'+s+'</style></head><body>'+h+'</body></html>';
}
