export const casos=[
 {texto:'Al confirmar un préstamo, se asigna el ejemplar a la cuenta.',tipo:'Funcional',condicion:'Una cuenta habilitada y un ejemplar libre',accion:'confirma el préstamo',evidencia:'el préstamo queda activo y el ejemplar ocupado',razon:'Describe una acción observable del sistema.'},
 {texto:'La búsqueda responde en 800 ms o menos en el percentil 95 con diez usuarios simultáneos.',tipo:'No funcional',condicion:'1000 registros y diez usuarios simultáneos',accion:'se ejecutan 100 búsquedas representativas',evidencia:'el p95 de las respuestas no supera 800 ms',razon:'Limita el rendimiento bajo una carga definida.'},
 {texto:'El reglamento de biblioteca limita cada cuenta a dos préstamos activos.',tipo:'Dominio',condicion:'Una cuenta con dos préstamos activos',accion:'solicita un tercero',evidencia:'la solicitud se rechaza y no se crea un préstamo activo',razon:'El límite proviene de una regla de la biblioteca, no de una decisión de interfaz.'},
] as const;
export type Tipo=typeof casos[number]['tipo'];
export function revisar(i:number,tipo:Tipo){const c=casos[i];if(!c) throw new Error('Caso inexistente.');return {acierto:tipo===c.tipo,razon:c.razon,tipo:c.tipo};}
export function criterio(dado:string,cuando:string,entonces:string){
 const partes=[dado,cuando,entonces].map(p=>p.trim());
 if(partes.some(p=>p.length<3||p.length>220)) throw new Error('Completa cada campo con entre 3 y 220 caracteres.');
 return 'Dado: '+partes[0]+'. Cuando: '+partes[1]+'. Entonces: '+partes[2]+'.';
}
