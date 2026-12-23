/** Certificados, vacunas y demás papeles: hasta cuándo valen y cuándo avisar. */
import { diasEntre, sumarDias, sumarMeses } from '../../nucleo/js/fechas.js';

export const TIPOS = [
  ['vacuna', 'Vacuna', 'syringe'], ['desparasitacion', 'Desparasitación', 'bug'], ['microchip', 'Microchip', 'cpu'], ['esterilizacion', 'Esterilización', 'scissors'],
  ['salud', 'Certificado de salud', 'certificate'], ['viaje', 'Permiso de viaje', 'airplane-tilt'], ['receta', 'Receta', 'prescription'], ['examen', 'Examen', 'test-tube'], ['otro', 'Otro', 'file-text'],
];
export const tipo = (id) => TIPOS.find(([t]) => t === id) ?? TIPOS.at(-1);

/** Qué ofrecer en «¿Hasta cuándo vale?». El certificado zoosanitario de Agrocalidad vale 10 días, o 5 si va a Estados Unidos. */
export const VALE = {
  vacuna: [['anio', 'Un año'], ['tres', 'Tres años'], ['otra', 'Otra fecha'], ['no', 'No vence']],
  desparasitacion: [['mes', 'Un mes'], ['trimestre', 'Tres meses'], ['otra', 'Otra fecha'], ['no', 'No vence']],
  salud: [['mes', 'Un mes'], ['otra', 'Otra fecha'], ['no', 'No vence']],
  viaje: [['diez', '10 días'], ['cinco', '5 días, a Estados Unidos'], ['otra', 'Otra fecha']],
};
export const opcionesVale = (t) => VALE[t] ?? [['no', 'No vence'], ['anio', 'Un año'], ['otra', 'Otra fecha']];

export function vence(puesto, vale, otra) {
  const m = { mes: 1, trimestre: 3, anio: 12, tres: 36 }[vale], d = { diez: 10, cinco: 5 }[vale];
  if (vale === 'otra') return otra || undefined;
  return m ? sumarMeses(puesto, m) : d ? sumarDias(puesto, d) : undefined;
}

/** Treinta días antes; si vale menos que eso, dos días antes. */
export const diasDeAviso = (doc) => (doc.puesto && doc.vence && diasEntre(doc.puesto, doc.vence) <= 31 ? 2 : 30);

export function estado(doc, hoy) {
  if (!doc.vence) return 'sin fecha';
  const n = diasEntre(hoy, doc.vence);
  return n < 0 ? 'vencido' : n <= diasDeAviso(doc) ? 'por vencer' : 'vigente';
}

export function cuantoFalta(doc, hoy) {
  if (!doc.vence) return 'No vence';
  const n = diasEntre(hoy, doc.vence);
  if (n < 0) return n === -1 ? 'Venció ayer' : `Venció hace ${-n} días`;
  return n === 0 ? 'Vence hoy' : n === 1 ? 'Vence mañana' : `Faltan ${n} días`;
}
