const SOMBRA = { texto: 'Llévatel{o} a la sombra o a un cuarto fresco.', dibujo: 'sombra', fuentes: ['pdsaCalor', 'avma'] };
const AIRE = { texto: 'Ponle un ventilador, o abre puertas y ventanas.', ayuda: 'Ofrécele agua fresca, sin obligarl{o}.', dibujo: 'ventilador', fuentes: ['pdsaCalor', 'avma'], va: 'signos' };
const AHORA = { salida: 'ahora', texto: 'Ve ya, con las ventanas abiertas o con aire acondicionado.', ayuda: 'Que alguien siga mojándol{o} en el camino. Si no responde, que no le entre agua por la nariz.', fuentes: ['pdsaCalor'] };
const LLAMA = { salida: 'llama', texto: 'Llama ahora, aunque se vea mejor.', ayuda: 'Sigue mojándol{o} mientras te contestan.', fuentes: ['pdsaCalor'] };

const perro = {
  inicio: 'sombra',
  pasos: {
    sombra: { ...SOMBRA, va: 'agua' },
    agua: { texto: 'Échale agua de la llave por todo el cuerpo, despacio.', no: 'Que no le entre por la nariz ni la boca. No l{o} tapes con toallas mojadas: calientan.', dibujo: 'manguera', fuentes: ['pdsaCalor'], va: 'aire' },
    aire: AIRE,
    signos: { texto: '¿Vomita, se tambalea, convulsiona, está muy débil o no responde?', fuentes: ['pdsaCalorPerro', 'cornellCalor'], opciones: [{ t: 'Sí', va: 'ahora' }, { t: 'No', va: 'llama' }] },
    ahora: AHORA, llama: LLAMA,
  },
};

const gato = {
  inicio: 'sombra',
  pasos: {
    sombra: { ...SOMBRA, va: 'panos' },
    panos: { texto: 'Pásale un paño con agua fresca por el cuello, las axilas y las ingles.', ayuda: 'Cámbialo cada pocos minutos.', no: 'Sin tina ni manguera: el susto l{o} pone peor.', dibujo: 'panos', fuentes: ['avma', 'pdsaCalor'], va: 'aire' },
    aire: AIRE,
    signos: { texto: '¿Respira con la boca abierta, vomita, se tambalea o no responde?', fuentes: ['pdsaGatoRespira', 'pdsaCalor'], opciones: [{ t: 'Sí', va: 'ahora' }, { t: 'No', va: 'llama' }] },
    ahora: AHORA, llama: LLAMA,
  },
};

const conejo = {
  inicio: 'sombra',
  pasos: {
    sombra: { ...SOMBRA, fuentes: ['pdsaCalorConejo'], va: 'orejas' },
    orejas: { texto: 'Mójale las orejas con agua fría de la llave, y después el cuerpo, despacio.', no: 'Que no le entre agua por la nariz. No l{o} tapes con una toalla mojada.', dibujo: 'orejas', fuentes: ['pdsaCalorConejo'], va: 'aire' },
    aire: { texto: 'Ventila el cuarto y ponl{o} sobre una toalla fría y mojada.', ayuda: 'Pon también hielo envuelto en un trapo a su lado, si no se asusta.', dibujo: 'ventilador', fuentes: ['pdsaCalorConejo', 'rwaf'], va: 'signos' },
    signos: { texto: '¿Respira por la boca, tiembla, se tambalea, sangra o no se mueve?', fuentes: ['pdsaCalorConejo'], opciones: [{ t: 'Sí', va: 'ahora' }, { t: 'No', va: 'llama' }] },
    ahora: { ...AHORA, texto: 'Ve ya, con aire o ventanas abiertas y una transportadora ventilada.', ayuda: 'Que alguien siga mojándole las orejas en el camino.', fuentes: ['pdsaCalorConejo'] },
    llama: { ...LLAMA, ayuda: 'Sigue mojándole las orejas mientras te contestan.', fuentes: ['pdsaCalorConejo'] },
  },
};

export default { id: 'calor', perro, gato, conejo };
