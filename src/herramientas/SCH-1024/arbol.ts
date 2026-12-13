export type Puesto={rol:string;jefe:string};
const normal=(s:string)=>s.normalize('NFC').trim().toLocaleLowerCase('es-MX');
export function organigrama(lineas:Puesto[]){
 if(lineas.length<1||lineas.length>30)throw Error('Usa entre 1 y 30 puestos.');
 const mapa=new Map<string,Puesto>();
 for(const p of lineas){const k=normal(p.rol);if(!k)throw Error('Cada puesto necesita un nombre.');if(mapa.has(k))throw Error(`Puesto repetido: ${p.rol}.`);mapa.set(k,p);}
 const raices=lineas.filter(p=>!normal(p.jefe));
 for(const p of lineas){
  let k=normal(p.rol);const vistos=new Set<string>();
  while(k){
   if(vistos.has(k))throw Error(`La cadena de ${p.rol} contiene un ciclo.`);
   vistos.add(k);const n=mapa.get(k);if(!n)throw Error(`La jefatura «${k}» no está en la lista.`);k=normal(n.jefe);
  }
 }
 if(raices.length!==1)throw Error('Define exactamente un puesto sin jefatura.');
 return {raiz:raices[0],hijos:(p:Puesto)=>lineas.filter(h=>normal(h.jefe)===normal(p.rol)),total:lineas.length};
}
