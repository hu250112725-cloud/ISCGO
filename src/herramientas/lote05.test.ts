import {expect,test} from 'vitest';
import {plan,procesos} from './AEC-1061/modelo';
import {criterio,revisar} from './SCC-1007/modelo';
import {paridad,recorrer} from './SCD-1015/modelo';
import {acceso} from './SCA-1026/modelo';

test('planifica FCFS y RR y mide respuesta, retorno y espera',()=>{
 const p=procesos('A,0,5\nB,0,2');
 expect(plan(p).espera).toBe(2.5);
 const rr=plan(p,2);
 expect(rr.espera).toBe(2);
 expect(rr.filas).toEqual([{id:'A',respuesta:0,retorno:7,espera:2},{id:'B',respuesta:2,retorno:4,espera:2}]);
});
test('la llegada al límite del cuanto antecede a la tarea reencolada',()=>{
 expect(plan(procesos('A,2,3\nB,4,1'),2).traza.map(x=>x.id)).toEqual(['Inactivo','A','B','A']);
});
test('rechaza duplicados, ráfaga vacía y cuanto no entero',()=>{
 expect(()=>procesos('A,0,2\nA,1,5')).toThrow('repetir');
 expect(()=>procesos('A,0,0')).toThrow('CPU');
 expect(()=>plan(procesos('A,1,2'),1.5)).toThrow('cuanto');
});
test('la regla de dominio admite retroalimentación explicada',()=>{
 expect(revisar(2,'Funcional')).toMatchObject({acierto:false,tipo:'Dominio'});
 expect(revisar(2,'Dominio').acierto).toBe(true);
});
test('formatea el criterio con las tres partes y espacios normalizados',()=>{
 expect(criterio('  Cuenta habilitada', 'confirma', 'se registra el préstamo ')).toBe('Dado: Cuenta habilitada. Cuando: confirma. Entonces: se registra el préstamo.');
});
test('valida entradas ausentes o demasiado largas en la redacción',()=>{
 expect(()=>criterio('  ','confirma','se guarda')).toThrow('cada campo');
 expect(()=>criterio('cuenta','x'.repeat(221),'se guarda')).toThrow('cada campo');
});
test('la paridad consume símbolos y conserva cada paso',()=>{
 expect(recorrer(paridad,'A','A','101')).toMatchObject({acepta:true,pasos:[{hasta:'B'},{hasta:'B'},{hasta:'A'}]});
 expect(recorrer(paridad,'A','A','111').acepta).toBe(false);
});
test('la cadena vacía depende del inicial y la tabla es configurable',()=>{
 expect(recorrer(paridad,'A','B','').acepta).toBe(false);
 expect(recorrer({...paridad,A1:'A'},'A','A','1').acepta).toBe(true);
});
test('rechaza entradas no binarias o demasiado largas',()=>{
 expect(()=>recorrer(paridad,'A','A','120')).toThrow('binarios');
 expect(()=>recorrer(paridad,'A','A','1'.repeat(41))).toThrow('40');
});
test('grupo puede leer pero no escribir el archivo inicial',()=>{
 expect(acceso('grupo','leer',['750','750','640']).permitido).toBe(true);
 expect(acceso('grupo','escribir',['750','750','640']).bloqueo?.ruta).toContain('notas.txt');
});
test('bloquea el primer directorio sin permiso de atravesar',()=>{
 expect(acceso('grupo','leer',['750','740','640']).bloqueo?.ruta).toBe('/laboratorio/guias');
});
test('otros no heredan el permiso de grupo y valida octal',()=>{
 expect(acceso('otros','leer',['751','751','640']).permitido).toBe(false);
 expect(()=>acceso('dueño','leer',['850','750','640'])).toThrow('0 al 7');
});
