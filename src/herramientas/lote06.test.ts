import {expect,test} from 'vitest';
import {secuencia} from './SCD-1011/modelo';
import {compilar} from './SCD-1016/modelo';
import {coherencia,ejemplo} from './ACA-0909/modelo';
import {simular} from './SCC-1023/modelo';

test('la secuencia mantiene orden y admite nombres en español',()=>{
 const r=secuencia('José -> Agenda: consulta\nAgenda -> José: confirma');
 expect(r.participantes).toEqual(['José','Agenda']);
 expect(r.mensajes.map(m=>m.mensaje)).toEqual(['consulta','confirma']);
});
test('un solo mensaje es válido y cuenta remitente y destinatario',()=>{
 expect(secuencia('A -> B: aviso').participantes).toHaveLength(2);
});
test('la secuencia rechaza filas mal escritas y exceso de participantes',()=>{
 expect(()=>secuencia('A -> B: aviso\nB llama C')).toThrow('Línea 2');
 expect(()=>secuencia('A -> B: x\nC -> D: x\nE -> F: x\nF -> G: x')).toThrow('seis');
});
test('el compilador emite primero multiplicación',()=>{
 const r=compilar('2+3*4');
 expect(r.post).toEqual(['2','3','4','*','+']);
 expect(r.codigo).toEqual([{op:'*',a:'3',b:'4',destino:'%t1'},{op:'+',a:'2',b:'%t1',destino:'%t2'}]);
});
test('respeta paréntesis, asociatividad y operando único',()=>{
 expect(compilar('(2+3)*4').post.join(' ')).toBe('2 3 + 4 *');
 expect(compilar('8/2/2').post.join(' ')).toBe('8 2 / 2 /');
 expect(compilar('dato_1').codigo).toHaveLength(0);
});
test('el compilador no admite llamadas ni estructuras sin cerrar',()=>{
 expect(()=>compilar('1+(2')).toThrow('paréntesis');
 expect(()=>compilar('hacer(1)')).toThrow('símbolo inesperado');
});
test('la lista de coherencia acepta el ejemplo sin afirmar aprobación',()=>{
 expect(coherencia(ejemplo)).toEqual([]);
});
test('distingue entre un diseño cualitativo y pretensión causal observacional',()=>{
 expect(coherencia({...ejemplo,diseno:'interpretacion',unidad:'',metodo:'entrevista'})).toEqual([]);
 expect(coherencia({...ejemplo,causa:true})).toEqual([expect.stringContaining('no establece causalidad')]);
});
test('reporta campos requeridos ausentes y pide escala para comparación',()=>{
 expect(()=>coherencia({...ejemplo,objetivo:'  '})).toThrow('objetivo');
 expect(coherencia({...ejemplo,unidad:''})).toEqual([expect.stringContaining('unidad o escala')]);
});
test('el LED cambia en ambos umbrales y mantiene estado intermedio',()=>{
 expect(simular('23,24,23,22',24,22).map(x=>x.led)).toEqual([false,true,true,false]);
});
test('una muestra sin datos apaga el LED y no se confunde con cero',()=>{
 expect(simular('25,?,23',24,22)).toEqual([{dato:25,led:true,valido:true},{dato:null,led:false,valido:false},{dato:23,led:false,valido:true}]);
});
test('la simulación rechaza umbrales iguales y muestras inválidas',()=>{
 expect(()=>simular('23',24,24)).toThrow('menor');
 expect(()=>simular('23,x',24,22)).toThrow('Cada lectura');
});
