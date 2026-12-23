/**
 * Chocolate en perros, según el Manual Veterinario Merck. Lo que intoxica son la teobromina y la cafeína:
 * 15,5 mg por gramo de cacao, y 28,5 en el cacao en polvo. Desde 20 mg por kilo hay síntomas.
 */
export const LIMITE = 20;
export const TIPOS = [
  { id: 'leche', titulo: 'Con leche', detalle: 'Hasta 30 % de cacao', dice: 'chocolate con leche', ug: 4650 },
  { id: 'n50', titulo: 'Negro, 50 % de cacao', dice: 'chocolate negro (50 %)', ug: 7750 },
  { id: 'n70', titulo: 'Negro, 70 % de cacao', dice: 'chocolate negro (70 %)', ug: 10850 },
  { id: 'n85', titulo: 'Negro, 85 % o más', dice: 'chocolate negro (85 %)', ug: 13175 },
  { id: 'puro', titulo: 'De repostería, sin azúcar', detalle: '100 % de cacao', dice: 'chocolate puro de repostería', ug: 15500 },
  { id: 'polvo', titulo: 'Cacao en polvo', detalle: 'Es el más fuerte', dice: 'cacao en polvo', ug: 28500 },
  { id: 'nose', titulo: 'No sé cuál era', detalle: 'Se calcula como si fuera negro de 85 %', dice: 'chocolate, no sé cuál', ug: 13175 },
];
export const CANTIDADES = [[10, 'Un par de cuadritos'], [25, 'Una barra chica'], [50, 'Media tableta'], [100, 'Una tableta'], [200, 'Dos tabletas']];

/** Miligramos por kilo, y qué hacer. Nunca dice que no pasa nada. */
export function chocolate(tipo, gramosChocolate, gramosPerro) {
  const ug = TIPOS.find((t) => t.id === tipo).ug * gramosChocolate;
  return { mgKg: ug / gramosPerro, salida: ug >= LIMITE * gramosPerro ? 'ahora' : 'llama', bastan: Math.ceil((LIMITE * gramosPerro) / TIPOS.find((t) => t.id === tipo).ug) };
}
