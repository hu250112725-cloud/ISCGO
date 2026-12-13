export type V=[number,number,number];
export function vector(raw:string):V{
 const xs=raw.trim().split(/\s+/).map(x=>x===''?NaN:Number(x));
 if(xs.length!==3||xs.some(x=>!Number.isFinite(x)||Math.abs(x)>10000))throw Error('Escribe tres componentes numéricas de −10000 a 10000, separadas por espacios.');
 return xs as V;
}
export function comparar(a:V,b:V){
 const d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2],c:V=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const normaA=Math.hypot(...a),normaB=Math.hypot(...b);
 const angulo=normaA&&normaB?Math.atan2(Math.hypot(...c),d)*180/Math.PI:null;return {d,c,angulo,normaA,normaB};
}
