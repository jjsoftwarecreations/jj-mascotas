export default {
  id: 'perro-calor', especie: 'perro', titulo: 'Golpe de calor: evitarlo y actuar', icono: 'thermometer-hot',
  tarjetas: [
    { texto: 'Se enfría jadeando, y a veces no alcanza.', mas: 'Los de cara chata, los gordos, los de pelo grueso, los muy viejos y los cachorros se calientan antes.', dibujo: 'jadeo', fuentes: ['pdsaCalorPerro'] },
    { texto: 'La prueba de los 7 segundos.', mas: 'Pon la palma en la vereda o en la arena. Si no aguantas 7 segundos, a él le quema las patas.', dibujo: 'mano', fuentes: ['pdsaCalorPerro'] },
    { texto: 'Nunca en el carro.', mas: 'Ni cinco minutos, ni con la ventana abierta, ni a la sombra.', dibujo: 'carro', fuentes: ['pdsaCalorPerro', 'cornellCalor'] },
    { texto: 'Las señales.', mas: 'Jadeo fuerte, mucha baba, encías muy rojas, temblor, debilidad, vómito. Si se tambalea o se cae, ya es grave.', dibujo: 'senales', fuentes: ['pdsaCalorPerro', 'cornellCalor'] },
    { texto: 'Sombra, agua por todo el cuerpo y aire.', mas: 'Agua de la llave, despacio, sin mojarle la nariz ni la boca, y un ventilador. No lo tapes con toallas mojadas: guardan el calor.', dibujo: 'manguera', fuentes: ['pdsaCalor'] },
    { texto: 'Y llama, aunque se vea mejor.', mas: 'El daño por dentro no se ve. Los que llegan pronto casi siempre se salvan.', dibujo: 'llamar', fuentes: ['pdsaCalor', 'kennelCalor'] },
  ],
  pregunta: { texto: 'Volvieron de la playa. Jadea sin parar, babea y se tambalea. ¿Qué haces primero?', opciones: [['Lo llevo a la sombra y le echo agua por el cuerpo mientras llaman', 1], ['Lo envuelvo en una toalla mojada y lo dejo dormir', 0]], bien: 'Así es. Enfriar primero, y salir cuanto antes. Tambalearse ya es una señal grave.', mal: 'La toalla mojada guarda el calor, y tambalearse es una señal grave. Primero sombra y agua por el cuerpo, y llamar.' },
};
