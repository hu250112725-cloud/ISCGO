export const funciones = {
 cuadratica:{nombre:'x²',f:(x:number)=>x*x,d:(x:number)=>2*x,F:(x:number)=>x*x*x/3},
 cubica:{nombre:'x³',f:(x:number)=>x*x*x,d:(x:number)=>3*x*x,F:(x:number)=>x*x*x*x/4},
 seno:{nombre:'sen(x)',f:Math.sin,d:Math.cos,F:(x:number)=>-Math.cos(x)},
};
export type Funcion=keyof typeof funciones;
export function leerNumero(s:string,min:number,max:number){
 if(!s.trim())throw Error('Completa todos los valores.');
 const x=Number(s);
 if(!Number.isFinite(x)||x<min||x>max)throw Error(`Usa un número entre ${min} y ${max}.`);
 return x;
}
export function secante(k:Funcion,x:number,h:number){
 if(!Number.isFinite(x)||!Number.isFinite(h)||Math.abs(x)>5||Math.abs(h)<.001||Math.abs(h)>3)throw Error('Usa x de −5 a 5 y un paso cuya magnitud esté entre 0.001 y 3.');
 const {f,d}=funciones[k];return {pendiente:(f(x+h)-f(x))/h,tangente:d(x),y:f(x),yh:f(x+h)};
}
export function riemann(k:Funcion,a:number,b:number,n:number){
 if(!Number.isFinite(a)||!Number.isFinite(b)||a<-5||b>5||a>=b)throw Error('Usa límites entre −5 y 5 con a menor que b.');
 if(!Number.isInteger(n)||n<1||n>100)throw Error('El número de rectángulos debe ser un entero de 1 a 100.');
 const {f,F}=funciones[k],dx=(b-a)/n,serie=Array.from({length:n},(_,i)=>{const x=a+i*dx;return {x,y:f(x+dx/2)};});
 return {dx,serie,suma:serie.reduce((s,r)=>s+r.y*dx,0),exacta:F(b)-F(a)};
}
export const formato=(x:number)=>new Intl.NumberFormat('es-MX',{maximumFractionDigits:6}).format(x);
