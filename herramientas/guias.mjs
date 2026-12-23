/** Las guías de JJ Mascotas en papel, para el veterinario: node herramientas/guias.mjs [salida.pdf] */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { conIconos, h } from '../nucleo/js/html.js';
import { iconosUsados } from '../nucleo/herramientas/iconos.mjs';
import { aPdf, imprenta } from '../nucleo/herramientas/guias-impresas.mjs';
import { decimal } from '../nucleo/js/numeros.js';
import { SALIDAS } from '../nucleo/js/guias.js';
import { SITUACIONES, guiaDe, situacion } from '../src/contenido/guias/indice.js';
import { FUENTES, LEIDAS } from '../src/contenido/fuentes.js';
import { CUIDADOS, NUNCA } from '../src/contenido/nunca.js';
import { CURSOS } from '../src/contenido/cursos/indice.js';
import { LIMITE, TIPOS, chocolate } from '../src/reglas/chocolate.js';
import { decir } from '../src/reglas/especies.js';
import { dibujo } from '../src/dibujos.js';

const app = resolve(dirname(fileURLToPath(import.meta.url)), '..'), salida = resolve(process.argv[2] ?? 'build/guias.pdf');
conIconos(iconosUsados(app));

const ESPECIE = { perro: 'Perro', gato: 'Gato', conejo: 'Conejo' }, d = (t) => decir(t, { nombre: 'tu mascota' });
const im = imprenta({
  titulo: 'Guías de JJ Mascotas, para que las revise un veterinario', fuerte: 'gabarito.woff2', leidas: LEIDAS, fuentes: FUENTES, dibujo, decir: d,
  colores: { marca: '#DCEF2E', tinta: '#000', suave: '#EEF6A0' }, salidas: Object.fromEntries(Object.entries(SALIDAS).map(([k, x]) => [k, x.titulo])),
  entrada: 'La app le dice al dueño qué hacer mientras llega a su consulta. Todo sale de fuentes publicadas, pero ningún veterinario la ha leído todavía.',
  pide: [
    h`<b>Lea la hoja siguiente.</b> Son las catorce decisiones que más pesan, con sus números.`,
    h`<b>Si tiene más tiempo, revise las guías completas.</b> Marque «Bien» o «Cambiar» y escriba al lado lo que diría usted.`,
    h`<b>Anote al final lo que falta</b> y si podemos decir que usted las revisó.`,
  ],
});

const { fila } = im, F = (...k) => k;
const decisiones = [
  ['Sangrado: presionar 3 minutos sin levantar la gasa', 'Si se empapa, otra encima, sin quitar la primera.', F('avma')],
  ['Una mordida se ve el mismo día, aunque parezca pequeña', 'En un conejo, de inmediato.', F('pdsaMordida', 'rwaf')],
  ['Culebra: que no camine y salir ya', 'Sin hielo, sin amarrar, sin cortar y sin chupar. Un folleto de PDSA recomienda hielo envuelto; VIN dice que no, y Merck solo pide tenerlo quieto.', F('merckCulebra', 'vinCulebra', 'pdsaMordida')],
  ['Golpe de calor en un perro: agua de la llave por todo el cuerpo', 'Sin taparlo con toallas mojadas. En un gato, paños frescos en cuello, axilas e ingles, cambiándolos seguido.', F('pdsaCalor', 'avma')],
  ['Golpe de calor en un conejo: primero las orejas', 'Agua fría de la llave en las orejas, después el cuerpo, y una toalla mojada debajo, nunca encima.', F('pdsaCalorConejo')],
  [`Chocolate en un perro: a emergencias desde ${LIMITE} mg de teobromina y cafeína por kilo`, 'Si no saben cuál era, la cuenta lo toma como negro de 85 %. La app nunca dice que no pasa nada: por debajo del límite manda a llamar.', F('merckChocolate'), 'Tomarlo como negro de 85 % es criterio nuestro'],
  ['Nadie provoca el vómito en casa', 'En gatos se advierte que el agua oxigenada puede matarlos. En conejos, que no pueden vomitar.', F('aspcaVomito', 'avma', 'tvpVomito')],
  ['Sin comer un día, un perro o un gato va hoy', 'Un gatito, a las 12 horas ya se llama. Un cachorro, sin esperar al día.', F('catsNoCome', 'webvetNoCome')],
  ['Un conejo sin comer o sin hacer bolitas: a las 8 horas se llama, a las 12 va ya', null, F('petmdNoCome', 'rabbitNoCome')],
  ['Reanimación en perros y gatos: 110 por minuto, 30 compresiones y 2 respiraciones', 'Hundiendo de un tercio a la mitad del pecho. En conejos no damos una guía, porque todavía no hay una probada: se llama en altavoz.', F('recover', 'avma')],
  ['Se atora: hasta 10 kg, cabeza abajo por los muslos; más de 10 kg, puño bajo las costillas', 'Antes se busca el objeto con una pinza, nunca con los dedos.', F('avma', 'pdsaAtoro'), 'El corte en 10 kg es criterio nuestro'],
  ['Después de un golpe o una caída lo ven hoy, aunque camine bien', 'Avisa que el daño por dentro puede tardar de 12 a 72 horas en notarse.', F('pdsaGolpe', 'cruzRojaGolpe')],
  ['Dosis: solo multiplica lo que usted recetó por el peso', 'Usted da los miligramos por kilo y la concentración del frasco. No da nada menor de 0,05 ml y pide pesarlo otra vez a los 30 días.', null, true],
  ['Heridas: foto los días 1, 4, 8 y 15', 'Si está más roja, caliente o hinchada, huele mal o tiene pus, manda a llamarlo a usted.', F('akcHeridas'), 'Los días son criterio nuestro'],
].map(([t, p, f, propio]) => fila(t, p, f, propio));

const capitulos = [{ titulo: 'Si solo tiene diez minutos', clase: 'hoja breve', dentro: decisiones }];
SITUACIONES.forEach((s, i) => {
  const perro = im.guia(ESPECIE.perro, guiaDe(s.id, 'perro'), 'perro'), gato = im.guia(ESPECIE.gato, guiaDe(s.id, 'gato'), 'gato', { ...perro, como: 'el perro' }), conejo = im.guia(ESPECIE.conejo, guiaDe(s.id, 'conejo'), 'conejo');
  const enConejo = situacion(s.id, 'conejo').titulo;
  capitulos.push({ titulo: `${i + 1}. ${d(s.titulo)}${enConejo !== s.titulo ? `. En conejos: ${d(enConejo).toLowerCase()}` : ''}`, clase: i === 0 && 'hoja', dentro: [perro.html, gato.html, conejo.html] });
});
capitulos.push({ titulo: '11. Otra especie', intro: 'Aves, roedores, tortugas, peces, caballos y cualquier otra: la app solo da lo básico y manda a un veterinario que las atienda.', dentro: im.guia('Cualquier otra', guiaDe('basica', 'otra'), 'otra').html });

const pesos = [2, 5, 10, 20, 30];
capitulos.push({
  titulo: 'La cuenta del chocolate', clase: 'hoja', intro: `Solo para perros. Cuántos gramos de chocolate bastan para llegar a ${LIMITE} mg por kilo, según lo que pese.`,
  dentro: h`<table><thead><tr><th>Chocolate</th><th>mg por gramo</th>${pesos.map((p) => h`<th>Perro de ${p} kg</th>`)}</tr></thead><tbody>${TIPOS.map((t) => h`<tr><td>${t.titulo}</td><td>${decimal(t.ug / 1000, 2)}</td>${pesos.map((p) => h`<td>${chocolate(t.id, 1, p * 1000).bastan} g</td>`)}</tr>`)}</tbody></table>${fila('Los miligramos por gramo', 'Son 15,5 por gramo de cacao según su porcentaje, y 28,5 en el cacao en polvo. El chocolate con leche se toma como de 30 %.', F('merckChocolate'), 'Repartirlo según el porcentaje es criterio nuestro')}`,
});
capitulos.push({ titulo: 'Lo que nunca se les da', intro: 'La lista sale en la ficha de cada mascota.', dentro: Object.entries(ESPECIE).map(([e, n]) => h`<h3>${n}</h3>${NUNCA[e].map((x) => fila(x.que, x.porque, x.fuentes))}`) });
capitulos.push({ titulo: 'Cuidados de casa', intro: 'Ninguno es una medicina.', dentro: Object.entries(ESPECIE).map(([e, n]) => h`<h3>${n}</h3>${CUIDADOS[e].map((x) => fila(x.titulo, [...x.pasos, x.no], x.fuentes))}`) });
capitulos.push({
  titulo: 'Los nueve cursos', clase: 'hoja', intro: 'Tarjetas de cinco minutos, con una pregunta al final.',
  dentro: CURSOS.map((c) => h`<section class="guia"><h3>${c.titulo} (${ESPECIE[c.especie].toLowerCase()})</h3>${c.tarjetas.map((t) => fila(d(t.texto), t.mas && d(t.mas), t.fuentes))}${fila(`Pregunta: ${d(c.pregunta.texto)}`, c.pregunta.opciones.map(([t, bien]) => `${d(t)}${bien ? ' (la correcta)' : ''}`))}</section>`),
});

await aPdf(im.html(capitulos), salida, 'JJ Mascotas 1.0. Guías para revisión veterinaria');
console.log(salida);
