const perro = {
  inicio: 'tiempo',
  pasos: {
    tiempo: { texto: '¿Cuánto lleva {n} sin comer?', fuentes: ['webvetNoCome'], opciones: [{ t: 'Menos de un día', va: 'signos' }, { t: 'Un día o más', va: 'hoy' }, { t: 'Es cachorr{o}', va: 'cachorro' }] },
    cachorro: { salida: 'llama', texto: 'Un cachorro aguanta mucho menos. Llama ahora.', ayuda: 'Di cuándo comió por última vez y si toma agua.', fuentes: ['webvetNoCome'] },
    signos: { texto: '¿También vomita, tiene diarrea, no toma agua o está muy decaíd{o}?', fuentes: ['webvetNoCome'], opciones: [{ t: 'Sí', va: 'hoy' }, { t: 'No', va: 'cuida' }] },
    hoy: { salida: 'hoy', texto: 'Que hoy l{o} vea el veterinario.', ayuda: 'Déjale agua fresca. Anota cuándo comió por última vez.', no: 'No le des medicinas de personas.', fuentes: ['webvetNoCome', 'illinoisAnalgesicos'] },
    cuida: { salida: 'cuida', texto: 'Ofrécele su comida de siempre y agua fresca, sin obligarl{o}.', vigila: ['Cumple un día sin comer', 'Vomita o tiene diarrea', 'Deja de tomar agua'], fuentes: ['webvetNoCome'] },
  },
};

const gato = {
  inicio: 'tiempo',
  pasos: {
    tiempo: { texto: '¿Cuánto lleva {n} sin comer?', fuentes: ['catsNoCome'], opciones: [{ t: 'Menos de un día', va: 'signos' }, { t: 'Un día o más', va: 'hoy' }, { t: 'Es gatit{o}, y ya van 12 horas', va: 'gatito' }] },
    gatito: { salida: 'llama', texto: 'Doce horas ya es mucho para un gatito. Llama ahora.', ayuda: 'Di cuándo comió por última vez y si toma agua.', fuentes: ['catsNoCome'] },
    signos: { texto: '¿También vomita, tiene diarrea, no toma agua o está muy decaíd{o}?', fuentes: ['webvetNoCome'], opciones: [{ t: 'Sí', va: 'hoy' }, { t: 'No', va: 'cuida' }] },
    hoy: { salida: 'hoy', texto: 'Que hoy l{o} vea el veterinario.', ayuda: 'Un gato que pasa días sin comer se puede enfermar del hígado.', no: 'No le des medicinas de personas.', fuentes: ['catsNoCome', 'illinoisHigado', 'illinoisAnalgesicos'] },
    cuida: { salida: 'cuida', texto: 'Ofrécele su comida de siempre, en un lugar tranquilo.', vigila: ['Cumple un día sin comer', 'Vomita o tiene diarrea', 'Se esconde o no quiere que l{o} toquen'], fuentes: ['catsNoCome', 'vcaDolor'] },
  },
};

const conejo = {
  inicio: 'tiempo',
  pasos: {
    tiempo: { texto: '¿Cuánto lleva {n} sin comer o sin hacer bolitas?', fuentes: ['petmdNoCome', 'rabbitNoCome'], opciones: [{ t: 'Menos de 8 horas', va: 'signos' }, { t: 'Entre 8 y 12 horas', va: 'llama' }, { t: 'Más de 12 horas, o no sé', va: 'ahora' }] },
    signos: { texto: '¿Está encogid{o}, rechina los dientes o tiene la barriga hinchada?', fuentes: ['petmdNoCome'], opciones: [{ t: 'Sí', va: 'ahora' }, { t: 'No', va: 'heno' }] },
    heno: { texto: 'Ofrécele heno, hojas frescas y agua. Mira si come y si hace bolitas.', no: 'Nada para la barriga sin tu veterinario.', dibujo: 'heno', fuentes: ['rwaf', 'petmdNoCome'], va: 'cuida' },
    cuida: { salida: 'cuida', texto: 'Míral{o} cada hora. A las 8 horas sin comer, llama.', vigila: ['Cumple 8 horas sin comer: llama', 'Cumple 12 horas: ve ya', 'Se encoge o rechina los dientes: ve ya'], fuentes: ['petmdNoCome', 'rabbitNoCome'] },
    llama: { salida: 'llama', texto: 'Llama ahora. No esperes a que cumpla 12 horas.', ayuda: 'Di cuándo comió y cuándo viste las últimas bolitas.', no: 'Nada para la barriga sin tu veterinario.', fuentes: ['petmdNoCome', 'rwaf'] },
    ahora: { salida: 'ahora', texto: 'Ve ya. Doce horas sin comer es una emergencia en un conejo.', ayuda: 'Se le está parando el intestino.', no: 'Nada para la barriga sin tu veterinario.', fuentes: ['rabbitNoCome', 'petmdNoCome', 'rwaf'] },
  },
};

export default { id: 'nocome', perro, gato, conejo };
