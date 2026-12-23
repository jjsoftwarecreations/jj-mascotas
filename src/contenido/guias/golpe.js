const GRAVE = { texto: '¿No se para, le cuesta respirar, sangra o no responde?', fuentes: ['msdEmergencia', 'pdsaGolpe'] };
const AHORA = { salida: 'ahora', texto: 'Ve ya, manejando despacio.', ayuda: 'Llama antes de salir y di cómo fue el golpe.', fuentes: ['pdsaGolpe', 'msdEmergencia'] };
const HOY = { salida: 'hoy', texto: 'Que hoy vea a {n} el veterinario, aunque camine bien.', ayuda: 'Un daño por dentro puede tardar de 12 a 72 horas en notarse.', no: 'No le des medicinas de personas para el dolor.', fuentes: ['pdsaGolpe', 'cruzRojaGolpe', 'illinoisAnalgesicos'] };

const perro = {
  inicio: 'grave',
  pasos: {
    grave: { ...GRAVE, opciones: [{ t: 'Sí', va: 'acerca' }, { t: 'No', va: 'quieto' }] },
    acerca: { texto: 'Acércate despacio y háblale. Con dolor, cualquiera muerde.', no: 'Si vomita o le cuesta respirar, no le pongas bozal.', fuentes: ['avma', 'pdsaMover'], va: 'tamano' },
    tamano: { texto: '¿Puedes levantarl{o} con facilidad?', fuentes: ['avma', 'pdsaMover'], opciones: [{ t: 'Sí', va: 'caja', hasta: 10000 }, { t: 'No, pesa mucho', va: 'tabla' }] },
    caja: { texto: 'Pásal{o} a una caja sin doblarle el cuello ni la espalda.', dibujo: 'transportadora', fuentes: ['avma', 'msdEmergencia'], va: 'ahora' },
    tabla: { texto: 'Entre dos, deslízal{o} sobre una tabla o una manta tensa.', ayuda: 'Muévele lo menos posible la cabeza, el cuello y la espalda.', dibujo: 'tabla', fuentes: ['avma', 'msdEmergencia', 'pdsaMover'], va: 'ahora' },
    ahora: AHORA,
    quieto: { texto: 'Que no corra ni salte. Llévatel{o} a un lugar tranquilo y abrígal{o}.', dibujo: 'abrigar', fuentes: ['msdEmergencia', 'pdsaGolpe'], va: 'hoy' },
    hoy: HOY,
  },
};

const gato = {
  inicio: 'grave',
  pasos: {
    grave: { ...GRAVE, opciones: [{ t: 'Sí', va: 'acerca' }, { t: 'No', va: 'quieto' }] },
    acerca: { texto: 'Tápal{o} con una toalla y acércate despacio. Con dolor, puede arañar y morder.', fuentes: ['avma', 'pdsaMover'], va: 'caja' },
    caja: { texto: 'Pásal{o} a su transportadora sin doblarle el cuello ni la espalda.', dibujo: 'transportadora', fuentes: ['avma', 'msdEmergencia'], va: 'ahora' },
    ahora: AHORA,
    quieto: { texto: 'Déjal{o} en un cuarto cerrado, sin que salte, mientras llamas.', dibujo: 'transportadora', fuentes: ['msdEmergencia', 'pdsaGolpe'], va: 'hoy' },
    hoy: HOY,
  },
};

const conejo = {
  inicio: 'grave',
  pasos: {
    grave: { texto: '¿Arrastra las patas de atrás, cojea, sangra o no se mueve?', fuentes: ['rwaf'], opciones: [{ t: 'Sí', va: 'caja' }, { t: 'No', va: 'come' }] },
    caja: { texto: 'Deslízal{o} a su transportadora sosteniéndole el pecho y las patas de atrás.', ayuda: 'Su columna es frágil: una patada sin apoyo la puede romper.', dibujo: 'cargarConejo', fuentes: ['rspcaCargar', 'rwaf'], va: 'ahora' },
    ahora: { salida: 'ahora', texto: 'Ve ya. Un hueso roto en un conejo es una emergencia.', ayuda: 'El dolor le para el intestino.', no: 'No le des medicinas de personas para el dolor.', fuentes: ['rwaf', 'illinoisAnalgesicos'] },
    come: { texto: 'Ponl{o} en un lugar tranquilo, con heno y agua, y mira si come.', dibujo: 'heno', fuentes: ['rwaf'], va: 'hoy' },
    hoy: { salida: 'hoy', texto: 'Que hoy vea a {n} el veterinario, aunque camine bien.', ayuda: 'Si deja de comer o de hacer bolitas, no esperes: es otra emergencia.', fuentes: ['pdsaGolpe', 'rwaf', 'rabbitNoCome'] },
  },
};

export default { id: 'golpe', perro, gato, conejo };
