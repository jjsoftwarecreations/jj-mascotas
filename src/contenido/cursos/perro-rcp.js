export default {
  id: 'perro-rcp', especie: 'perro', titulo: 'RCP: cuándo y cómo', icono: 'heartbeat',
  tarjetas: [
    { texto: 'Solo si no responde y no respira.', mas: 'Llámalo, tócalo y mira su pecho 10 segundos. Si respira, no se hace RCP: se lo acuesta de lado y se sale al veterinario.', dibujo: 'lado', fuentes: ['recover', 'avma'] },
    { texto: 'De lado y con la vía libre.', mas: 'Ábrele la boca, saca la lengua y quita lo que la tape.', dibujo: 'boca', fuentes: ['avma'] },
    { texto: 'Perro chico: una mano alrededor.', mas: 'Rodea su pecho, con el pulgar de un lado y los dedos del otro, y aprieta.', dibujo: 'rcpChico', fuentes: ['recover', 'avma'] },
    { texto: 'Perro grande: dos manos.', mas: 'Una sobre otra, con los brazos rectos, en la parte más ancha de su pecho.', dibujo: 'rcpGrande', fuentes: ['recover', 'avma'] },
    { texto: 'Rápido y hondo: de 100 a 120 por minuto.', mas: 'Hunde de un tercio a la mitad del ancho de su pecho. Sigue el ritmo.', ritmo: 110, dibujo: 'rcpGrande', fuentes: ['recover', 'avma'] },
    { texto: '30 y 2.', mas: 'Treinta compresiones, dos soplos por la nariz con su boca cerrada, y otra vez. Cada 2 minutos cambien de persona.', dibujo: 'soplar', fuentes: ['recover', 'pdsaRcp'] },
  ],
  pregunta: { texto: 'Se cayó, no responde cuando lo llamas, pero su pecho sube y baja. ¿Haces RCP?', opciones: [['Sí, por si acaso', 0], ['No: lo acuesto de lado y salimos ya', 1]], bien: 'Así es. Si respira, su corazón late. De lado, con el cuello estirado, y al veterinario.', mal: 'Si respira, su corazón late y apretarle el pecho lo puede lastimar. De lado, y al veterinario ya.' },
};
