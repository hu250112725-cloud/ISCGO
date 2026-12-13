export function euler(lambda:number,y:number,t:number,n:number){
 if(![lambda,y,t,n].every(Number.isFinite)||Math.abs(lambda)>5||Math.abs(y)>100||t<0||t>5||!Number.isInteger(n)||n<1||n>200)throw Error('Usa k entre −5 y 5, y₀ entre −100 y 100, t entre 0 y 5, y de 1 a 200 pasos enteros.');
 const h=t/n,y0=y;
 return {h,filas:Array.from({length:n+1},(_,i)=>{if(i)y+=h*lambda*y;const x=i*h,exacta=y0*Math.exp(lambda*x);return {i,x,y,exacta,error:Math.abs(y-exacta)};})};
}
