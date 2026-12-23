import test from 'node:test';
import assert from 'node:assert/strict';
import { buscarPersonal } from '../nucleo/pruebas/nada-personal.js';
import { readFileSync } from 'node:fs';
import { caminos, revisarGuia } from '../nucleo/js/guias.js';
import { conIconos } from '../nucleo/js/html.js';
import { FUENTES } from '../src/contenido/fuentes.js';
import { CON_GUIA, SITUACIONES, guiaDe, situacion, todasLasGuias } from '../src/contenido/guias/indice.js';
import { CURSOS } from '../src/contenido/cursos/indice.js';
import { CUIDADOS, NUNCA } from '../src/contenido/nunca.js';
import { DIBUJOS, dibujo } from '../src/dibujos.js';
import { decir } from '../src/reglas/especies.js';
import { crearBase } from '../nucleo/js/base.js';
import { reloj } from '../nucleo/js/reloj.js';
import { ESQUEMA } from '../src/esquema.js';

conIconos(new Proxy({}, { get: () => '<path/>' }));
const guias = todasLasGuias(), pasos = guias.flatMap((g) => Object.entries(g.pasos).map(([id, p]) => ({ donde: `${g.id}/${id}`, ...p })));
const textos = (p) => [p.texto, p.ayuda, p.no, ...(p.vigila ?? []), ...(p.opciones ?? []).map((o) => o.t)].filter(Boolean);

test('treinta guías y una básica: ningún camino se queda sin salida y cada paso tiene fuente', () => {
  assert.equal(guias.length, SITUACIONES.length * CON_GUIA.length + 1);
  const r = guias.map((g) => revisarGuia(g, FUENTES));
  assert.deepEqual(r.flatMap((x) => x.fallas), []);
  assert.ok(Math.max(...r.map((x) => x.largo)) <= 8, 'un camino es muy largo para una emergencia');
});

test('la primera indicación llega en el primero o en el segundo paso', () => {
  for (const g of guias) for (const c of caminos(g)) assert.ok(c.slice(0, 3).some((id) => !g.pasos[id].opciones), `${g.id}: ${c.join(' → ')}`);
});

test('ninguna salida dice que no pasa nada, y ninguna guía da la dosis de una medicina', () => {
  for (const p of pasos) for (const t of textos(p)) {
    assert.doesNotMatch(t, /no pasa nada|no es grave|no te preocupes|quédate tranquil/i, p.donde);
    assert.doesNotMatch(t, /\d\s*(mg|ml|miligramos|gotas|tabletas|pastillas)\b/i, p.donde);
  }
});

test('a un conejo no se le propone vomitar, y a un gato no se le da agua oxigenada', () => {
  for (const p of pasos.filter((x) => x.donde.includes('/conejo') || x.donde.includes('/gato'))) for (const [k, t] of Object.entries({ texto: p.texto, ayuda: p.ayuda })) {
    if (t && /vomit/i.test(t) && !/^¿|vomitó|muestra/.test(t)) assert.match(t, /^No |no puede vomitar/i, `${p.donde} ${k}: ${t}`);
    if (t) assert.doesNotMatch(t, /agua oxigenada/i, p.donde);
  }
});

test('conejo que no come: a las 8 horas llama y a las 12 va', () => {
  const g = guiaDe('nocome', 'conejo'), o = g.pasos.tiempo.opciones.map((x) => [x.t, g.pasos[x.va].salida]);
  assert.deepEqual(o.slice(1), [['Entre 8 y 12 horas', 'llama'], ['Más de 12 horas, o no sé', 'ahora']]);
  assert.equal(situacion('nocome', 'conejo').titulo, 'No come ni hace bolitas');
});

test('los textos se completan bien para hembra y macho', () => {
  for (const p of pasos) for (const t of textos(p)) for (const sexo of ['hembra', 'macho']) assert.doesNotMatch(decir(t, { nombre: 'Luna', sexo }), /[{}]/, p.donde);
});

test('todos los dibujos existen y todos se usan', () => {
  const usados = new Set([...pasos.map((p) => p.dibujo), ...CURSOS.flatMap((c) => c.tarjetas.map((t) => t.dibujo))].filter(Boolean));
  for (const d of usados) for (const e of [...CON_GUIA, 'otra']) assert.match(dibujo(d, e).html, /^<svg/);
  assert.deepEqual(DIBUJOS.filter((d) => !usados.has(d)), []);
});

test('nueve cursos: tarjetas cortas, con fuente, y una pregunta con una sola respuesta', () => {
  assert.deepEqual(CON_GUIA.map((e) => CURSOS.filter((c) => c.especie === e).length), [3, 3, 3]);
  for (const c of CURSOS) {
    assert.ok(c.tarjetas.length >= 4 && c.tarjetas.length <= 7, c.id);
    for (const t of c.tarjetas) { assert.ok(t.texto.length <= 70 && t.mas.length <= 190, `${c.id}: ${t.mas.length}`); assert.ok(t.fuentes.every((f) => FUENTES[f]), c.id); }
    assert.equal(c.pregunta.opciones.filter(([, bien]) => bien).length, 1, c.id);
    assert.ok(c.pregunta.bien && c.pregunta.mal, c.id);
  }
});

test('cada fuente se usa y lleva a una página segura', () => {
  const listas = [...pasos, ...CURSOS.flatMap((c) => c.tarjetas), ...Object.values(NUNCA).flat(), ...Object.values(CUIDADOS).flat()].flatMap((x) => x.fuentes ?? []);
  for (const f of listas) assert.ok(FUENTES[f], f);
  assert.deepEqual(Object.keys(FUENTES).filter((f) => !listas.includes(f)), []);
  for (const f of Object.values(FUENTES)) assert.match(f.url, /^https:\/\//);
});

test('los datos de ejemplo cumplen las reglas y son inventados', async () => {
  const s = readFileSync(new URL('../src/ejemplo.js', import.meta.url), 'utf8'), cuerpo = /export function datosDeEjemplo[\s\S]*?\n}\n/.exec(s)[0].replace('export ', ''), hoy = '2026-12-22', ahora = new Date(2026, 11, 22, 19, 12).getTime();
  const { sumarDias, aInstante, HORA } = await import('../nucleo/js/fechas.js');
  const datos = new Function('sumarDias', 'aInstante', 'HORA', `${cuerpo}; return datosDeEjemplo;`)(sumarDias, aInstante, HORA)(hoy, ahora);
  reloj.ahora = () => ahora;
  const base = crearBase(ESQUEMA, { ahora: () => ahora });
  base.transaccion((tx) => { for (const [t, filas] of Object.entries(datos)) for (const f of filas) tx.insertar(t, f); });
  assert.deepEqual(base.todos('mascotas').map((m) => m.nombre), ['Luna', 'Copo', 'Milo']);
  for (const x of base.todos('contactos')) assert.match(x.numero.replace(/\s/g, ''), /(0{4,}|5550100)$/);
});

test('en el código no hay datos de nadie', () => {
  assert.deepEqual(buscarPersonal(new URL('..', import.meta.url).pathname), []);
});
