export default {
  id: 'gato-pastilla', especie: 'gato', titulo: 'Cómo darle una pastilla', icono: 'pill',
  tarjetas: [
    { texto: 'Pregunta si puede ir con comida.', mas: 'Algunas no se pueden partir, moler ni mezclar. Tu veterinario te lo dice en un mensaje.', dibujo: 'plato', fuentes: ['catsPastilla', 'icatPastilla'] },
    { texto: 'Con comida: poca, y mira que se la trague.', mas: 'Escóndela en un bocado que le encante. Después revisa el plato y el piso: son expertos en escupirla.', dibujo: 'plato', fuentes: ['icatPastilla', 'catsPastilla'] },
    { texto: 'A mano: todo listo antes.', mas: 'La pastilla fuera del empaque y una jeringa con un poco de agua. Si araña, envuélvelo en una toalla. Entre dos es más fácil.', dibujo: 'toalla', fuentes: ['pdsaPastilla', 'icatPastilla'] },
    { texto: 'Nariz al techo.', mas: 'Una mano sobre su cabeza, y levántala despacio. Con la otra, baja la mandíbula.', dibujo: 'nariz', fuentes: ['pdsaPastilla'] },
    { texto: 'Atrás en la lengua, sin soltarla desde arriba.', mas: 'Déjala lo más atrás que puedas. Si la dejas caer, se atora. Rápido y con suavidad.', dibujo: 'nariz', fuentes: ['pdsaPastilla'] },
    { texto: 'Cierra, agua y premio.', mas: 'Ciérrale la boca con suavidad y dale un poco de agua con la jeringa, para que no se le pegue en la garganta. Y luego, algo rico.', dibujo: 'jeringa', fuentes: ['pdsaPastilla', 'catsPastilla'] },
  ],
  pregunta: { texto: 'Escupió la pastilla y no sabes si se tragó una parte. ¿Qué haces?', opciones: [['Le doy otra entera', 0], ['Llamo al veterinario y pregunto si la repito', 1]], bien: 'Así es. Una dosis doble puede ser peor que una perdida. Lo decide quien la recetó.', mal: 'Si se tragó una parte, otra entera puede ser una dosis de más. Pregunta antes de repetirla.' },
};
