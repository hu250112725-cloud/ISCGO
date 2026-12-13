// AED-1286: clase Cuenta e instancias. Métodos acotados, sin eval ni código del estudiante.
export const MAX_INSTANCIAS = 6;

export interface Instancia {
  id: string;
  nombre: string;
  saldo: number;
}

export interface EntradaHistorial {
  instancia: string;
  metodo: 'depositar' | 'retirar' | 'consultarSaldo' | 'crear';
  monto: number | null;
  antes: number | null;
  despues: number | null;
  aceptado: boolean;
  mensaje: string;
}

export interface Estado {
  instancias: Instancia[];
  historial: EntradaHistorial[];
  siguiente: number;
}

const redondear = (n: number) => Math.round(n * 100) / 100;

export function ejemploPrecargado(): Estado {
  return {
    instancias: [
      { id: 'cuentaA', nombre: 'cuentaA', saldo: 500 },
      { id: 'cuentaB', nombre: 'cuentaB', saldo: 50 },
    ],
    historial: [],
    siguiente: 2, // C
  };
}

function parsearMonto(texto: string): number {
  const t = texto.trim();
  if (t === '') throw new Error('Escribe un monto: el campo está vacío.');
  if (!/^-?\d+(\.\d{1,2})?$/.test(t)) {
    throw new Error(`«${t}» no es un monto válido: escribe un número como 200 o 150.50.`);
  }
  return redondear(Number(t));
}

export function crearInstancia(
  estado: Estado,
  saldoInicialTexto: string,
): { estado: Estado; mensaje: string; aceptado: boolean } {
  if (estado.instancias.length >= MAX_INSTANCIAS) {
    const mensaje = `Límite alcanzado: ya hay ${MAX_INSTANCIAS} instancias (máximo ${MAX_INSTANCIAS}). Reinicia el ejemplo para crear otras.`;
    return { estado, mensaje, aceptado: false };
  }
  let saldo: number;
  try {
    saldo = parsearMonto(saldoInicialTexto);
  } catch (e) {
    return { estado, mensaje: e instanceof Error ? e.message : 'Saldo inicial no válido.', aceptado: false };
  }
  if (saldo < 0) {
    return {
      estado,
      mensaje: `Saldo inicial negativo rechazado: el saldo inicial debe ser mayor o igual que 0 y escribiste ${saldo}. No se creó ninguna instancia.`,
      aceptado: false,
    };
  }
  const nombre = `cuenta${String.fromCharCode(65 + estado.siguiente)}`;
  const mensaje = `Se creó ${nombre} con saldo ${saldo}. Las demás instancias no cambiaron: cada objeto guarda su propio estado.`;
  return {
    estado: {
      instancias: [...estado.instancias, { id: nombre, nombre, saldo }],
      historial: [
        ...estado.historial,
        { instancia: nombre, metodo: 'crear', monto: saldo, antes: null, despues: saldo, aceptado: true, mensaje },
      ],
      siguiente: estado.siguiente + 1,
    },
    mensaje,
    aceptado: true,
  };
}

export function invocar(
  estado: Estado,
  id: string,
  metodo: 'depositar' | 'retirar' | 'consultarSaldo',
  montoTexto = '',
): { estado: Estado; mensaje: string; aceptado: boolean } {
  const instancia = estado.instancias.find((i) => i.id === id);
  if (!instancia) return { estado, mensaje: 'Instancia no reconocida.', aceptado: false };
  const antes = instancia.saldo;

  const registrar = (despues: number, aceptado: boolean, mensaje: string, monto: number | null) => ({
    estado: {
      ...estado,
      instancias: estado.instancias.map((i) => (i.id === id ? { ...i, saldo: despues } : i)),
      historial: [
        ...estado.historial,
        { instancia: instancia.nombre, metodo, monto, antes, despues, aceptado, mensaje },
      ],
    },
    mensaje,
    aceptado,
  });

  if (metodo === 'consultarSaldo') {
    return registrar(antes, true,
      `${instancia.nombre}.consultarSaldo() devuelve ${antes}; consultar no cambia el estado.`, null);
  }

  let monto: number;
  try {
    monto = parsearMonto(montoTexto);
  } catch (e) {
    const detalle = e instanceof Error ? e.message : 'Monto no válido.';
    return registrar(antes, false,
      `${instancia.nombre}, ${metodo} rechazado: ${detalle} El saldo sigue en ${antes}.`, null);
  }
  if (monto <= 0) {
    return registrar(antes, false,
      `${instancia.nombre}, ${metodo} ${monto} rechazado: el monto debe ser mayor que cero. El saldo sigue en ${antes}.`,
      monto);
  }
  if (metodo === 'retirar' && monto > antes) {
    return registrar(antes, false,
      `${instancia.nombre}, retirar ${monto} rechazado: saldo insuficiente: tienes ${antes} y pediste ${monto}; saldo sigue en ${antes}.`,
      monto);
  }
  const despues = redondear(metodo === 'depositar' ? antes + monto : antes - monto);
  return registrar(despues, true,
    `${instancia.nombre}.${metodo}(${monto}) aceptado: saldo ${antes} → ${despues}. Solo cambió esta instancia.`,
    monto);
}

export function interpretacion(ultima: EntradaHistorial | undefined): string {
  if (!ultima) {
    return 'La clase Cuenta define el atributo privado saldo y los métodos; cuentaA (500) y cuentaB (50) son dos objetos con estado propio. Prueba depositar 200 en cuentaA y comprueba que cuentaB no cambia.';
  }
  if (!ultima.aceptado) {
    return `El método validó antes de modificar y rechazó la operación, así que el estado se conservó. Siguiente acción sugerida: ${ultima.metodo === 'retirar' ? 'prueba retirar exactamente el saldo' : 'escribe un monto mayor que cero'}.`;
  }
  if (ultima.metodo === 'crear') {
    return 'La nueva instancia nació de la misma clase pero con su propio saldo. Siguiente acción sugerida: invoca un método en ella y comprueba que las demás no se afectan.';
  }
  return 'El método cambió solo el estado de esa instancia; las demás conservan el suyo porque el atributo saldo vive en cada objeto, no en la clase. Siguiente acción sugerida: crea otra instancia y comprueba que no se afecta.';
}
