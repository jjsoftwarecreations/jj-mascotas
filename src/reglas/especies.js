/** Las especies y cómo se habla de cada una. */
export const ESPECIES = {
  perro: { nombre: 'Perro', ella: 'Perra', icono: 'dog' },
  gato: { nombre: 'Gato', ella: 'Gata', icono: 'cat' },
  conejo: { nombre: 'Conejo', ella: 'Coneja', icono: 'rabbit' },
  ave: { nombre: 'Ave', ella: 'Ave', icono: 'bird' },
  roedor: { nombre: 'Hámster o cuy', ella: 'Hámster o cuy', icono: 'paw-print' },
  tortuga: { nombre: 'Tortuga', ella: 'Tortuga', icono: 'paw-print' },
  pez: { nombre: 'Pez', ella: 'Pez', icono: 'fish' },
  caballo: { nombre: 'Caballo', ella: 'Yegua', icono: 'horse' },
  otra: { nombre: 'Otra', ella: 'Otra', icono: 'paw-print' },
};
export const listaEspecies = Object.entries(ESPECIES).map(([id, e]) => [id, e.nombre, e.icono]);

export const especieDe = (m) => (m.especie === 'otra' && m.otraEspecie ? m.otraEspecie : m.sexo === 'hembra' ? ESPECIES[m.especie].ella : ESPECIES[m.especie].nombre);

/** Completa un texto con el nombre y el género: «Cárgal{o}» es «Cárgala» para una perra. */
export function decir(texto, m) {
  const a = m?.sexo === 'hembra';
  return String(texto ?? '').replace(/\{(n|o|lo|Lo)\}/g, (_, k) => ({ n: m?.nombre ?? 'tu mascota', o: a ? 'a' : 'o', lo: a ? 'la' : 'lo', Lo: a ? 'La' : 'Lo' })[k]);
}
