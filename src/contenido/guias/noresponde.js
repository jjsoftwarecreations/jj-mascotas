const RESPIRA = { texto: 'Llámal{o} y tócal{o}. ¿Se le mueve el pecho?', ayuda: 'Mira 10 segundos, no más.', segundos: 10, fuentes: ['recover', 'avma'], opciones: [{ t: 'Sí, respira', va: 'lado' }, { t: 'No, o no estoy seguro', va: 'boca' }] };
const LADO = { texto: 'Acuéstal{o} de lado, con el cuello estirado y la lengua afuera.', dibujo: 'lado', fuentes: ['avma', 'pdsaRcp'], va: 'ahora' };
const AHORA = { salida: 'ahora', texto: 'Ve ya. En el camino, mira que siga respirando.', ayuda: 'Llama para que te esperen en la puerta.', fuentes: ['avma', 'msdEmergencia'] };
const BOCA = { texto: 'Ábrele la boca, saca la lengua y quita lo que tape.', dibujo: 'boca', fuentes: ['avma', 'pdsaAtoro'] };
const chico = (va) => ({ texto: 'De lado. Rodea su pecho con una mano: el pulgar de un lado y los dedos del otro.', dibujo: 'rcpChico', fuentes: ['recover', 'avma'], va });
const CICLO = { texto: 'Aprieta 30 veces, a este ritmo. Luego cierra su boca y sopla 2 veces por la nariz.', ayuda: 'Hunde de un tercio a la mitad del pecho. Repite sin parar. Cada 2 minutos cambien de persona.', ritmo: 110, ciclo: [30, 2], dibujo: 'soplar', fuentes: ['recover', 'avma', 'pdsaRcp'], opciones: [{ t: 'Ya respira', va: 'lado' }, { t: 'No reacciona', va: 'sigue' }] };
const SIGUE = { salida: 'ahora', texto: 'Sigan camino al veterinario, sin dejar de apretar y soplar.', ayuda: 'Uno maneja y otro sigue. Llamen para que los esperen en la puerta.', ritmo: 110, ciclo: [30, 2], fuentes: ['recover', 'pdsaRcp'] };

const perro = {
  inicio: 'respira',
  pasos: {
    respira: RESPIRA, lado: LADO, ahora: AHORA,
    boca: { ...BOCA, va: 'tamano' },
    tamano: { texto: '¿Es un perro chico, que levantas con facilidad?', fuentes: ['recover', 'avma'], opciones: [{ t: 'Sí', va: 'chico', hasta: 10000 }, { t: 'No', va: 'grande' }] },
    chico: chico('ciclo'),
    grande: { texto: 'De lado. Pon las dos manos, una sobre otra, en lo más ancho de su pecho.', ayuda: 'Brazos rectos. Si es chato y ancho, como un bulldog, ponlo boca arriba y aprieta en el centro.', dibujo: 'rcpGrande', fuentes: ['avma', 'recover'], va: 'ciclo' },
    ciclo: CICLO, sigue: SIGUE,
  },
};

const gato = {
  inicio: 'respira',
  pasos: { respira: RESPIRA, lado: LADO, ahora: AHORA, boca: { ...BOCA, va: 'chico' }, chico: chico('ciclo'), ciclo: CICLO, sigue: SIGUE },
};

const conejo = {
  inicio: 'respira',
  pasos: {
    respira: { ...RESPIRA, fuentes: ['rwaf', 'avma'], opciones: [{ t: 'Sí, respira', va: 'caja' }, { t: 'No, o no estoy seguro', va: 'guia' }] },
    caja: { texto: 'Pásal{o} con cuidado a su transportadora, abrigad{o} y con aire.', dibujo: 'transportadora', fuentes: ['rwaf'], va: 'ahora' },
    ahora: { ...AHORA, fuentes: ['rwaf'] },
    guia: { salida: 'llama', texto: 'Llama en altavoz y pide que te guíen mientras sales.', ayuda: 'Todavía no hay una guía de reanimación probada para conejos. Por eso aquí no inventamos una.', fuentes: ['recover', 'rwaf'] },
  },
};

export default { id: 'noresponde', perro, gato, conejo };
