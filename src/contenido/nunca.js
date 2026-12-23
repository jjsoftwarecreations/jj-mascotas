/** Lo que hay en casa y no se les puede dar, por especie. No es la lista completa: ante la duda, no y llamar. */
const n = (que, porque, fuentes) => ({ que, porque, fuentes });

export const NUNCA = {
  perro: [
    n('Paracetamol, ibuprofeno o naproxeno', 'Son para personas. Le dañan el estómago, el riñón o el hígado.', ['illinoisAnalgesicos']),
    n('Chocolate y café', 'Le aceleran el corazón. Cuánto es peligroso depende de su peso.', ['merckChocolate', 'aspcaComidas']),
    n('Uvas y pasas', 'Le pueden dañar los riñones.', ['aspcaComidas']),
    n('Chicle y dulces sin azúcar', 'El xilitol le baja el azúcar de golpe.', ['aspcaComidas']),
    n('Cebolla, ajo y cebollín', 'Le dañan la sangre, crudos o cocinados.', ['aspcaComidas']),
    n('Alcohol y masa cruda', 'La masa fermenta y se infla dentro de su estómago.', ['aspcaComidas']),
    n('Agua oxigenada para que vomite', 'Solo si tu veterinario te lo indica en ese momento.', ['aspcaVomito']),
    n('Alcohol o agua oxigenada en una herida', 'Dañan la piel sana y la herida tarda más.', ['akcHeridas']),
  ],
  gato: [
    n('Paracetamol', 'Una sola tableta puede matarlo.', ['icatVenenos', 'illinoisAnalgesicos']),
    n('Ibuprofeno, naproxeno o aspirina', 'Son para personas. Ni media tableta.', ['cornellVenenos', 'illinoisAnalgesicos']),
    n('Lirios', 'Le destruyen los riñones. Basta el polen que se lame del pelo.', ['cruzAzulVenenos', 'cornellVenenos']),
    n('Antipulgas para perro', 'La permetrina es veneno para él. Si tratas al perro, sepáralos 24 horas.', ['rspcaVenenos', 'cornellVenenos']),
    n('Anticongelante', 'Muy poco basta para dañarle los riñones y matarlo.', ['rspcaVenenos', 'icatVenenos']),
    n('Agua oxigenada para que vomite', 'Le quema el estómago y puede matarlo.', ['aspcaVomito']),
    n('Cebolla, ajo y chocolate', 'Le dañan la sangre y el corazón, y es más sensible que un perro.', ['aspcaComidas']),
    n('Alcohol o agua oxigenada en una herida', 'Dañan la piel sana.', ['akcHeridas']),
  ],
  conejo: [
    n('Antipulgas con fipronil', 'El de perro y gato lo intoxica y puede matarlo.', ['illinoisFipronil']),
    n('Hacerlo vomitar', 'No puede. Forzarlo lo lastima.', ['tvpVomito']),
    n('Medicinas de personas', 'Ni para el dolor ni para la barriga.', ['illinoisAnalgesicos', 'rwaf']),
    n('Aguacate, cebolla, ajo y cebollín', 'Son tóxicos para él.', ['illinoisFipronil']),
    n('Chocolate, galletas y pan', 'Le desordenan el intestino, que es su punto débil.', ['illinoisFipronil']),
    n('Cargarlo de las orejas o boca arriba', 'Se asusta, patalea y se puede romper la columna.', ['rspcaCargar', 'pdsaCargar']),
    n('Mojarle el pelo si tiene gusanos', 'Lo empeora. Va al veterinario así, seco.', ['rwaf']),
  ],
  otra: [
    n('Medicinas de personas', 'La dosis segura cambia de una especie a otra, y muchas no la tienen.', ['illinoisAnalgesicos']),
    n('Hacerla vomitar', 'Los roedores y las aves no pueden.', ['tvpVomito']),
    n('Antipulgas de perro o gato', 'Pregunta primero qué sirve para su especie.', ['illinoisFipronil']),
  ],
};
export const nuncaDe = (especie) => NUNCA[especie] ?? NUNCA.otra;

/** Cuidados de casa con su fuente. Ninguno es una medicina. */
export const CUIDADOS = {
  perro: [
    { id: 'herida', titulo: 'Lavar una herida pequeña', icono: 'drop', pasos: ['Hierve medio litro de agua con una cucharadita de sal y espera a que esté fría.', 'Moja la herida unos minutos, sin frotar.', 'Sécala con toques de gasa.', 'Que no se la lama: usa el collar.'], no: 'Sin alcohol y sin agua oxigenada.', fuentes: ['pdsaMordida', 'akcHeridas'] },
    { id: 'calor', titulo: 'Un día de mucho calor', icono: 'sun', pasos: ['Agua fresca y sombra todo el día.', 'Paseo temprano o al caer el sol.', 'Pon la palma en el piso: si no aguantas 7 segundos, tampoco sus patas.'], no: 'Nunca en el carro, ni con las ventanas abiertas.', fuentes: ['pdsaCalorPerro', 'cornellCalor'] },
    { id: 'picadura', titulo: 'Una picadura sin señales graves', icono: 'bug', pasos: ['Raspa el aguijón con el borde de una tarjeta.', 'Pon un paño frío unos minutos.', 'Míralo seguido el resto del día.'], no: 'Antialérgico, solo si tu veterinario te dice cuál y cuánto.', fuentes: ['countryPicadura', 'pdsaPicadura'] },
  ],
  gato: [
    { id: 'herida', titulo: 'Lavar una herida pequeña', icono: 'drop', pasos: ['Hierve medio litro de agua con una cucharadita de sal y espera a que esté fría.', 'Envuélvelo en una toalla, con la herida afuera.', 'Moja la herida unos minutos, sin frotar, y sécala con toques de gasa.', 'Que no se la lama: usa el collar.'], no: 'Sin alcohol y sin agua oxigenada.', fuentes: ['pdsaMordida', 'akcHeridas'] },
    { id: 'pelo', titulo: 'Se ensució con algo dañino', icono: 'hand-soap', pasos: ['No lo dejes lamerse.', 'Lávalo con agua y champú suave, y enjuaga bien.', 'Sécalo y llama al veterinario con el empaque en la mano.'], no: 'Solo agua y champú suave. Nada de solventes.', fuentes: ['rspcaVenenos', 'icatVenenos'] },
  ],
  conejo: [
    { id: 'heno', titulo: 'Que nunca le falte heno', icono: 'grains', pasos: ['Heno y agua limpia a toda hora.', 'Mira cada mañana si comió y si hay bolitas.', 'Si van 8 horas sin comer, llama.'], no: 'Nada para la barriga sin tu veterinario.', fuentes: ['rwaf', 'petmdNoCome'] },
    { id: 'calor', titulo: 'Un día de mucho calor', icono: 'sun', pasos: ['Lo ideal es que esté entre 18 y 20 °C. Si hace más, dale un rincón fresco.', 'Congela una botella con agua, envuélvela en tela y ponla en su espacio.', 'Agua fresca, lejos del sol.'], no: 'Sin plástico para hacer sombra: guarda el calor.', fuentes: ['pdsaCalorConejo'] },
    { id: 'herida', titulo: 'Tiene una herida', icono: 'drop', pasos: ['Presiona con una gasa limpia.', 'Ponlo en su transportadora, sobre una toalla.', 'En un conejo no hay heridas para esperar: se revisan ya.'], no: 'Sin alcohol y sin agua oxigenada.', fuentes: ['rwaf', 'akcHeridas'] },
  ],
  otra: [],
};
export const cuidadosDe = (especie) => CUIDADOS[especie] ?? CUIDADOS.otra;
