import perroHerida from './perro-herida.js';
import perroCalor from './perro-calor.js';
import perroRcp from './perro-rcp.js';
import gatoVenenos from './gato-venenos.js';
import gatoPastilla from './gato-pastilla.js';
import gatoDolor from './gato-dolor.js';
import conejoBolitas from './conejo-bolitas.js';
import conejoCargar from './conejo-cargar.js';
import conejoBotiquin from './conejo-botiquin.js';

export const CURSOS = [perroHerida, perroCalor, perroRcp, gatoVenenos, gatoPastilla, gatoDolor, conejoBolitas, conejoCargar, conejoBotiquin];
export const curso = (id) => CURSOS.find((c) => c.id === id);
