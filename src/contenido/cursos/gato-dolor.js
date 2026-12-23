export default {
  id: 'gato-dolor', especie: 'gato', titulo: 'Señales de que algo le duele', icono: 'cat',
  tarjetas: [
    { texto: 'Un gato esconde el dolor.', mas: 'Casi nunca se queja. Lo que cambia es lo que hace todos los días.', dibujo: 'esconde', fuentes: ['petmdDolor', 'vcaDolor'] },
    { texto: 'Ya no salta donde saltaba.', mas: 'Baja despacio en vez de saltar, evita las gradas o camina raro.', dibujo: 'salto', fuentes: ['vcaDolor', 'petmdDolor'] },
    { texto: 'Se peina de menos, o de más.', mas: 'El pelo se le enreda porque ya no alcanza, o se lame un solo punto hasta dejarlo pelado.', dibujo: 'lamer', fuentes: ['vcaDolor'] },
    { texto: 'Se aparta.', mas: 'Se esconde, ya no viene a saludar, o se molesta si lo tocas en un lugar.', dibujo: 'esconde', fuentes: ['vcaDolor', 'petmdDolor'] },
    { texto: 'Come menos, o hace fuera de la caja.', mas: 'Un día entero sin comer ya es para el veterinario, aunque lo demás se vea normal.', dibujo: 'plato', fuentes: ['vcaDolor', 'catsNoCome'] },
    { texto: 'Nada de medicinas de personas.', mas: 'Graba un video de lo que notaste y llévaselo al veterinario. Un analgésico tuyo puede matarlo.', dibujo: 'pastillas', fuentes: ['petmdDolor', 'illinoisAnalgesicos'] },
  ],
  pregunta: { texto: 'Hace una semana que ya no sube a su ventana, y duerme debajo de la cama. ¿Qué piensas?', opciones: [['Se está poniendo viejo, es normal', 0], ['Algo le puede doler: lo grabo y pido una cita', 1]], bien: 'Así es. Dejar de saltar y esconderse son dos señales de dolor.', mal: 'La edad no quita las ganas de subir: muchas veces es dolor. Dejar de saltar y esconderse son dos señales.' },
};
