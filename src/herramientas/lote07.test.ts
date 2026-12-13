import {expect,test} from 'vitest';
import {disponibilidad} from './SCA-1002/modelo';
import {documento} from './AEB-1055/modelo';

test('distingue disponibilidad observada, cobertura y límites de la ventana',()=>{
 const r=disponibilidad('84,ok\n6,caida\n10,sin-dato\n5,mantenimiento',false);
 expect(r.observado).toBe(90);
 expect(r.disponibilidad).toBeCloseTo(93.33333);
 expect(r.cobertura).toBe(90);
 expect([r.peor,r.mejor,r.excluido]).toEqual([84,94,5]);
});
test('el mantenimiento solo cuenta como caída si se selecciona',()=>{
 expect(disponibilidad('1,ok\n1,mantenimiento',true).disponibilidad).toBe(50);
 expect(disponibilidad('1,ok\n1,mantenimiento',false).disponibilidad).toBe(100);
 expect(disponibilidad('60,sin-dato',false)).toMatchObject({disponibilidad:null,cobertura:0,peor:0,mejor:100});
 expect(disponibilidad('60,mantenimiento',false)).toMatchObject({disponibilidad:null,cobertura:null,peor:null,mejor:null});
});
test('rechaza tiempo cero, superación de límites y estados desconocidos',()=>{
 expect(()=>disponibilidad('0,ok',false)).toThrow('Fila 1');
 expect(()=>disponibilidad('1441,ok',false)).toThrow('1–1440');
 expect(()=>disponibilidad('20,ok\n10,duda',false)).toThrow('Fila 2');
});
test('prepara un documento aislado con marcado, clase y estilos reconocidos',()=>{
 const d=documento('<article class="guia"><h2>Una guía</h2></article>','.guia { padding: 12px; color: #036; }');
 expect(d).toContain('<article class="guia"><h2>Una guía</h2></article>');
 expect(d).toContain('.guia{padding:12px;color:#036}');
 expect(d).toContain("default-src 'none'");
});
test('admite texto y marcado sencillo sin depender de CSS',()=>{
 expect(documento('<p>A & B; 1 &lt; 2</p>','')).toContain('<p>A &amp; B; 1 &lt; 2</p>');
});
test('rechaza elementos ajenos a la práctica, valores no permitidos y etiquetas sin cerrar',()=>{
 expect(()=>documento('<header>Ejemplo</header>','')).toThrow('no permitido');
 expect(()=>documento('<p>Ejemplo</p>','p { width: 35%; }')).toThrow('guía');
 expect(()=>documento('<section><em>Ejemplo</section>','')).toThrow('orden');
});
