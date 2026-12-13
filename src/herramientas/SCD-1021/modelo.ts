// SCD-1021: direccionamiento IPv4 con parser propio, solo redes ficticias
// de documentación RFC 5737 en los ejemplos. Sin eval ni datos personales.
export interface Subred {
  numero: number;
  red: string;
  broadcast: string;
  primeraUtilizable: string | null;
  ultimaUtilizable: string | null;
  utilizables: number;
  prefijo: number;
}
export interface ResultadoIpv4 {
  ip: string;
  prefijo: number;
  mascara: string;
  wildcard: string;
  red: string;
  broadcast: string;
  primeraUtilizable: string | null;
  ultimaUtilizable: string | null;
  total: number;
  utilizables: number;
  tipoIp: string;
  subredes: Subred[];
  subredesTotales: number;
  prefijoSubred: number;
  recortado: boolean;
  interpretacion: string;
  notaLimite?: string;
}

export const MAX_FILAS_SUBRED = 64;
export const EJEMPLO = { ip: '198.51.100.0', prefijoOMascara: '24', subredes: '4', hosts: '' };

function analizarIp(texto: string, campo: string): number {
  const t = texto.trim();
  if (t === '') throw new Error(`Escribe la ${campo}: cuatro octetos separados por puntos, p. ej. 198.51.100.0.`);
  if (/\s/.test(t)) throw new Error(`La ${campo} no admite espacios internos: «${texto}».`);
  const partes = t.split('.');
  if (partes.length !== 4) {
    throw new Error(`La ${campo} debe tener cuatro octetos separados por puntos y «${t}» tiene ${partes.length}.`);
  }
  let valor = 0;
  for (const parte of partes) {
    if (parte === '') throw new Error(`Octeto vacío en la ${campo} «${t}»: cada octeto debe ser un número de 0 a 255.`);
    if (!/^\d+$/.test(parte)) {
      throw new Error(`«${parte}» no es un octeto válido en la ${campo}: solo dígitos decimales de 0 a 255, sin letras.`);
    }
    if (parte.length > 1 && parte.startsWith('0')) {
      throw new Error(`Octeto ambiguo «${parte}» en la ${campo}: no uses ceros a la izquierda.`);
    }
    const n = Number(parte);
    if (n > 255) throw new Error(`${n} no es un octeto válido: el máximo es 255. Revisa la ${campo}.`);
    valor = valor * 256 + n;
  }
  return valor;
}

function aTexto(valor: number): string {
  return [24, 16, 8, 0].map((s) => Math.floor(valor / 2 ** s) % 256).join('.');
}
function mascaraDe(prefijo: number): number {
  return prefijo === 0 ? 0 : 2 ** 32 - 2 ** (32 - prefijo);
}

function prefijoDesdeMascara(texto: string): number {
  const mascara = analizarIp(texto, 'máscara punteada');
  for (let p = 0; p <= 32; p++) {
    if (mascaraDe(p) === mascara) return p;
  }
  throw new Error(
    `Máscara no contigua: ${texto.trim()} mezcla unos y ceros; una máscara válida es unos seguidos de ceros, p. ej. 255.255.255.0 (/24).`,
  );
}

function enteroPositivo(texto: string, campo: string): number {
  const t = texto.trim();
  if (!/^\d+$/.test(t)) throw new Error(`${campo} debe ser un entero positivo y se encontró «${texto}».`);
  const n = Number(t);
  if (n < 1) throw new Error(`${campo} debe ser al menos 1.`);
  return n;
}

export interface EntradaIpv4 {
  ip: string;
  /** Prefijo «24» o máscara punteada «255.255.255.0». */
  prefijoOMascara: string;
  subredes?: string;
  hosts?: string;
}

export function calcular(entrada: EntradaIpv4): ResultadoIpv4 {
  const ip = analizarIp(entrada.ip, 'dirección IPv4');
  const pm = entrada.prefijoOMascara.trim();
  let prefijo: number;
  if (pm.includes('.')) {
    prefijo = prefijoDesdeMascara(pm);
  } else {
    if (!/^\d+$/.test(pm)) {
      throw new Error(`El prefijo debe ser un entero de 0 a 32 (o una máscara punteada) y se encontró «${entrada.prefijoOMascara}».`);
    }
    prefijo = Number(pm);
    if (prefijo > 32) {
      throw new Error(`Prefijo /${prefijo} fuera de rango: IPv4 tiene 32 bits, el prefijo va de 0 a 32.`);
    }
  }
  const mascara = mascaraDe(prefijo);
  const red = Math.floor(ip / 2 ** (32 - prefijo)) * 2 ** (32 - prefijo);
  const total = 2 ** (32 - prefijo);
  const broadcast = red + total - 1;

  // División en subredes: por cantidad pedida o por hosts deseados.
  let prefijoSubred = prefijo;
  let notaDivision = '';
  const hostsTexto = (entrada.hosts ?? '').trim();
  const subredesTexto = (entrada.subredes ?? '').trim();
  if (hostsTexto !== '') {
    const hosts = enteroPositivo(hostsTexto, 'Los hosts deseados por subred');
    let bitsHost = 0;
    while (2 ** bitsHost - 2 < hosts) bitsHost++;
    prefijoSubred = 32 - bitsHost;
    if (prefijoSubred < prefijo) {
      throw new Error(
        `No caben ${hosts} hosts por subred dentro de un /${prefijo}: haría falta un /${prefijoSubred}, más grande que la red dada. Pide menos hosts o usa un prefijo menor.`,
      );
    }
    notaDivision = `Para ${hosts} hosts utilizables hacen falta ${bitsHost} bits de host, así que cada subred es un /${prefijoSubred}.`;
  } else if (subredesTexto !== '') {
    const pedidas = enteroPositivo(subredesTexto, 'El número de subredes');
    let bits = 0;
    while (2 ** bits < pedidas) bits++;
    prefijoSubred = prefijo + bits;
    if (prefijoSubred > 32) {
      throw new Error(
        `No caben ${pedidas} subredes dentro de un /${prefijo}: harían falta ${bits} bits más y el prefijo pasaría de 32. Pide menos subredes.`,
      );
    }
    if (2 ** bits !== pedidas) {
      notaDivision = `Pediste ${pedidas} subredes; con bits enteros se obtienen ${2 ** bits} subredes /${prefijoSubred}.`;
    }
  }
  const subredesTotales = 2 ** (prefijoSubred - prefijo);
  const tamSubred = 2 ** (32 - prefijoSubred);
  const utilizablesSubred = prefijoSubred <= 30 ? tamSubred - 2 : prefijoSubred === 32 ? 1 : 0;
  const filas = Math.min(subredesTotales, MAX_FILAS_SUBRED);
  const subredes: Subred[] = [];
  for (let i = 0; i < filas; i++) {
    const redSub = red + i * tamSubred;
    const bcSub = redSub + tamSubred - 1;
    subredes.push({
      numero: i + 1,
      red: aTexto(redSub),
      broadcast: aTexto(bcSub),
      primeraUtilizable: prefijoSubred <= 30 ? aTexto(redSub + 1) : prefijoSubred === 32 ? aTexto(redSub) : null,
      ultimaUtilizable: prefijoSubred <= 30 ? aTexto(bcSub - 1) : prefijoSubred === 32 ? aTexto(bcSub) : null,
      utilizables: utilizablesSubred,
      prefijo: prefijoSubred,
    });
  }

  let utilizables: number;
  let primera: string | null;
  let ultima: string | null;
  let notaLimite: string | undefined;
  if (prefijo <= 30) {
    utilizables = total - 2;
    primera = aTexto(red + 1);
    ultima = aTexto(broadcast - 1);
  } else if (prefijo === 31) {
    utilizables = 0;
    primera = null;
    ultima = null;
    notaLimite =
      'Caso límite /31: hay 2 direcciones y en el modelo clásico 0 utilizables (red y broadcast se consumen). Como ampliación, RFC 3021 permite usar ambas en enlaces punto a punto.';
  } else {
    utilizables = 1;
    primera = aTexto(ip);
    ultima = aTexto(ip);
    notaLimite = 'Caso límite /32: es un host único, una sola dirección; red y broadcast coinciden con la IP.';
  }
  if (prefijo === 0) {
    notaLimite = 'Caso límite /0: abarca todo IPv4 (2^32 direcciones); la tabla de subredes se recorta al tope declarado.';
  }

  const tipoIp =
    prefijo === 32
      ? 'host único (/32)'
      : ip === red
        ? 'dirección de red (no se asigna a un host)'
        : ip === broadcast
          ? 'dirección de broadcast (no se asigna a un host)'
          : prefijo === 31
            ? 'extremo de enlace punto a punto (/31)'
            : 'dirección utilizable de host';
  const indiceSubred = Math.floor((ip - red) / tamSubred) + 1;
  const interpretacion =
    `Los primeros ${prefijo} bits son la parte de red y los ${32 - prefijo} restantes la de host. ` +
    `${aTexto(ip)}/${prefijo} es ${tipoIp}; su red es ${aTexto(red)} y su broadcast ${aTexto(broadcast)}. ` +
    (subredesTotales > 1
      ? `Al dividir en ${subredesTotales} subredes /${prefijoSubred}, la IP pertenece a la subred ${indiceSubred} (${subredes[Math.min(indiceSubred, filas) - 1].red}/${prefijoSubred}). `
      : '') +
    notaDivision;

  return {
    ip: aTexto(ip),
    prefijo,
    mascara: aTexto(mascara),
    wildcard: aTexto(2 ** 32 - 1 - mascara),
    red: aTexto(red),
    broadcast: aTexto(broadcast),
    primeraUtilizable: primera,
    ultimaUtilizable: ultima,
    total,
    utilizables,
    tipoIp,
    subredes,
    subredesTotales,
    prefijoSubred,
    recortado: subredesTotales > MAX_FILAS_SUBRED,
    interpretacion: interpretacion.trim(),
    notaLimite,
  };
}

export interface Pregunta {
  texto: string;
  respuesta: string;
  explicacion: string;
}

/** Preguntas de práctica deterministas sobre la red ficticia actual. */
export function generarPregunta(r: ResultadoIpv4, indice: number): Pregunta {
  const segunda = r.subredes[1] ?? r.subredes[0];
  const preguntas: Pregunta[] = [
    {
      texto: `¿Cuál es la dirección de broadcast de ${r.ip}/${r.prefijo}?`,
      respuesta: r.broadcast,
      explicacion: `Broadcast = red con todos los bits de host en 1: ${r.broadcast}.`,
    },
    {
      texto: `¿Cuántas direcciones utilizables tiene cada subred /${r.prefijoSubred} de la tabla?`,
      respuesta: String(segunda.utilizables),
      explicacion:
        r.prefijoSubred <= 30
          ? `Utilizables = 2^(32−${r.prefijoSubred}) − 2 = ${segunda.utilizables} (se restan red y broadcast).`
          : `En /${r.prefijoSubred} el modelo clásico da ${segunda.utilizables} utilizables.`,
    },
    {
      texto: `¿Cuál es la primera dirección utilizable de la subred ${segunda.numero} (${segunda.red}/${segunda.prefijo})?`,
      respuesta: segunda.primeraUtilizable ?? 'ninguna',
      explicacion: segunda.primeraUtilizable
        ? `La primera utilizable es la red + 1: ${segunda.primeraUtilizable}.`
        : 'En este prefijo no hay utilizables en el modelo clásico.',
    },
    {
      texto: `¿${segunda.red} y ${segunda.broadcast} están en la misma subred /${segunda.prefijo}? Responde sí o no.`,
      respuesta: 'sí',
      explicacion: `Sí: son la red y el broadcast de la misma subred ${segunda.numero}.`,
    },
  ];
  return preguntas[indice % preguntas.length];
}

export function revisarRespuesta(pregunta: Pregunta, texto: string): boolean {
  const normalizar = (s: string) => s.trim().toLowerCase().replace('si', 'sí');
  return normalizar(texto) === normalizar(pregunta.respuesta);
}
