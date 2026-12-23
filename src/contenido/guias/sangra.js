const presiona = (texto, dibujo = 'presionar') => ({ texto, segundos: 180, no: 'Si hay algo clavado, no lo saques.', dibujo, fuentes: ['avma'], va: 'paro' });
const paro = { texto: '¿Dejó de sangrar?', fuentes: ['avma'], opciones: [{ t: 'Sí', va: 'grande' }, { t: 'No, sigue empapando', va: 'otra' }] };
const otra = { texto: 'Pon otro paño encima, sin quitar el primero. Sigue presionando.', dibujo: 'presionar', fuentes: ['avma'], va: 'ahora' };
const ahora = { salida: 'ahora', texto: 'Lleva a {n} al veterinario ya, sin soltar la herida.', ayuda: 'Que otra persona maneje. Abrígal{o} en el camino.', fuentes: ['avma', 'pdsaMordida'] };

const perro = {
  inicio: 'presiona',
  pasos: {
    presiona: presiona('Presiona fuerte con un paño limpio, sin mirar.'),
    paro, otra, ahora,
    grande: { texto: '¿La herida es grande o profunda, o {n} está débil?', fuentes: ['avma', 'pdsaMordida'], opciones: [{ t: 'Sí', va: 'cubre' }, { t: 'No', va: 'limpia' }] },
    cubre: { texto: 'Cúbrela con una gasa limpia y seca, y no la laves.', dibujo: 'presionar', fuentes: ['pdsaMordida'], va: 'ahora' },
    limpia: { texto: 'Lávala unos minutos con agua tibia y cúbrela con una gasa limpia.', no: 'Sin alcohol y sin agua oxigenada.', dibujo: 'lavar', fuentes: ['pdsaMordida', 'akcHeridas'], va: 'hoy' },
    hoy: { salida: 'hoy', texto: 'Que hoy vea la herida el veterinario.', ayuda: 'Tómale una foto ahora: sirve para comparar mañana.', fuentes: ['akcHeridas'] },
  },
};

const gato = { inicio: 'presiona', pasos: { ...perro.pasos, presiona: presiona('Envuélvel{o} en una toalla y presiona la herida con un paño limpio.', 'toalla') } };

const conejo = {
  inicio: 'presiona',
  pasos: {
    presiona: presiona('Presiona firme con una gasa limpia, sin mirar.'),
    paro: { texto: '¿Dejó de sangrar?', fuentes: ['rwaf', 'avma'], opciones: [{ t: 'Sí', va: 'una' }, { t: 'No, sigue empapando', va: 'otra' }] },
    otra, ahora: { ...ahora, fuentes: ['rwaf', 'avma'] },
    una: { texto: '¿Es solo una uña rota?', fuentes: ['aercBotiquin'], opciones: [{ t: 'Sí', va: 'hoy' }, { t: 'No', va: 'caja' }] },
    hoy: { salida: 'hoy', texto: 'Llama hoy para que le revisen la uña.', ayuda: 'Si vuelve a sangrar, presiona de nuevo. Un polvo para uñas ayuda a cerrarla.', fuentes: ['aercBotiquin', 'rwaf'] },
    caja: { texto: 'Ponl{o} en su transportadora, sobre una toalla limpia.', dibujo: 'transportadora', fuentes: ['rwaf'], va: 'ya' },
    ya: { salida: 'ahora', texto: 'Una herida abierta en un conejo se revisa ya.', ayuda: 'El dolor le puede parar el intestino, y eso es otra emergencia.', fuentes: ['rwaf'] },
  },
};

export default { id: 'sangra', perro, gato, conejo };
