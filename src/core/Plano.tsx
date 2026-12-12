import type {ReactNode} from 'react';
type Conv=(n:number)=>number;
export function Plano({titulo,x0,x1,ys,children}:{titulo:string;x0:number;x1:number;ys:number[];children:(X:Conv,Y:Conv)=>ReactNode}){
 const lo=Math.min(0,...ys),hi=Math.max(0,...ys),dy=Math.max(hi-lo,.01)*.09,y0=lo-dy,y1=hi+dy;
 const X=(x:number)=>30+320*(x-x0)/(x1-x0),Y=(y:number)=>177-150*(y-y0)/(y1-y0);
 return <svg role="img" aria-label={titulo} viewBox="0 0 380 205" style={{display:'block',width:'100%',maxWidth:660,background:'white',border:'1px solid #c7d5de'}}>
 <title>{titulo}</title><path d={`M30 ${Y(0)}H350`} stroke="#586770"/>{x0<=0&&x1>=0&&<path d={`M${X(0)} 22V182`} stroke="#586770"/>}{children(X,Y)}<text x="29" y="197" fontSize="11">{x0.toFixed(2)}</text><text x="321" y="197" fontSize="11">{x1.toFixed(2)}</text><text x="355" y={Y(0)} fontSize="11">x</text></svg>;
}
export function trazo(f:(x:number)=>number,a:number,b:number){return Array.from({length:81},(_,i)=>{const x=a+(b-a)*i/80;return {x,y:f(x)};});}
