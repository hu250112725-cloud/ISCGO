// Recorrido de paquetes SCD-1004: topología ficticia RFC 5737, parser propio, sin eval.
// No se envía ningún paquete ni se toca una red real: todo es simulación local.
export interface FilaRuta {
  red: string; // "203.0.113.0/27"
  siguienteSalto: string; // IPv4 o "directa"
}
export interface FilaConmutacion {
  mac: string;
  puerto: string; // "1" o "troncal"
  vlan: string;
}
export interface Configuracion {
  ipA: string; // con prefijo, p. ej. "198.51.100.10/26"
  ipB: string;
  ttl: string;
  rutasR1: FilaRuta[];
  rutasR2: FilaRuta[];
  tablaSW1: FilaConmutacion[];
  tablaSW2: FilaConmutacion[];
}
export interface Salto {
  nodo: string;
  decision: 'reenvía' | 'descarta' | 'entrega';
  interfazSalida: string;
  siguienteSalto: string;
  ttlAntes: number;
  ttlDespues: number;
  macOrigen: string;
  macDestino: string;
  explicacion: string;
}
export interface Recorrido {
  saltos: Salto[];
  entregado: boolean;
  resumen: string;
}

// MAC ficticias administradas localmente (02:…) de cada interfaz.
export const MAC = {
  A: '02:00:00:00:00:0A',
  B: '02:00:00:00:00:0B',
  R1_LAN: '02:00:00:00:00:11',
  R1_WAN: '02:00:00:00:00:12',
  R2_WAN: '02:00:00:00:00:22',
  R2_LAN: '02:00:00:00:00:21',
} as const;

// Redes conectadas declaradas de cada router: el siguiente salto debe caer en una.
const CONECTADAS: Record<'R1' | 'R2', string[]> = {
  R1: ['198.51.100.0/26', '192.0.2.0/30'],
  R2: ['192.0.2.0/30', '203.0.113.0/27'],
};
export const MAX_SALTOS = 16;
export const MAX_FILAS = 6;

export const CONFIG_INICIAL: Configuracion = {
  ipA: '198.51.100.10/26',
  ipB: '203.0.113.20/27',
  ttl: '64',
  rutasR1: [
    { red: '198.51.100.0/26', siguienteSalto: 'directa' },
    { red: '192.0.2.0/30', siguienteSalto: 'directa' },
    { red: '203.0.113.0/27', siguienteSalto: '192.0.2.2' },
  ],
  rutasR2: [
    { red: '192.0.2.0/30', siguienteSalto: 'directa' },
    { red: '203.0.113.0/27', siguienteSalto: 'directa' },
  ],
  tablaSW1: [
    { mac: MAC.A, puerto: '1', vlan: '10' },
    { mac: MAC.R1_LAN, puerto: 'troncal', vlan: '10' },
  ],
  tablaSW2: [
    { mac: MAC.B, puerto: '1', vlan: '20' },
    { mac: MAC.R2_LAN, puerto: 'troncal', vlan: '20' },
  ],
};

// ---------- Parser propio ----------
export function parseIPv4(texto: string, campo: string): number[] {
  const t = texto.trim();
  const partes = t.split('.');
  if (partes.length !== 4) {
    throw new Error(`${campo}: «${texto}» no es una IPv4 válida; debe tener 4 octetos separados por puntos.`);
  }
  return partes.map((p) => {
    if (!/^\d{1,3}$/.test(p)) {
      throw new Error(`${campo}: el octeto «${p}» no es válido; solo se aceptan dígitos.`);
    }
    const v = Number(p);
    if (v > 255) throw new Error(`${campo}: el octeto ${v} supera 255; cada octeto va de 0 a 255.`);
    return v;
  });
}

export function parseCIDR(texto: string, campo: string): { ip: number[]; prefijo: number } {
  const t = texto.trim();
  const corte = t.lastIndexOf('/');
  if (corte < 0) throw new Error(`${campo}: escribe la dirección con prefijo, por ejemplo 198.51.100.10/26.`);
  const ip = parseIPv4(t.slice(0, corte), campo);
  const prefijoTexto = t.slice(corte + 1);
  if (!/^\d{1,2}$/.test(prefijoTexto)) {
    throw new Error(`${campo}: el prefijo «${prefijoTexto}» no es un número entero.`);
  }
  const prefijo = Number(prefijoTexto);
  if (prefijo > 32) throw new Error(`${campo}: el prefijo /${prefijo} está fuera de 0–32.`);
  return { ip, prefijo };
}

export function parseMAC(texto: string, campo: string): string {
  const t = texto.trim().toUpperCase();
  if (!/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(t)) {
    throw new Error(`${campo}: la MAC «${texto}» está mal formada; usa seis pares hexadecimales separados por «:».`);
  }
  return t;
}

function enteroEnRango(texto: string, campo: string, min: number, max: number): number {
  const t = texto.trim();
  if (!/^-?\d+$/.test(t)) throw new Error(`${campo}: «${texto}» no es un número entero.`);
  const v = Number(t);
  if (v < min || v > max) throw new Error(`${campo}: ${v} está fuera del rango ${min}–${max}.`);
  return v;
}

function aNumero(ip: number[]): number {
  return ((ip[0] << 24) | (ip[1] << 16) | (ip[2] << 8) | ip[3]) >>> 0;
}
function enRed(ip: number[], red: { ip: number[]; prefijo: number }): boolean {
  if (red.prefijo === 0) return true;
  const mascara = (0xffffffff << (32 - red.prefijo)) >>> 0;
  return (aNumero(ip) & mascara) === (aNumero(red.ip) & mascara);
}
function textoIP(ip: number[]): string {
  return ip.join('.');
}

interface RutaValida {
  redTexto: string;
  red: { ip: number[]; prefijo: number };
  siguienteSalto: string;
}

function validarRutas(filas: FilaRuta[], router: 'R1' | 'R2'): RutaValida[] {
  if (filas.length > MAX_FILAS) {
    throw new Error(`La tabla de ${router} admite como máximo ${MAX_FILAS} filas.`);
  }
  return filas.map((fila, i) => {
    const campo = `${router}, fila ${i + 1}`;
    const red = parseCIDR(fila.red, `${campo} (red)`);
    const salto = fila.siguienteSalto.trim().toLowerCase();
    if (salto === 'directa') return { redTexto: fila.red.trim(), red, siguienteSalto: 'directa' };
    const ipSalto = parseIPv4(fila.siguienteSalto, `${campo} (siguiente salto)`);
    const alcanzable = CONECTADAS[router].some((c) => enRed(ipSalto, parseCIDR(c, 'red conectada')));
    if (!alcanzable) {
      throw new Error(
        `${campo}: el siguiente salto ${textoIP(ipSalto)} no está en ninguna red conectada de ${router} (${CONECTADAS[router].join(' y ')}); el router no podría alcanzarlo.`,
      );
    }
    return { redTexto: fila.red.trim(), red, siguienteSalto: textoIP(ipSalto) };
  });
}

interface FilaSWValida {
  mac: string;
  puerto: string;
  vlan: number;
}

function validarTablaSW(filas: FilaConmutacion[], nombre: string): FilaSWValida[] {
  if (filas.length > MAX_FILAS) {
    throw new Error(`La tabla de ${nombre} admite como máximo ${MAX_FILAS} filas.`);
  }
  return filas.map((fila, i) => {
    const campo = `${nombre}, fila ${i + 1}`;
    const mac = parseMAC(fila.mac, campo);
    const puerto = fila.puerto.trim().toLowerCase();
    if (puerto !== 'troncal') enteroEnRango(puerto, `${campo} (puerto)`, 1, 48);
    const vlan = enteroEnRango(fila.vlan, `${campo} (VLAN)`, 1, 4094);
    return { mac, puerto, vlan };
  });
}

// ---------- Simulación ----------
export function simular(config: Configuracion): Recorrido {
  const a = parseCIDR(config.ipA, 'IP de A');
  const b = parseCIDR(config.ipB, 'IP de B');
  const ttlInicial = enteroEnRango(config.ttl, 'TTL inicial', 1, 64);
  const rutas: Record<'R1' | 'R2', RutaValida[]> = {
    R1: validarRutas(config.rutasR1, 'R1'),
    R2: validarRutas(config.rutasR2, 'R2'),
  };
  const tablas: Record<'SW1' | 'SW2', FilaSWValida[]> = {
    SW1: validarTablaSW(config.tablaSW1, 'SW1'),
    SW2: validarTablaSW(config.tablaSW2, 'SW2'),
  };

  const saltos: Salto[] = [];
  let ttl = ttlInicial;
  const mismaSubred = enRed(b.ip, a);
  // A decide: si B está fuera de su subred, la trama va a la puerta de enlace (R1).
  let macDestino: string = mismaSubred ? MAC.B : MAC.R1_LAN;
  let macOrigen: string = MAC.A;
  let nodo: string = 'SW1';
  const visitaRouters: string[] = [];
  const decisionA = mismaSubred
    ? `A compara ${textoIP(b.ip)} con su subred /${a.prefijo} y concluye que B está en la misma subred: envía la trama directo a la MAC de B.`
    : `A compara ${textoIP(b.ip)} con su subred /${a.prefijo} y concluye que B está fuera: envía la trama a su puerta de enlace R1 (MAC ${MAC.R1_LAN}), aunque la IP destino sigue siendo la de B.`;

  while (saltos.length < MAX_SALTOS) {
    if (nodo === 'SW1' || nodo === 'SW2') {
      const tabla = tablas[nodo];
      const vlanEsperada = nodo === 'SW1' ? 10 : 20;
      const fila = tabla.find((f) => f.mac === macDestino && f.vlan === vlanEsperada);
      if (!fila) {
        saltos.push({
          nodo, decision: 'descarta', interfazSalida: '—', siguienteSalto: '—',
          ttlAntes: ttl, ttlDespues: ttl, macOrigen, macDestino,
          explicacion: `${nodo} no tiene en su tabla la MAC destino ${macDestino} en la VLAN ${vlanEsperada}, así que descarta la trama en esta simulación (sin inundación). Revisa la tabla de conmutación.`,
        });
        return { saltos, entregado: false, resumen: `El paquete se descartó en ${nodo}: MAC destino sin entrada en la VLAN ${vlanEsperada}.` };
      }
      const siguiente = nodo === 'SW1'
        ? (macDestino === MAC.R1_LAN ? 'R1' : macDestino === MAC.A ? 'A' : '—')
        : (macDestino === MAC.B ? 'B' : macDestino === MAC.R2_LAN ? 'R2' : '—');
      if (siguiente === 'B' || siguiente === 'A') {
        saltos.push({
          nodo, decision: 'reenvía', interfazSalida: `puerto ${fila.puerto} (VLAN ${fila.vlan})`,
          siguienteSalto: `Host ${siguiente}`, ttlAntes: ttl, ttlDespues: ttl, macOrigen, macDestino,
          explicacion: `${nodo} encuentra la MAC de ${siguiente} en el puerto ${fila.puerto} (VLAN ${fila.vlan}) y reenvía la trama hacia el host.`,
        });
        saltos.push({
          nodo: siguiente, decision: 'entrega', interfazSalida: '—',
          siguienteSalto: '—', ttlAntes: ttl, ttlDespues: ttl, macOrigen, macDestino,
          explicacion: `Host ${siguiente} recibe la trama: la MAC destino es la suya y la IP destino (${textoIP(b.ip)}) coincide. Las IP de origen (${textoIP(a.ip)}) y destino nunca cambiaron: no hay NAT en el ejemplo.`,
        });
        return {
          saltos, entregado: siguiente === 'B',
          resumen: siguiente === 'B'
            ? `El paquete llegó a B en ${saltos.length} saltos con TTL final ${ttl} (solo decrementan los routers).`
            : 'El paquete regresó a A sin llegar a B.',
        };
      }
      if (siguiente === '—') {
        saltos.push({
          nodo, decision: 'descarta', interfazSalida: '—', siguienteSalto: '—',
          ttlAntes: ttl, ttlDespues: ttl, macOrigen, macDestino,
          explicacion: `${nodo} tiene la MAC ${macDestino} en el puerto ${fila.puerto}, pero en esta topología ese puerto no lleva a ningún nodo conocido; se descarta.`,
        });
        return { saltos, entregado: false, resumen: `El paquete se descartó en ${nodo}: destino de capa 2 desconocido en la topología.` };
      }
      saltos.push({
        nodo, decision: 'reenvía', interfazSalida: fila.puerto === 'troncal' ? `troncal (VLAN ${fila.vlan})` : `puerto ${fila.puerto} (VLAN ${fila.vlan})`,
        siguienteSalto: siguiente, ttlAntes: ttl, ttlDespues: ttl, macOrigen, macDestino,
        explicacion: `${saltos.length === 0 ? `${decisionA} ` : ''}${nodo} busca la MAC destino ${macDestino} en su tabla (VLAN ${fila.vlan}) y reenvía por ${fila.puerto === 'troncal' ? 'el puerto troncal' : `el puerto ${fila.puerto}`}. Un switch no toca el TTL ni las IP.`,
      });
      nodo = siguiente;
      continue;
    }

    // Router R1 o R2
    const router = nodo as 'R1' | 'R2';
    visitaRouters.push(router);
    const ttlAntes = ttl;
    ttl -= 1;
    if (ttl <= 0) {
      saltos.push({
        nodo: router, decision: 'descarta', interfazSalida: '—', siguienteSalto: '—',
        ttlAntes, ttlDespues: 0, macOrigen, macDestino,
        explicacion: `${router} decrementa el TTL de ${ttlAntes} a 0 y descarta el paquete: el TTL llegó a cero en tránsito (en una red real enviaría un ICMP «tiempo excedido»).`,
      });
      return { saltos, entregado: false, resumen: `El paquete expiró en ${router}: el TTL llegó a 0.` };
    }
    const coincidencias = rutas[router].filter((r) => enRed(b.ip, r.red));
    if (coincidencias.length === 0) {
      saltos.push({
        nodo: router, decision: 'descarta', interfazSalida: '—', siguienteSalto: '—',
        ttlAntes, ttlDespues: ttl, macOrigen, macDestino,
        explicacion: `${router} busca ${textoIP(b.ip)} en su tabla y ninguna ruta coincide: destino sin ruta, el paquete se descarta aquí. Agrega una ruta que cubra la red de B.`,
      });
      return { saltos, entregado: false, resumen: `El paquete se descartó en ${router}: destino sin ruta.` };
    }
    const ruta = coincidencias.reduce((mejor, r) => (r.red.prefijo > mejor.red.prefijo ? r : mejor));
    const esDirecta = ruta.siguienteSalto === 'directa';
    // Resolver el siguiente nodo y las MAC de la nueva trama según la ruta elegida.
    let siguienteNodo: string;
    let nuevaMacOrigen: string;
    let nuevaMacDestino: string;
    let interfaz: string;
    if (router === 'R1' && esDirecta && enRed(b.ip, parseCIDR('198.51.100.0/26', 'LAN de A'))) {
      siguienteNodo = 'SW1'; nuevaMacOrigen = MAC.R1_LAN; nuevaMacDestino = MAC.B; interfaz = 'LAN 198.51.100.0/26';
    } else if (router === 'R1') {
      siguienteNodo = 'R2'; nuevaMacOrigen = MAC.R1_WAN; nuevaMacDestino = MAC.R2_WAN; interfaz = 'enlace 192.0.2.0/30';
    } else if (router === 'R2' && esDirecta && enRed(b.ip, parseCIDR('203.0.113.0/27', 'LAN de B'))) {
      siguienteNodo = 'SW2'; nuevaMacOrigen = MAC.R2_LAN; nuevaMacDestino = MAC.B; interfaz = 'LAN 203.0.113.0/27';
    } else {
      siguienteNodo = 'R1'; nuevaMacOrigen = MAC.R2_WAN; nuevaMacDestino = MAC.R1_WAN; interfaz = 'enlace 192.0.2.0/30';
    }
    const bucle = visitaRouters.filter((r) => r === siguienteNodo).length >= 2;
    saltos.push({
      nodo: router, decision: 'reenvía', interfazSalida: interfaz,
      siguienteSalto: esDirecta ? `${siguienteNodo} (red conectada)` : `${ruta.siguienteSalto} (${siguienteNodo})`,
      ttlAntes, ttlDespues: ttl, macOrigen: nuevaMacOrigen, macDestino: nuevaMacDestino,
      explicacion: `${router} elige la ruta de prefijo más largo que coincide con ${textoIP(b.ip)}: ${ruta.redTexto}${esDirecta ? ' (conectada)' : ` vía ${ruta.siguienteSalto}`}. Decrementa el TTL ${ttlAntes} → ${ttl} y reescribe las MAC de la trama (${nuevaMacOrigen} → ${nuevaMacDestino}); las IP no cambian.${bucle ? ' Ojo: el paquete ya pasó por el siguiente router; hay un bucle de enrutamiento y el TTL lo terminará descartando.' : ''}`,
    });
    macOrigen = nuevaMacOrigen;
    macDestino = nuevaMacDestino;
    nodo = siguienteNodo;
  }
  return {
    saltos, entregado: false,
    resumen: `Se alcanzó el tope de ${MAX_SALTOS} saltos sin entregar: hay un bucle de enrutamiento (el paquete repite nodos con TTL decreciente).`,
  };
}
