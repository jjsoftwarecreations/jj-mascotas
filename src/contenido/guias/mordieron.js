const LAVA = { texto: 'Lava la herida unos minutos con agua con sal o agua tibia de la llave.', ayuda: 'Una cucharadita de sal en medio litro de agua hervida y ya fría.', dibujo: 'lavar', fuentes: ['pdsaMordida'] };
const HOY = { salida: 'hoy', texto: 'Que hoy vea a {n} el veterinario, aunque la mordida parezca pequeña.', ayuda: 'Por fuera se ve poco. Debajo de la piel puede haber más daño, y se infecta fácil.', fuentes: ['pdsaMordida'] };
const CULEBRA = {
  quieto: { texto: 'Cárgal{o}: que no camine. Deja la mordida como está.', no: 'Sin hielo, sin amarrar, sin cortar y sin chupar.', fuentes: ['merckCulebra', 'vinCulebra'], va: 'ya' },
  ya: { salida: 'ahora', texto: 'Sal ya al veterinario y avisa que pudo ser una culebra.', ayuda: 'Una foto de la culebra ayuda, si la puedes tomar de lejos.', fuentes: ['merckCulebra', 'vinCulebra'] },
};

const perro = {
  inicio: 'grave',
  pasos: {
    grave: { texto: '¿Sangra mucho, falta piel, se ve músculo o hueso, o le cuesta respirar?', fuentes: ['pdsaMordida', 'pdsaRespirar'], opciones: [{ t: 'Sí', va: 'tapa' }, { t: 'No', va: 'presiona' }, { t: 'Pudo ser una culebra', va: 'quieto' }] },
    tapa: { texto: 'Cubre la herida con una gasa limpia y seca, y presiona firme.', no: 'No la laves ahora ni saques algo que esté clavado.', dibujo: 'presionar', fuentes: ['pdsaMordida', 'avma'], va: 'ahora' },
    ahora: { salida: 'ahora', texto: 'Lleva a {n} al veterinario ya, sin dejar de presionar.', ayuda: 'Abrígal{o} con una manta: puede enfriarse.', fuentes: ['pdsaMordida'] },
    presiona: { texto: 'Presiona con una gasa limpia. No la levantes.', segundos: 180, no: 'Sin alcohol y sin agua oxigenada: dañan la piel sana.', dibujo: 'presionar', fuentes: ['avma', 'akcHeridas'], va: 'paro' },
    paro: { texto: '¿Dejó de sangrar?', fuentes: ['avma'], opciones: [{ t: 'Sí', va: 'lava' }, { t: 'No', va: 'otra' }] },
    otra: { texto: 'Pon otra gasa encima, sin quitar la primera, y sigue presionando.', dibujo: 'presionar', fuentes: ['avma'], va: 'ahora' },
    lava: { ...LAVA, va: 'abriga' },
    abriga: { texto: 'Abrígal{o} y no dejes que se lama la herida.', dibujo: 'abrigar', fuentes: ['pdsaMordida', 'akcHeridas'], va: 'hoy' },
    hoy: HOY,
    ...CULEBRA,
  },
};

const gato = {
  inicio: 'grave',
  pasos: {
    ...perro.pasos,
    presiona: { texto: 'Envuelve a {n} en una toalla y presiona la herida con una gasa.', segundos: 180, no: 'Sin alcohol y sin agua oxigenada: dañan la piel sana.', dibujo: 'toalla', fuentes: ['avma', 'akcHeridas'], va: 'paro' },
    abriga: { texto: 'Ponl{o} en su transportadora, con una manta, y que no se lama.', dibujo: 'transportadora', fuentes: ['avma', 'pdsaMordida'], va: 'hoy' },
  },
};

const conejo = {
  inicio: 'presiona',
  pasos: {
    presiona: { texto: 'Presiona la herida con una gasa limpia. No la levantes.', segundos: 180, no: 'Sin alcohol y sin agua oxigenada: dañan la piel sana.', dibujo: 'presionar', fuentes: ['rwaf', 'avma', 'akcHeridas'], va: 'paro' },
    paro: { texto: '¿Dejó de sangrar?', fuentes: ['rwaf', 'avma'], opciones: [{ t: 'Sí', va: 'caja' }, { t: 'No', va: 'otra' }, { t: 'Pudo ser una culebra', va: 'quieto' }] },
    otra: { texto: 'Pon otra gasa encima, sin quitar la primera, y sigue presionando.', dibujo: 'presionar', fuentes: ['avma'], va: 'caja' },
    caja: { texto: 'Ponl{o} en su transportadora, sobre una toalla y sin ruido.', dibujo: 'transportadora', fuentes: ['rwaf'], va: 'ahora' },
    ahora: { salida: 'ahora', texto: 'Un conejo mordido va al veterinario ya, aunque se vea bien.', ayuda: 'El dolor le puede parar el intestino, y eso es otra emergencia. Debajo de la piel puede haber más daño.', fuentes: ['rwaf', 'pdsaMordida'] },
    ...CULEBRA,
  },
};

export default { id: 'mordieron', perro, gato, conejo };
