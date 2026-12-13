type Nodo={valor:string}|{op:string;izq:Nodo;der:Nodo};
export function compilar(entrada:string){
 if(!entrada.trim()||entrada.length>120)throw new Error('Usa una expresión de 1 a 120 caracteres.');
 const tokens=entrada.match(/\d+|[A-Za-z][A-Za-z0-9_]*|\S/g)??[];let i=0;
 function factor():Nodo{
  const t=tokens[i++];
  if(t==='('){const n=suma();if(tokens[i++]!==')')throw new Error('Falta cerrar un paréntesis.');return n;}
  if(t&&/^(?:[A-Za-z][A-Za-z0-9_]*|\d+)$/.test(t))return {valor:t};
  throw new Error('Se esperaba un entero, una variable o un paréntesis de apertura.');
 }
 function mul():Nodo{
  let izq=factor();
  while(['*','/'].includes(tokens[i])){const op=tokens[i++];izq={op,izq,der:factor()};}
  return izq;
 }
 function suma():Nodo{
  let izq=mul();
  while(['+','-'].includes(tokens[i])){const op=tokens[i++];izq={op,izq,der:mul()};}
  return izq;
 }
 const raiz=suma();if(i!==tokens.length)throw new Error('Hay un símbolo inesperado: '+tokens[i]+'.');
 const codigo:{op:string;a:string;b:string;destino:string}[]=[], post:string[]=[];
 function emitir(n:Nodo):string{
  if('valor' in n){post.push(n.valor);return n.valor;}
  const a=emitir(n.izq),b=emitir(n.der),destino='%t'+(codigo.length+1);
  codigo.push({op:n.op,a,b,destino});post.push(n.op);return destino;
 }
 emitir(raiz);return {raiz,codigo,post};
}
export type {Nodo};
