export default {
  id: 'conejo-botiquin', especie: 'conejo', titulo: 'Su caja de primeros auxilios', icono: 'first-aid-kit',
  tarjetas: [
    { texto: 'Una caja junto a la transportadora.', mas: 'El día que haga falta no vas a querer buscar nada. Pon encima el número de tu veterinario y el de 24 horas.', dibujo: 'transportadora', fuentes: ['aercBotiquin'] },
    { texto: 'Para una herida: gasa, suero y guantes.', mas: 'Gasa estéril, suero fisiológico y guantes para ti. La venda es solo para el viaje.', dibujo: 'gasa', fuentes: ['aercBotiquin', 'vethelpBotiquin'] },
    { texto: 'Para una uña rota: polvo para uñas.', mas: 'Se vende en veterinarias. Presiona la punta con el polvo y una gasa.', dibujo: 'frascos', fuentes: ['aercBotiquin'] },
    { texto: 'Para cuando no come: jeringa y alimento de recuperación.', mas: 'Pide a tu veterinario que te enseñe a usarlos y cuánto darle, antes de necesitarlo.', dibujo: 'jeringa', fuentes: ['aercBotiquin'] },
    { texto: 'Dos toallas y un termómetro.', mas: 'Una toalla para envolverlo y otra para el fondo de la transportadora.', dibujo: 'toalla', fuentes: ['aercBotiquin'] },
    { texto: 'Lo que no va en la caja.', mas: 'Medicinas de personas, antipulgas de perro o gato, alcohol y agua oxigenada.', dibujo: 'prohibido', fuentes: ['illinoisFipronil', 'illinoisAnalgesicos'] },
  ],
  pregunta: { texto: 'No quiere comer desde la mañana y tienes el alimento de recuperación. ¿Qué haces?', opciones: [['Llamo al veterinario, y pregunto si se lo doy y cuánto', 1], ['Le doy la jeringa llena y espero', 0]], bien: 'Así es. La caja compra tiempo, no reemplaza la llamada.', mal: 'La caja compra tiempo, no reemplaza la llamada. Primero llama y pregunta cuánto darle.' },
};
