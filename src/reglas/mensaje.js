/** El mensaje que ya va escrito para el veterinario. */
import { peso as escribirPeso } from '../../nucleo/js/numeros.js';
import { aFecha, hora, hace } from '../../nucleo/js/fechas.js';
import { especieDe, decir } from './especies.js';

export function saludo(contacto) {
  const n = contacto?.nombre ?? '';
  return /^(dra\.?|doctora)\b/i.test(n) ? 'Hola, doctora.' : /^(dr\.?|doctor)\b/i.test(n) ? 'Hola, doctor.' : 'Hola.';
}

/** «Luna, perra de 12,4 kg» */
export const quienEs = (m, peso) => `${m.nombre}, ${especieDe(m).toLowerCase()}${peso ? ` de ${escribirPeso(peso.gramos)}` : ''}`;

/**
 * `paso`: qué pasó, en una frase. `respuestas`: [[pregunta, respuesta]] de la guía.
 * `medicinas`: [{ nombre, dosis, ultima }] que toma ahora.
 */
export function mensaje({ contacto, mascota, peso, paso, respuestas = [], medicinas = [], ahora, extra = '' }) {
  const hoy = aFecha(ahora), partes = [`${saludo(contacto)} ${quienEs(mascota, peso)}, ${decir(paso, mascota)}.`];
  if (respuestas.length) partes.push(respuestas.map(([p, r]) => `${decir(p, mascota)} ${r}`).join('\n'));
  if (extra) partes.push(extra);
  partes.push([
    ...(medicinas.length ? medicinas.map((x) => `Toma: ${[x.nombre, x.dosis].filter(Boolean).join(', ')}.${x.ultima ? ` La última fue ${hace(aFecha(x.ultima), hoy)} a las ${hora(x.ultima)}.` : ''}`) : ['No toma ninguna medicina.']),
    `Alergias: ${mascota.alergias || 'ninguna anotada'}.`,
  ].join('\n'));
  partes.push(`¿${mascota.sexo === 'hembra' ? 'Puede recibirla' : 'Puede recibirlo'} ahora?`);
  return partes.join('\n\n');
}
