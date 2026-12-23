/** Seguimiento de una herida: qué días toca foto y qué señales avisan. */
import { diasEntre, sumarDias } from '../../nucleo/js/fechas.js';

export const DIAS = [1, 4, 8, 15];
/** Las cinco señales de infección del American Kennel Club. */
export const SENALES = [['roja', 'Más roja'], ['caliente', 'Más caliente'], ['hinchada', 'Más hinchada'], ['huele', 'Huele mal'], ['pus', 'Tiene pus']];

/** El primer día es el día 1. */
export const diaDe = (herida, fecha) => diasEntre(herida.desde, fecha) + 1;
export const hayFoto = (fotos, dia, herida) => fotos.some((f) => diaDe(herida, f.fecha) === dia);

/** La foto que toca hoy o la que quedó pendiente, si ya pasó un día de foto y nadie la tomó. */
export function tocaFoto(herida, fotos, hoy) {
  if (herida.estado === 'sanada') return null;
  const dia = diaDe(herida, hoy), toca = (herida.dias ?? DIAS).filter((d) => d <= dia).at(-1);
  if (!toca) return null;
  const ultima = Math.max(0, ...fotos.map((f) => diaDe(herida, f.fecha)));
  return ultima >= toca ? null : { dia, toca };
}

export const fechasDeFoto = (herida) => (herida.dias ?? DIAS).map((d) => ({ dia: d, fecha: sumarDias(herida.desde, d - 1) }));
export const malas = (senales) => SENALES.filter(([k]) => senales?.[k]).map(([, t]) => t);
