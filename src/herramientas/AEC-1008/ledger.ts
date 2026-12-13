export const tipos=['Activo','Pasivo','Capital','Ingreso','Gasto'] as const;
export type Cuenta={id:string;nombre:string;tipo:typeof tipos[number]};
export type Linea={cuenta:string;lado:'Debe'|'Haber';monto:string};
export type Borrador={fecha:string;concepto:string;lineas:Linea[]};
export type Asiento=Borrador&{id:string};
export const dinero=(i:number)=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(i/100);
export function centavos(s:string){if(!/^\d{1,9}(?:[.,]\d{1,2})?$/.test(s.trim()))throw Error('Escribe un monto positivo sin separador de miles y con hasta dos decimales.');const [e,d='']=s.trim().split(/[.,]/);const n=Number(e)*100+Number(d.padEnd(2,'0'));if(!n)throw Error('El monto debe ser mayor que cero.');return n;}
export function validar(d:Borrador,c:Cuenta[]){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d.fecha)||!Number.isFinite(Date.parse(d.fecha))||new Date(d.fecha).toISOString().slice(0,10)!==d.fecha)throw Error('Selecciona una fecha válida.');
 if(!d.concepto.trim())throw Error('Escribe el concepto.');
 if(d.lineas.length<2||new Set(d.lineas.map(l=>l.cuenta)).size<2)throw Error('Usa al menos dos cuentas distintas.');
 let debe=0,haber=0;
 for(const [i,l] of d.lineas.entries()){
  if(!c.some(a=>a.id===l.cuenta))throw Error(`Selecciona una cuenta válida en la línea ${i+1}.`);
  let n:number;try{n=centavos(l.monto)}catch(e){throw Error(`Línea ${i+1}: ${(e as Error).message}`)}
  if(l.lado==='Debe')debe+=n;else haber+=n;
 }
 if(debe!==haber)throw Error(`Faltan ${dinero(Math.abs(debe-haber))} en ${debe>haber?'Haber':'Debe'}.`);
 return {debe,haber};
}
export function balanza(asientos:Asiento[],cuentas:Cuenta[]){
 return cuentas.map(c=>{
  let debe=0,haber=0;
  const mov=asientos.flatMap(a=>a.lineas.filter(l=>l.cuenta===c.id).map(l=>({...l,id:a.id,fecha:a.fecha,concepto:a.concepto})));
  for(const l of mov){if(l.lado==='Debe')debe+=centavos(l.monto);else haber+=centavos(l.monto);}
  return {...c,debe,haber,deudor:Math.max(0,debe-haber),acreedor:Math.max(0,haber-debe),mov};
 });
}
export const cuentasIniciales:Cuenta[]=[{id:'bancos',nombre:'Bancos',tipo:'Activo'},{id:'equipo',nombre:'Equipo',tipo:'Activo'},{id:'capital',nombre:'Capital',tipo:'Capital'},{id:'proveedores',nombre:'Proveedores',tipo:'Pasivo'}];
const asiento=(id:string,fecha:string,concepto:string,debe:string,haber:string,monto:string):Asiento=>({id,fecha,concepto,lineas:[{cuenta:debe,lado:'Debe',monto},{cuenta:haber,lado:'Haber',monto}]});
export const ejemplo=[asiento('ap','2026-01-05','Aportación inicial','bancos','capital','10000'),asiento('cp','2026-01-06','Compra de equipo de contado','equipo','bancos','3000'),asiento('cr','2026-01-07','Compra de equipo a crédito','equipo','proveedores','2000')];
export function celdaCsv(value:unknown){let s=String(value);if(/^[\s\u0000-\u001f]*[=+\-@]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
