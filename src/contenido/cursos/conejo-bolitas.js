export default {
  id: 'conejo-bolitas', especie: 'conejo', titulo: 'Comer y hacer bolitas: la señal que no falla', icono: 'rabbit',
  tarjetas: [
    { texto: 'Su intestino no puede parar.', mas: 'Un conejo come y hace bolitas casi todo el día. Si para, se enferma muy rápido.', dibujo: 'conejoBien', fuentes: ['rabbitNoCome', 'petmdNoCome'] },
    { texto: 'La revisión de cada mañana.', mas: '¿Comió su heno? ¿Hay bolitas nuevas? Son diez segundos y es la mejor alarma que tienes.', dibujo: 'bolitas', fuentes: ['rabbitNoCome'] },
    { texto: 'A las 8 horas, llama.', mas: 'Ocho horas sin comer o sin bolitas ya es motivo para llamar al veterinario.', dibujo: 'reloj8', fuentes: ['petmdNoCome'] },
    { texto: 'A las 12, es una emergencia.', mas: 'No esperes a que amanezca ni a que coma solo.', dibujo: 'reloj12', fuentes: ['rabbitNoCome'] },
    { texto: 'También mira cómo se sienta.', mas: 'Encogido, quieto, con la barriga dura o rechinando los dientes: le duele. Ve ya, sin contar las horas.', dibujo: 'encogido', fuentes: ['petmdNoCome'] },
  ],
  pregunta: { texto: '{n} no ha comido ni ha hecho bolitas desde anoche. Van 12 horas. ¿Qué haces?', opciones: [['Espero a mañana, a veces pasa', 0], ['Voy al veterinario ya', 1]], bien: 'Así es. Doce horas sin comer o sin bolitas ya es una emergencia en un conejo.', mal: 'Doce horas sin comer o sin bolitas ya es una emergencia en un conejo. Hay que ir ya.' },
};
