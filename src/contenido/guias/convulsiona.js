const perro = {
  inicio: 'despeja',
  pasos: {
    despeja: { texto: 'Aparta lo que pueda golpearl{o}. No l{o} sujetes.', no: 'Manos lejos de su boca: puede morder sin darse cuenta.', dibujo: 'despejar', fuentes: ['avma'], va: 'mide' },
    mide: { texto: 'Mide cuánto dura. Si hay otra persona, que grabe un video.', cuenta: true, ayuda: 'El reloj ya está corriendo.', fuentes: ['avma'], opciones: [{ t: 'Ya pasó', va: 'calma' }, { t: 'No para, o vuelve a empezar', va: 'ahora' }] },
    ahora: { salida: 'ahora', texto: 'Llévatel{o} ya, con cuidado de su boca.', ayuda: 'Llama desde el camino y di cuánto lleva.', fuentes: ['avma'] },
    calma: { texto: 'Háblale bajito y déjal{o} descansar en un lugar tranquilo.', dibujo: 'calma', fuentes: ['avma'], va: 'llama' },
    llama: { salida: 'llama', texto: 'Llama aunque ya se haya parado.', ayuda: 'Di cuánto duró, si fue la primera vez y qué hacía antes. El video le sirve mucho.', fuentes: ['avma'] },
  },
};

const conejo = {
  inicio: 'acolcha',
  pasos: {
    acolcha: { texto: 'Pon toallas alrededor para que no se golpee. No l{o} sujetes.', no: 'No l{o} cargues mientras convulsiona.', dibujo: 'despejar', fuentes: ['rwaf'], va: 'mide' },
    mide: { texto: 'Mide cuánto dura. Si hay otra persona, que grabe un video.', cuenta: true, ayuda: 'El reloj ya está corriendo.', fuentes: ['avma', 'rwaf'], opciones: [{ t: 'Ya pasó', va: 'caja' }, { t: 'No para, o vuelve a empezar', va: 'ahora' }] },
    caja: { texto: 'Pásal{o} con cuidado a su transportadora, sobre algo blando.', dibujo: 'transportadora', fuentes: ['rwaf'], va: 'llama' },
    ahora: { salida: 'ahora', texto: 'Ve ya, con toallas alrededor dentro de la transportadora.', ayuda: 'Llama desde el camino y di cuánto lleva.', fuentes: ['rwaf'] },
    llama: { salida: 'llama', texto: 'Llama ahora: una convulsión en un conejo siempre se consulta.', ayuda: 'Di cuánto duró y qué pudo haber comido.', fuentes: ['rwaf'] },
  },
};

export default { id: 'convulsiona', perro, gato: perro, conejo };
