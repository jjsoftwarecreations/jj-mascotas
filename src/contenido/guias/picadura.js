const VIGILA = ['Se le hincha rápido la cara o el cuello', 'Le cuesta respirar', 'Empeora en vez de bajar'];
const GRAVE = { texto: '¿Se le hincha la cara o el cuello, le cuesta respirar, o fue en la boca o muchas veces?', fuentes: ['pdsaPicadura', 'batterseaPicadura'], opciones: [{ t: 'Sí', va: 'ahora' }, { t: 'No', va: 'quien' }] };
const AHORA = { salida: 'ahora', otra: 'noresponde', texto: 'Ve ya: la hinchazón le puede cerrar la garganta.', ayuda: 'Llama desde el camino.', fuentes: ['pdsaPicadura', 'batterseaPicadura'] };
const QUIEN = { texto: '¿Qué l{o} picó?', fuentes: ['countryPicadura', 'merckCulebra', 'avma'], opciones: [{ t: 'Abeja, avispa u hormiga', va: 'aguijon' }, { t: 'Alacrán o araña, o no sé', va: 'llama' }, { t: 'Pudo ser una culebra', va: 'quieto' }] };
const AGUIJON = { texto: 'Si ves el aguijón, ráspalo con el borde de una tarjeta.', no: 'No lo aprietes con una pinza: suelta más veneno.', dibujo: 'tarjeta', fuentes: ['countryPicadura'] };
const LLAMA = { salida: 'llama', texto: 'Llama ahora y di qué viste y dónde l{o} picó.', ayuda: 'Una foto del animal, de lejos, ayuda.', fuentes: ['avma', 'pdsaPicadura'] };
const CULEBRA = {
  quieto: { texto: 'Cárgal{o}: que no camine. Deja la mordida como está.', no: 'Sin hielo, sin amarrar, sin cortar y sin chupar.', fuentes: ['merckCulebra', 'vinCulebra'], va: 'ya' },
  ya: { salida: 'ahora', texto: 'Sal ya al veterinario y avisa que pudo ser una culebra.', ayuda: 'Una foto de la culebra ayuda, si la puedes tomar de lejos.', fuentes: ['merckCulebra', 'vinCulebra'] },
};
const FRIO = { texto: 'Ponle un paño frío sobre la picadura.', segundos: 300, dibujo: 'pano', fuentes: ['countryPicadura', 'pdsaPicadura'] };

const perro = {
  inicio: 'grave',
  pasos: {
    grave: GRAVE, ahora: AHORA, quien: QUIEN, llama: LLAMA, ...CULEBRA,
    aguijon: { ...AGUIJON, va: 'frio' },
    frio: { ...FRIO, va: 'cuida' },
    cuida: { salida: 'cuida', texto: 'Quédate con {n} y míral{o} seguido el resto del día.', vigila: VIGILA, no: 'Antialérgico, solo si tu veterinario te dice cuál y cuánto.', fuentes: ['pdsaPicadura', 'countryPicadura'] },
  },
};

const conejo = {
  inicio: 'grave',
  pasos: {
    grave: GRAVE,
    seco: { salida: 'ahora', texto: 'Ve ya: los gusanos avanzan en horas.', no: 'No le mojes el pelo.', ayuda: 'Ponl{o} en una transportadora limpia y seca.', fuentes: ['rwaf'] },
    quien: { ...QUIEN, fuentes: [...QUIEN.fuentes, 'rwaf'], opciones: [QUIEN.opciones[0], { t: 'Tiene moscas o gusanos en el pelo', va: 'seco' }, ...QUIEN.opciones.slice(1)] },
    ahora: AHORA, llama: LLAMA, ...CULEBRA,
    aguijon: { ...AGUIJON, va: 'frio' },
    frio: { ...FRIO, va: 'consulta' },
    consulta: { salida: 'llama', texto: 'Llama para contarle, aunque se vea bien.', ayuda: 'Vigila también que coma y haga bolitas: el dolor le puede parar el intestino.', no: 'Antialérgico, solo si tu veterinario te dice cuál y cuánto.', fuentes: ['countryPicadura', 'rwaf'] },
  },
};

export default { id: 'picadura', perro, gato: perro, conejo };
