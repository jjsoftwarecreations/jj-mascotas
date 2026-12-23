const GRAVE = { texto: '¿Convulsiona, se tambalea, le cuesta respirar o no responde?', fuentes: ['avma', 'pdsaRespirar'], opciones: [{ t: 'Sí', va: 'ahora' }, { t: 'No', va: 'llama' }] };
const AHORA = { salida: 'ahora', texto: 'Sal ya con {n} y con el empaque.', ayuda: 'Si vomitó, lleva una muestra en una bolsa.', fuentes: ['avma'] };
const llama = (texto, no, fuente) => ({ salida: 'llama', texto, ayuda: 'Di qué fue, cuánto y hace cuánto rato.', no, fuentes: ['avma', fuente] });
const quita = (no, fuente) => ({ texto: 'Quítale lo que quede y guarda el empaque, o una foto de la planta.', no, dibujo: 'empaque', fuentes: ['avma', fuente] });

const perro = {
  inicio: 'quita',
  pasos: {
    quita: { ...quita('No {lo} hagas vomitar por tu cuenta.', 'aspcaVomito'), va: 'que' },
    que: { texto: '¿Qué comió?', fuentes: ['merckChocolate', 'avma'], opciones: [{ t: 'Chocolate', va: 'chocolate' }, { t: 'Otra cosa, o no sé', va: 'grave' }] },
    chocolate: { salida: 'llama', pantalla: 'chocolate', texto: 'Calcula cuánto chocolate comió según su peso.', fuentes: ['merckChocolate'] },
    grave: GRAVE,
    ahora: AHORA,
    llama: llama('Vomitar, solo si tu veterinario lo indica.', 'No {lo} hagas vomitar por tu cuenta.', 'aspcaVomito'),
  },
};

const gato = {
  inicio: 'quita',
  pasos: {
    quita: { ...quita('No {lo} hagas vomitar en casa. El agua oxigenada puede matarl{o}.', 'aspcaVomito'), va: 'peligro' },
    peligro: { texto: '¿Fue lirio, anticongelante, antipulgas de perro o una medicina de personas?', fuentes: ['rspcaVenenos', 'icatVenenos'], opciones: [{ t: 'Sí', va: 'ya' }, { t: 'No, o no sé', va: 'pelo' }] },
    ya: { salida: 'ahora', texto: 'Sal ya con {n} y con el empaque, aunque todavía se vea bien.', ayuda: 'Una sola tableta de paracetamol puede matar a un gato, y del lirio basta el polen en el pelo.', fuentes: ['icatVenenos', 'cruzAzulVenenos', 'rspcaVenenos'] },
    pelo: { texto: '¿Tiene algo en el pelo o en las patas?', fuentes: ['rspcaVenenos', 'icatVenenos'], opciones: [{ t: 'Sí', va: 'lava' }, { t: 'No', va: 'grave' }] },
    lava: { texto: 'Lávale el pelo con agua y champú suave, enjuaga bien y sécal{o}.', ayuda: 'Así no se lo traga al lamerse.', dibujo: 'lavar', fuentes: ['rspcaVenenos', 'icatVenenos'], va: 'grave' },
    grave: GRAVE,
    ahora: AHORA,
    llama: llama('No {lo} hagas vomitar en casa.', 'El agua oxigenada puede matarl{o}.', 'aspcaVomito'),
  },
};

const conejo = {
  inicio: 'quita',
  pasos: {
    quita: { ...quita('Un conejo no puede vomitar. No lo intentes, ni con agua con sal.', 'tvpVomito'), va: 'fipronil' },
    fipronil: { texto: '¿Qué fue?', fuentes: ['illinoisFipronil', 'avma'], opciones: [{ t: 'Antipulgas de perro o gato', va: 'ya' }, { t: 'Veneno para ratas o insectos', va: 'veneno' }, { t: 'Comida, planta, o no sé', va: 'grave' }] },
    veneno: { salida: 'ahora', texto: 'Sal ya con {n} y con el empaque, aunque todavía se vea bien.', ayuda: 'El nombre del veneno le dice al veterinario qué darle.', fuentes: ['avma'] },
    ya: { salida: 'ahora', texto: 'Sal ya con {n} y con el empaque, aunque todavía se vea bien.', ayuda: 'El fipronil de los antipulgas de perro y gato es tóxico para los conejos.', fuentes: ['illinoisFipronil', 'avma'] },
    grave: GRAVE,
    ahora: { ...AHORA, ayuda: 'Llama desde el camino y di qué fue, cuánto y hace cuánto rato.' },
    llama: llama('Un conejo no puede vomitar.', 'No lo intentes, ni con agua con sal.', 'tvpVomito'),
  },
};

export default { id: 'toxico', perro, gato, conejo };
