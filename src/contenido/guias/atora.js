const LLAMA = { salida: 'llama', texto: 'Llama al veterinario aunque ya respire bien.', ayuda: 'Cuéntale con qué se atoró, y pregunta si hay que revisarl{o}.', fuentes: ['pdsaAtoro'] };
const TOSE = { texto: 'Déjal{o} toser y mantén la calma. Prepara la salida al veterinario.', no: 'No le metas los dedos ni empujes lo que tiene.', fuentes: ['pdsaAtoro', 'avma'], va: 'ahora' };
const AHORA = { salida: 'ahora', texto: 'Ve ya al veterinario: puede empeorar en el camino.', ayuda: 'Llama antes de salir, para que te esperen.', fuentes: ['avma', 'pdsaRespirar'] };
const SIGUE = { salida: 'ahora', otra: 'noresponde', texto: 'Repítelo en el camino, sin parar.', ayuda: 'Si se desmaya, toca el botón de abajo.', fuentes: ['pdsaAtoro', 'avma'] };
const BOCA = { texto: 'Ábrele la boca con las dos manos. Si ves el objeto, sácalo con una pinza.', no: 'No lo busques con los dedos: lo puedes empujar, o te puede morder.', dibujo: 'boca', fuentes: ['pdsaAtoro', 'avma'], va: 'salio' };
const YA = { texto: '¿Ya respira?', fuentes: ['pdsaAtoro'], opciones: [{ t: 'Sí', va: 'llama' }, { t: 'No', va: 'sigue' }] };
const BALANCEA = { texto: 'Sostenl{o} por los muslos, cabeza abajo, y balancéal{o} con suavidad.', ayuda: 'Si no sale, presiona su barriga justo detrás de las costillas.', dibujo: 'balancear', fuentes: ['avma'], va: 'ya' };
const AIRE = { texto: '¿Puede toser, o le entra algo de aire?', fuentes: ['pdsaAtoro', 'avma'], opciones: [{ t: 'Sí', va: 'tose' }, { t: 'No', va: 'boca' }] };

const perro = {
  inicio: 'aire',
  pasos: {
    aire: AIRE, tose: TOSE, ahora: AHORA, boca: BOCA,
    salio: { texto: '¿Salió?', fuentes: ['pdsaAtoro'], opciones: [{ t: 'Sí, ya respira', va: 'llama' }, { t: 'No', va: 'tamano' }] },
    tamano: { texto: '¿Puedes levantarl{o} con facilidad?', fuentes: ['avma'], opciones: [{ t: 'Sí', va: 'chico', hasta: 10000 }, { t: 'No, pesa mucho', va: 'grande' }] },
    chico: BALANCEA,
    grande: { texto: 'Por detrás, pon un puño bajo sus costillas y empuja hacia arriba y adelante.', ayuda: 'Hazlo con fuerza y varias veces seguidas.', dibujo: 'empujar', fuentes: ['avma'], va: 'ya' },
    ya: YA, llama: LLAMA, sigue: SIGUE,
  },
};

const gato = {
  inicio: 'aire',
  pasos: {
    aire: AIRE,
    tose: { ...TOSE, ayuda: 'Un gato que respira con la boca abierta es una emergencia.', fuentes: ['pdsaAtoro', 'pdsaGatoRespira'] },
    ahora: AHORA, boca: BOCA,
    salio: { texto: '¿Salió?', fuentes: ['pdsaAtoro'], opciones: [{ t: 'Sí, ya respira', va: 'llama' }, { t: 'No', va: 'chico' }] },
    chico: BALANCEA, ya: YA, llama: LLAMA, sigue: SIGUE,
  },
};

const conejo = {
  inicio: 'boca',
  pasos: {
    boca: { texto: '¿Respira por la boca, estira el cuello o se desmayó?', ayuda: 'Un conejo respira por la nariz. Si abre la boca para respirar, es grave.', fuentes: ['rwaf'], opciones: [{ t: 'Sí', va: 'quieto' }, { t: 'No, pero respira raro', va: 'quieto2' }] },
    quieto: { texto: 'Ponl{o} derecho en su transportadora, con aire y sin apretarl{o}.', no: 'No l{o} pongas boca arriba ni le metas nada en la boca.', dibujo: 'transportadora', fuentes: ['rwaf', 'rspcaCargar'], va: 'ahora' },
    quieto2: { texto: 'Ponl{o} en su transportadora, a la sombra y sin ruido.', no: 'No le metas nada en la boca.', dibujo: 'transportadora', fuentes: ['rwaf'], va: 'llama' },
    ahora: { salida: 'ahora', otra: 'noresponde', texto: 'Ve ya. Cada minuto cuenta.', ayuda: 'Llama desde el carro, para que te esperen.', fuentes: ['rwaf'] },
    llama: { salida: 'llama', texto: 'Llama ahora y describe cómo respira.', ayuda: 'Un video corto ayuda más que explicarlo.', fuentes: ['rwaf', 'pdsaRespirar'] },
  },
};

export default { id: 'atora', perro, gato, conejo };
