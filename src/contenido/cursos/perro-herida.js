export default {
  id: 'perro-herida', especie: 'perro', titulo: 'Curar una herida en casa', icono: 'bandaids',
  tarjetas: [
    { texto: 'Primero, mira si es para casa.', mas: 'Una herida pequeña y poco profunda, que ya no sangra, se puede lavar en casa. Si es una mordida, va al veterinario el mismo día aunque se vea pequeña.', dibujo: 'mirar', fuentes: ['pdsaMordida', 'akcHeridas'] },
    { texto: 'Si sangra, presiona tres minutos.', mas: 'Con una gasa limpia y sin levantarla. Mirar a cada rato rompe el tapón que se está formando.', dibujo: 'presionar', fuentes: ['avma'] },
    { texto: 'Lava con agua y sal.', mas: 'Una cucharadita de sal en medio litro de agua hervida. Espera a que se enfríe y moja la herida unos minutos, sin frotar.', dibujo: 'lavar', fuentes: ['pdsaMordida'] },
    { texto: 'Ni alcohol ni agua oxigenada.', mas: 'Matan bacterias, pero también dañan la piel sana que tiene que cerrar la herida.', dibujo: 'prohibido', fuentes: ['akcHeridas'] },
    { texto: 'Que no se la lama.', mas: 'Su boca está llena de bacterias. Usa el collar aunque ponga cara de víctima.', dibujo: 'collar', fuentes: ['pdsaMordida', 'akcHeridas'] },
    { texto: 'Mírala todos los días, con foto.', mas: 'Más roja, más caliente, más hinchada, con mal olor o con pus: una sola de esas señales y llamas al veterinario.', dibujo: 'foto', fuentes: ['akcHeridas'] },
  ],
  pregunta: { texto: 'Ayer le lavaste un corte. Hoy está más hinchado y huele mal. ¿Qué haces?', opciones: [['Le pongo agua oxigenada y espero a mañana', 0], ['Llamo al veterinario y le mando las dos fotos', 1]], bien: 'Así es. Hinchazón y mal olor son señales de infección. Las dos fotos le muestran cuánto cambió.', mal: 'Hinchazón y mal olor son señales de infección, y el agua oxigenada daña la piel sana. Toca llamar.' },
};
