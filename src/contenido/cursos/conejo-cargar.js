export default {
  id: 'conejo-cargar', especie: 'conejo', titulo: 'Cómo cargarlo sin lastimarlo', icono: 'hand-heart',
  tarjetas: [
    { texto: 'Para él, que lo levanten es que lo cacen.', mas: 'Agáchate a su altura, háblale y acarícialo antes. Muchas veces basta con que suba solo a tu regazo.', dibujo: 'agachado', fuentes: ['pdsaCargar', 'rspcaCargar'] },
    { texto: 'Una mano en el pecho y otra en las patas de atrás.', mas: 'Su columna es frágil y sus patas, fuertes: una patada en el aire se la puede romper.', dibujo: 'cargarConejo', fuentes: ['rspcaCargar'] },
    { texto: 'Pegado a tu pecho, firme y sin apretar.', mas: 'Si se siente seguro, no patalea. Los niños pequeños lo acarician en el suelo, no lo cargan.', dibujo: 'cargarConejo', fuentes: ['rwafCargar', 'rspcaCargar'] },
    { texto: 'Nunca de las orejas ni boca arriba.', mas: 'Tampoco de la piel del cuello. Boca arriba se queda quieto porque está aterrado, no porque le guste.', dibujo: 'orejasNo', fuentes: ['rspcaCargar', 'pdsaCargar'] },
  ],
  pregunta: { texto: 'Lo tienes cargado y empieza a patalear. ¿Qué haces?', opciones: [['Lo sujeto más fuerte de las patas', 0], ['Lo pego a mi cuerpo, me agacho y lo suelto cerca del suelo', 1]], bien: 'Así es. Cerca del suelo, si salta no se lastima.', mal: 'Pelear con sus patas es como se rompe la columna. Pégalo a tu cuerpo, agáchate y suéltalo cerca del suelo.' },
};
