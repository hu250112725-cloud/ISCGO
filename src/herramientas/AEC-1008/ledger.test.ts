import {describe,expect,it} from 'vitest';
import {balanza,celdaCsv,centavos,cuentasIniciales,ejemplo,validar} from './ledger';
describe('Laboratorio AEC-1008',()=>{
 it('genera el caso con movimientos de $15,000 y saldos de $12,000 por lado',()=>{
 const b=balanza(ejemplo,cuentasIniciales);
 expect(b.map(c=>[c.id,c.deudor,c.acreedor])).toEqual([['bancos',700000,0],['equipo',500000,0],['capital',0,1000000],['proveedores',0,200000]]);
 for(const k of ['debe','haber'] as const)expect(b.reduce((s,c)=>s+c[k],0)).toBe(1500000);
 for(const k of ['deudor','acreedor'] as const)expect(b.reduce((s,c)=>s+c[k],0)).toBe(1200000);
 });
 it('bloquea un abono un centavo menor',()=>{const a=structuredClone(ejemplo[2]);a.lineas[1].monto='1999.99';expect(()=>validar(a,cuentasIniciales)).toThrow('Faltan $0.01 en Haber.');});
 it('valida límites y entradas inválidas',()=>{expect(centavos('0.01')).toBe(1);expect(centavos('10,25')).toBe(1025);for(const v of ['0','+1','-1','234.999','1e2','1,000.00'])expect(()=>centavos(v)).toThrow();});
 it('recalcula cuentas al eliminar y protege celdas de texto exportadas',()=>{expect(balanza(ejemplo.slice(0,2),cuentasIniciales)[1].deudor).toBe(300000);expect(celdaCsv(' =SUM(A1:A2)')).toBe('"\' =SUM(A1:A2)"');});
});
