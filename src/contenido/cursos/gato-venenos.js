export default {
  id: 'gato-venenos', especie: 'gato', titulo: 'Venenos que hay en tu casa', icono: 'skull',
  tarjetas: [
    { texto: 'Se envenena sin comer nada.', mas: 'Pisa algo o se ensucia el pelo, y después se lame. También absorbe cosas por las patas.', dibujo: 'lamer', fuentes: ['icatVenenos'] },
    { texto: 'El botiquín.', mas: 'Una sola tableta de paracetamol puede matarlo. Tampoco ibuprofeno, naproxeno ni aspirina.', dibujo: 'pastillas', fuentes: ['icatVenenos', 'cornellVenenos'] },
    { texto: 'Las flores.', mas: 'Los lirios le destruyen los riñones. No hace falta que los muerda: basta el polen en su pelo. Mejor que no entren a la casa.', dibujo: 'lirio', fuentes: ['cruzAzulVenenos', 'cornellVenenos'] },
    { texto: 'Lo del perro.', mas: 'La permetrina de los antipulgas para perro es veneno para él. Si tratas al perro, sepáralos 24 horas.', dibujo: 'pipeta', fuentes: ['rspcaVenenos', 'cornellVenenos'] },
    { texto: 'El garaje y la limpieza.', mas: 'Anticongelante, veneno para ratas o babosas, cloro y otros limpiadores. Cerrados y altos.', dibujo: 'frascos', fuentes: ['rspcaVenenos', 'icatVenenos'] },
    { texto: 'Si pasó: empaque, llamada y nada de vomitar.', mas: 'Quítale lo que quede. Si tiene algo en el pelo, lávalo con champú suave. El agua oxigenada puede matarlo.', dibujo: 'empaque', fuentes: ['rspcaVenenos', 'aspcaVomito'] },
  ],
  pregunta: { texto: 'Llegó un ramo con lirios y tu gato tiene polvo amarillo en el lomo. Se ve bien. ¿Qué haces?', opciones: [['Lo limpio y salgo al veterinario ya', 1], ['Lo miro hasta mañana, porque está bien', 0]], bien: 'Así es. Con los lirios no se espera a que se vea mal: para entonces los riñones ya están dañados.', mal: 'Con los lirios basta el polen que se lame. Cuando se ve mal, los riñones ya están dañados. Hay que ir ya.' },
};
