/**
 * La dosis la receta el veterinario en miligramos por kilo; aquí solo se hace la cuenta.
 * Todo en enteros: peso en gramos, receta en microgramos por kilo, frasco en microgramos por mililitro y
 * resultado en centésimas de mililitro.
 */
import { recetaActiva } from '../../nucleo/js/tomas.js';
import { diasEntre } from '../../nucleo/js/fechas.js';
import { decimal } from '../../nucleo/js/numeros.js';

export const PESO_VALE = 30;
/** Menos que esto no se puede medir con una jeringa. */
const MINIMO = 5;

/** Desde 1 ml se redondea a décimas, como las marcas de la jeringa; debajo, a centésimas, que son las de la jeringa de 1 ml. */
export function centesimas(ugKg, gramos, ugMl) {
  const redondo = (paso) => Math.floor((ugKg * gramos * 200 + 1000 * ugMl * paso) / (2000 * ugMl * paso)) * paso;
  return ugKg * gramos >= 1000 * ugMl ? redondo(10) : redondo(1);
}

export const enMl = (c) => `${decimal(c / 100, c % 10 ? 2 : 1)} ml`;

/** Qué impide calcular: peso, pesoViejo, receta, frasco o terminada. Lista vacía: se puede. */
export function falta(receta, peso, hoy, ahora) {
  const f = [];
  if (!peso) f.push('peso');
  else if (diasEntre(peso.fecha, hoy) > PESO_VALE) f.push('pesoViejo');
  if (!receta.ugKg) f.push('receta');
  if (!receta.ugMl) f.push('frasco');
  if (!recetaActiva(receta, ahora)) f.push('terminada');
  return f;
}

/** La dosis de una receta: `{ texto, centesimas?, exacta?, faltan }`. */
export function dosisDe(receta, peso, hoy, ahora) {
  if (receta.modo === 'fija') return { texto: receta.fija, faltan: recetaActiva(receta, ahora) ? [] : ['terminada'] };
  const faltan = falta(receta, peso, hoy, ahora);
  if (faltan.length) return { texto: null, faltan };
  const c = centesimas(receta.ugKg, peso.gramos, receta.ugMl), exacta = decimal((receta.ugKg * peso.gramos) / 1000 / receta.ugMl, 3);
  if (c < MINIMO) return { texto: null, faltan: ['muyPoco'], exacta };
  return { texto: enMl(c), centesimas: c, exacta, faltan: [] };
}

export const QUE_FALTA = {
  peso: 'Falta su peso',
  pesoViejo: 'Su peso es de hace más de 30 días',
  receta: 'Falta cuántos miligramos por kilo',
  frasco: 'Falta la concentración del frasco',
  terminada: 'La receta ya terminó',
  muyPoco: 'Da menos de lo que mide una jeringa. Pregunta a tu veterinario cómo darla',
};

/** La jeringa más chica donde cabe. Con más de 20 ml, se da en varias. */
export const jeringaPara = (c) => [100, 300, 500, 1000, 2000].find((x) => c <= x) ?? 2000;

/** Un peso muy distinto al anterior suele ser un error al escribir. */
export const cambioRaro = (antes, ahora) => !!antes && Math.abs(ahora - antes) * 10 > antes;
