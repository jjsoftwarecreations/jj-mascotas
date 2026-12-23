/** Para las mascotas que todavía no tienen guía propia: lo básico, y llamar. */
export default {
  id: 'basica',
  otra: {
    inicio: 'grave',
    pasos: {
      grave: { texto: '¿Sangra, convulsiona, le cuesta respirar o no responde?', fuentes: ['avma', 'msdEmergencia'], opciones: [{ t: 'Sangra', va: 'sangra' }, { t: 'Algo de lo otro', va: 'caja' }, { t: 'Nada de eso', va: 'comio' }] },
      sangra: { texto: 'Presiona con un paño limpio, sin mirar.', segundos: 180, no: 'Si hay algo clavado, no lo saques.', dibujo: 'presionar', fuentes: ['avma'], va: 'caja' },
      caja: { texto: 'Ponl{o} en una caja con aire, sobre algo blando y sin ruido.', no: 'No le metas nada en la boca ni l{o} hagas vomitar.', dibujo: 'transportadora', fuentes: ['avma', 'tvpVomito'], va: 'ahora' },
      ahora: { salida: 'ahora', texto: 'Ve ya, a un veterinario que atienda a su especie.', ayuda: 'Llama antes: no todos atienden aves, roedores o reptiles.', fuentes: ['msdEmergencia', 'avma'] },
      comio: { texto: '¿Comió algo raro, o tiene un golpe o una herida?', fuentes: ['avma', 'pdsaGolpe'], opciones: [{ t: 'Sí', va: 'guarda' }, { t: 'No, pero está mal', va: 'llama' }] },
      guarda: { texto: 'Aléjal{o} del peligro, y guarda el empaque o toma una foto.', no: 'No l{o} hagas vomitar ni le des medicinas de personas.', dibujo: 'empaque', fuentes: ['avma', 'illinoisAnalgesicos'], va: 'llama' },
      llama: { salida: 'llama', texto: 'Llama ahora y cuenta qué cambió y desde cuándo.', ayuda: 'Un video corto ayuda más que explicarlo.', fuentes: ['avma'] },
    },
  },
};
