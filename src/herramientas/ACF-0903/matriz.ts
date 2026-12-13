const eps=1e-9;
export type Paso={operacion:string;matriz:number[][]};
export function resolver(a:number[][]){
 const n=a.length;if(n<2||n>4||a.some(r=>r.length!==n+1||r.some(x=>!Number.isFinite(x)||Math.abs(x)>1000)))throw Error('Usa de 2 a 4 ecuaciones, con coeficientes y términos independientes entre −1000 y 1000.');
 const m=a.map(r=>r.slice()),pasos:Paso[]=[];
 const pivotes:number[]=[];
 function paso(operacion:string){pasos.push({operacion,matriz:m.map(x=>[...x])});}
 paso('Matriz aumentada inicial');
 let r=0;
 for(let c=0;c<n&&r<n;c++){
  let p=r;for(let i=r+1;i<n;i++)if(Math.abs(m[i][c])>Math.abs(m[p][c]))p=i;
  if(Math.abs(m[p][c])<eps)continue;
  if(p!==r){[m[p],m[r]]=[m[r],m[p]];paso(`Intercambiar filas ${p+1} y ${r+1}`);}
  const v=m[r][c];if(Math.abs(v-1)>eps){m[r]=m[r].map(x=>x/v);paso(`Dividir fila ${r+1} por ${v.toPrecision(4)}`);}
  for(let i=0;i<n;i++)if(i!==r&&Math.abs(m[i][c])>eps){const t=m[i][c];m[i]=m[i].map((x,j)=>x-t*m[r][j]);paso(`Fila ${i+1}: restar ${t.toPrecision(4)} veces fila ${r+1}`);}
  pivotes.push(c);r++;
 }
 const noCompatible=m.some(f=>f.slice(0,n).every(v=>Math.abs(v)<eps)&&Math.abs(f[n])>=eps);
 return {pasos,estado:noCompatible?'sin solución':r<n?'infinitas soluciones':'solución única',solucion:!noCompatible&&r===n?m.map(f=>f[n]):[],libres:Array.from({length:n},(_,i)=>i+1).filter(i=>!pivotes.includes(i-1))};
}
