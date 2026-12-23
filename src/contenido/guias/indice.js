import mordieron from './mordieron.js';
import toxico from './toxico.js';
import sangra from './sangra.js';
import atora from './atora.js';
import calor from './calor.js';
import convulsiona from './convulsiona.js';
import golpe from './golpe.js';
import picadura from './picadura.js';
import nocome from './nocome.js';
import noresponde from './noresponde.js';
import basica from './basica.js';

/** Las diez, en el orden de la pantalla. `frase` es como se cuenta en el mensaje al veterinario. */
export const SITUACIONES = [
  { id: 'mordieron', icono: 'tooth', titulo: '{Lo} mordieron', frase: '{lo} mordieron', guia: mordieron },
  { id: 'toxico', icono: 'skull', titulo: 'Comió algo tóxico', frase: 'comió algo que puede ser tóxico', guia: toxico },
  { id: 'sangra', icono: 'drop', titulo: 'Sangra mucho', frase: 'tiene una herida que sangra', guia: sangra },
  { id: 'atora', icono: 'wind', titulo: 'Se atora, no respira bien', frase: 'no respira bien, parece que se atoró', guia: atora },
  { id: 'calor', icono: 'thermometer-hot', titulo: 'Golpe de calor', frase: 'parece tener un golpe de calor', guia: calor },
  { id: 'convulsiona', icono: 'lightning', titulo: 'Convulsiona', frase: 'tuvo una convulsión', guia: convulsiona },
  { id: 'golpe', icono: 'bone', titulo: 'Golpe o caída', frase: 'se dio un golpe fuerte', guia: golpe },
  { id: 'picadura', icono: 'bug', titulo: 'Picadura, hinchazón', frase: 'tiene una picadura', guia: picadura },
  { id: 'nocome', icono: 'bowl-food', titulo: 'No come', frase: 'no quiere comer', guia: nocome, conejo: { titulo: 'No come ni hace bolitas', frase: 'no come o no hace bolitas' } },
  { id: 'noresponde', icono: 'heartbeat', titulo: 'No responde', frase: 'no responde', guia: noresponde },
];
export const BASICA = { id: 'basica', icono: 'first-aid-kit', titulo: 'Qué hacer', frase: 'está mal', guia: basica };

export const CON_GUIA = ['perro', 'gato', 'conejo'];
const PORID = Object.fromEntries([...SITUACIONES, BASICA].map((s) => [s.id, s]));

export const situacion = (id, especie) => { const s = PORID[id]; return s && { ...s, ...(s[especie] ?? {}) }; };

/** El grafo de una situación para una especie, con su nombre completo para los mensajes de error. */
export function guiaDe(id, especie) {
  const s = PORID[id], g = id === 'basica' ? s.guia.otra : s?.guia[especie];
  return g && { id: `${id}/${especie}`, ...g };
}
export const todasLasGuias = () => [...SITUACIONES.flatMap((s) => CON_GUIA.map((e) => guiaDe(s.id, e))), guiaDe('basica', 'otra')];
