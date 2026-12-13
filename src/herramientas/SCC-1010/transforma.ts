export type P=[number,number];
export function transforma([x,y]:P,sx:number,sy:number,a:number,tx:number,ty:number,orden:'RT'|'TR'):P{
 if(![x,y,sx,sy,a,tx,ty].every(v=>Number.isFinite(v)&&Math.abs(v)<=360))throw Error('Los valores deben ser finitos y estar entre −360 y 360.');
 const theta=a*Math.PI/180,c=Math.cos(theta),s=Math.sin(theta);
 let xx=x*sx,yy=y*sy;
 if(orden==='TR'){xx+=tx;yy+=ty;}
 const p:P=[c*xx-s*yy,s*xx+c*yy];
 return orden==='RT'?[p[0]+tx,p[1]+ty]:p;
}
