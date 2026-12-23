import test from 'node:test';
import assert from 'node:assert/strict';
import { reloj } from '../nucleo/js/reloj.js';
import { crearBase } from '../nucleo/js/base.js';
import { HORA, aFecha, aInstante, sumarDias } from '../nucleo/js/fechas.js';
import { totalTomas, ultimaToma } from '../nucleo/js/tomas.js';
import { ESQUEMA, archivosDe } from '../src/esquema.js';
import { consultas } from '../src/consultas.js';
import { centesimas, cambioRaro, dosisDe, enMl, jeringaPara } from '../src/reglas/dosis.js';
import { chocolate } from '../src/reglas/chocolate.js';
import { cuantoFalta, diasDeAviso, estado, vence } from '../src/reglas/documentos.js';
import { malas, tocaFoto } from '../src/reglas/heridas.js';
import { mensaje, saludo } from '../src/reglas/mensaje.js';
import { decir } from '../src/reglas/especies.js';

const HOY = '2026-12-22', AHORA = aInstante(HOY, 19, 12);
reloj.ahora = () => AHORA;
const nueva = (ahora = () => AHORA) => { const base = crearBase(ESQUEMA, { ahora }); return { base, c: consultas(base, ahora) }; };
const receta = (x = {}) => ({ modo: 'peso', ugKg: 10_000, ugMl: 50_000, cadaHoras: 12, dias: 7, inicio: aInstante('2026-12-16', 8), ...x });
const peso = (dias = 6, gramos = 12_400) => ({ fecha: sumarDias(HOY, -dias), gramos });

test('dosis: 10 mg por kilo, 12,4 kg y 50 mg por ml son 2,48, y en la jeringa 2,5', () => {
  const d = dosisDe(receta(), peso(), HOY, AHORA);
  assert.deepEqual([d.texto, d.exacta, d.centesimas], ['2,5 ml', '2,48', 250]);
});

test('dosis: de las ocho combinaciones, solo una calcula', () => {
  let calcula = 0;
  for (const [dias, ugMl, suspendida] of [6, 31].flatMap((a) => [50_000, undefined].flatMap((b) => [undefined, AHORA - HORA].map((s) => [a, b, s])))) {
    const d = dosisDe(receta({ ugMl, suspendida }), peso(dias), HOY, AHORA), faltan = [dias > 30 && 'pesoViejo', !ugMl && 'frasco', suspendida && 'terminada'].filter(Boolean);
    assert.deepEqual([...d.faltan].sort(), faltan.sort());
    assert.equal(d.texto === null, faltan.length > 0);
    calcula += d.texto !== null;
  }
  assert.equal(calcula, 1);
});

test('dosis: el peso vale 30 días, ni uno más', () => {
  assert.equal(dosisDe(receta(), peso(30), HOY, AHORA).texto, '2,5 ml');
  assert.deepEqual(dosisDe(receta(), peso(31), HOY, AHORA), { texto: null, faltan: ['pesoViejo'] });
  assert.deepEqual(dosisDe(receta(), undefined, HOY, AHORA).faltan, ['peso']);
});

test('dosis: debajo de 1 ml usa las marcas de la jeringa fina, y lo que no se puede medir no se inventa', () => {
  assert.equal(enMl(centesimas(10_000, 1_850, 50_000)), '0,37 ml');
  assert.equal(enMl(centesimas(10_000, 4_990, 50_000)), '1 ml');
  assert.equal(enMl(centesimas(10_000, 5_300, 50_000)), '1,1 ml');
  assert.deepEqual(dosisDe(receta({ ugKg: 100 }), peso(1, 1_850), HOY, AHORA).faltan, ['muyPoco']);
  assert.deepEqual([37, 100, 250, 480, 900, 2500].map(jeringaPara), [100, 100, 300, 500, 1000, 2000]);
});

test('dosis: redondea al más cercano en miles de combinaciones', () => {
  for (let i = 0; i < 4000; i++) {
    const ugKg = 100 + (i * 7919) % 60_000, g = 300 + (i * 104_729) % 60_000, ugMl = 1000 + (i * 1_299_709) % 200_000, ml = (ugKg * g) / 1000 / ugMl, c = centesimas(ugKg, g, ugMl) / 100, paso = ml >= 1 ? 0.1 : 0.01;
    assert.ok(Math.abs(c - ml) <= paso / 2 + 1e-9, `${ugKg} ${g} ${ugMl}: ${c} contra ${ml}`);
  }
});

test('un peso que cambia más de 10 % se pregunta', () => {
  assert.equal(cambioRaro(12_400, 13_640), false);
  assert.equal(cambioRaro(12_400, 13_641), true);
  assert.equal(cambioRaro(12_400, 124_000), true);
  assert.equal(cambioRaro(undefined, 5_000), false);
});

test('chocolate: los tres pesos de la propuesta y el límite justo', () => {
  assert.deepEqual([5_000, 12_400, 30_000].map((g) => { const r = chocolate('n70', 50, g); return [Math.round(r.mgKg * 100) / 100, r.salida]; }), [[108.5, 'ahora'], [43.75, 'ahora'], [18.08, 'llama']]);
  assert.equal(chocolate('n70', 50, 12_400).bastan, 23);
  assert.equal(chocolate('puro', 20, 15_500).salida, 'ahora'); // 20 exactos
  assert.equal(chocolate('puro', 20, 15_508).salida, 'llama'); // 19,99
  for (const t of ['leche', 'n50', 'n70', 'n85', 'puro', 'polvo', 'nose']) assert.match(chocolate(t, 1, 60_000).salida, /^(ahora|llama)$/);
});

test('documentos: vencen cuando deben y avisan 30 días antes', () => {
  const rabia = { puesto: '2026-01-14', vence: vence('2026-01-14', 'anio') };
  assert.equal(rabia.vence, '2027-01-14');
  assert.equal(cuantoFalta(rabia, HOY), 'Faltan 23 días');
  assert.deepEqual(['2026-12-14', '2026-12-15', '2027-01-14', '2027-01-15'].map((d) => estado(rabia, d)), ['vigente', 'por vencer', 'por vencer', 'vencido']);
  assert.equal(vence('2026-12-22', 'diez'), '2027-01-01');
  assert.equal(vence('2026-12-22', 'cinco'), '2026-12-27');
  assert.equal(vence('2024-02-29', 'anio'), '2025-02-28');
  assert.equal(diasDeAviso({ puesto: '2026-12-22', vence: '2027-01-01' }), 2);
  assert.equal(estado({ puesto: '2020-01-01' }, HOY), 'sin fecha');
});

test('heridas: pide la foto los días 1, 4, 8 y 15, y no repite', () => {
  const h = { desde: '2026-12-15', estado: 'vigilada' }, foto = (...d) => d.map((n) => ({ fecha: sumarDias('2026-12-15', n - 1) }));
  assert.deepEqual(tocaFoto(h, foto(1, 4), HOY), { dia: 8, toca: 8 });
  assert.equal(tocaFoto(h, foto(1, 4, 8), HOY), null);
  assert.deepEqual(tocaFoto(h, foto(1), '2026-12-19'), { dia: 5, toca: 4 }); // se le pasó el día 4
  assert.equal(tocaFoto(h, foto(1, 5), '2026-12-20'), null);
  assert.equal(tocaFoto({ ...h, estado: 'sanada' }, foto(1), HOY), null);
  assert.deepEqual(malas({ roja: true, pus: true, huele: false }), ['Más roja', 'Tiene pus']);
});

test('el mensaje al veterinario sale como en la propuesta', () => {
  const t = mensaje({ contacto: { nombre: 'Dra. Vera' }, mascota: { nombre: 'Luna', especie: 'perro', sexo: 'hembra' }, peso: { gramos: 12_400 }, paso: 'comió 50 g de chocolate negro (70 %)', medicinas: [{ nombre: 'antibiótico', dosis: '2,5 ml', ultima: aInstante(HOY, 8) }], ahora: AHORA });
  assert.equal(t, 'Hola, doctora. Luna, perra de 12,4 kg, comió 50 g de chocolate negro (70 %).\n\nToma: antibiótico, 2,5 ml. La última fue hoy a las 8:00.\nAlergias: ninguna anotada.\n\n¿Puede recibirla ahora?');
  assert.deepEqual(['Dr. Paz', 'Clínica', undefined].map((n) => saludo(n && { nombre: n })), ['Hola, doctor.', 'Hola.', 'Hola.']);
  assert.equal(decir('Cárgal{o}, {lo} veo. {Lo} quiero a {n}', { nombre: 'Copo', sexo: 'macho' }), 'Cárgalo, lo veo. Lo quiero a Copo');
});

test('tratamiento: cada 12 horas por 7 días son 14 tomas y 14 alarmas, y la última es el 22 a las 20:00', () => {
  let t = aInstante('2026-12-16', 7); const { base, c } = nueva(() => t);
  const m = base.transaccion((tx) => { const x = tx.insertar('mascotas', { nombre: 'Luna', especie: 'perro' }); tx.insertar('pesos', { mascota: x.id, fecha: '2026-12-16', gramos: 12_400 }); return x; });
  const r = base.transaccion((tx) => tx.insertar('tratamientos', { mascota: m.id, nombre: 'Antibiótico', quien: 'Dra. Vera', indicacion: 'con comida', ...receta() }));
  assert.equal(totalTomas(r), 14);
  assert.equal(ultimaToma(r), aInstante(HOY, 20));
  const l = c.avisos().filter((x) => x.id.startsWith('t-'));
  assert.equal(l.length, 14);
  assert.deepEqual([l[0].titulo, l[0].texto, l[0].pie, l.at(-1).pie], ['Luna, 2,5 ml', 'Antibiótico, con comida', '1 de 14', 'La última de 14']);
  // Lo contestado ya no suena, y a la app se le puede preguntar qué falta hoy.
  base.transaccion((tx) => tx.insertar('tomas', { receta: r.id, n: 0, estado: 'dada', cuando: t }));
  assert.equal(c.avisos().filter((x) => x.id.startsWith('t-')).length, 13);
  assert.throws(() => base.transaccion((tx) => tx.insertar('tomas', { receta: r.id, n: 0, estado: 'dada', cuando: t })), /Ya estaba anotado/);
  t = AHORA;
  // La de anoche sin contestar todavía se ve; las más viejas quedan en la historia de la receta.
  assert.deepEqual(c.tomasDeHoy(m.id).map((x) => [x.n, x.estado]), [[11, 'sin respuesta'], [12, 'sin respuesta'], [13, 'programada']]);
});

test('alarmas largas: con un peso que va a envejecer, la alarma pide pesarla en vez de dar una dosis', () => {
  const { base, c } = nueva();
  base.transaccion((tx) => { const m = tx.insertar('mascotas', { nombre: 'Luna', especie: 'perro' }); tx.insertar('pesos', { mascota: m.id, fecha: HOY, gramos: 12_400 }); tx.insertar('tratamientos', { mascota: m.id, nombre: 'Del corazón', quien: 'Dra. Vera', ...receta({ dias: undefined, cadaHoras: 24, inicio: aInstante(HOY, 20) }) }); });
  const l = c.avisos().filter((x) => x.id.startsWith('t-'));
  assert.equal(l.filter((x) => x.titulo === 'Luna, 2,5 ml').length, 31);
  assert.equal(l[31].pie, 'Falta su peso para calcular la dosis');
  assert.equal(c.avisos().some((x) => x.id.startsWith('sigue-')), true); // antes de que se acaben, avisa que hay que abrir la app
});

test('las guías envejecen: al año de leídas, la app avisa y los ajustes lo dicen', () => {
  let t = aInstante('2027-12-01', 8); const { base, c } = nueva(() => t), guias = () => c.avisos().filter((x) => x.id.startsWith('guias-'));
  assert.equal(guias().length, 0); // sin mascotas no molesta
  base.transaccion((tx) => tx.insertar('mascotas', { nombre: 'Luna', especie: 'perro' }));
  assert.deepEqual(guias().map((x) => [x.cuando, x.ir]), [[aInstante('2027-12-22', 9), 'fuentes']]);
  assert.equal(c.guiasViejas(), false);
  t = aInstante('2027-12-22', 10);
  assert.deepEqual([guias().length, c.guiasViejas()], [0, true]);
});

test('la base rechaza lo que no puede ser', () => {
  const { base } = nueva(), m = base.transaccion((tx) => tx.insertar('mascotas', { nombre: 'Luna', especie: 'perro' }));
  const no = (tabla, x, msg) => assert.throws(() => base.transaccion((tx) => tx.insertar(tabla, x)), msg);
  no('documentos', { mascota: m.id, tipo: 'vacuna', titulo: 'x', puesto: '2026-12-22', vence: '2026-12-21' }, /antes de la fecha/);
  no('pesos', { mascota: m.id, fecha: HOY, gramos: 12.4 }, /entre 1/);
  no('pesos', { mascota: 'nadie', fecha: HOY, gramos: 12_400 }, /no existe/);
  no('pesos', { mascota: m.id, fecha: '2026-12-23', gramos: 12_400 }, /todavía no llega/);
  no('mascotas', { nombre: '  ', especie: 'perro' }, /Falta/);
  no('mascotas', { nombre: 'Rex', especie: 'dragón' }, /Elige/);
  no('tratamientos', { mascota: m.id, nombre: 'x', ...receta() }, /quién la recetó/);
  no('recuerdos', { mascotas: [m.id], fecha: HOY }, /Falta una foto/);
  assert.equal(base.todos('documentos').length + base.todos('pesos').length, 0);
});

test('lo que se acerca y toda su vida', () => {
  const { base, c } = nueva(), m = base.transaccion((tx) => { const x = tx.insertar('mascotas', { nombre: 'Luna', especie: 'perro' }); tx.insertar('documentos', { mascota: x.id, tipo: 'vacuna', titulo: 'Antirrábica', puesto: '2026-01-14', vence: '2027-01-14' }); tx.insertar('documentos', { mascota: x.id, tipo: 'vacuna', titulo: 'Otra', puesto: '2026-10-01', vence: '2027-10-01' }); tx.insertar('visitas', { mascota: x.id, fecha: '2026-12-15', motivo: 'Mordida', control: '2026-12-25' }); tx.insertar('recuerdos', { mascotas: [x.id], fecha: '2026-12-20', texto: 'En el parque' }); return x; });
  assert.deepEqual(c.pronto(m.id).map((x) => [x.titulo, x.detalle]), [['Control: Mordida', 'Faltan 3 días'], ['Vence: Antirrábica', 'Faltan 23 días']]);
  assert.deepEqual(c.linea(m.id).map((x) => x.titulo), ['En el parque', 'Mordida', 'Otra', 'Antirrábica']);
  assert.deepEqual(c.linea(m.id, 'visitas').map((x) => x.titulo), ['Mordida']);
});

test('un recuerdo de dos sigue siendo del otro si borras a uno, y todo vuelve de la papelera', () => {
  let t = AHORA; const { base, c } = nueva(() => t), [a, b] = base.transaccion((tx) => { const x = tx.insertar('mascotas', { nombre: 'Luna', especie: 'perro' }), y = tx.insertar('mascotas', { nombre: 'Milo', especie: 'gato' }); tx.insertar('recuerdos', { mascotas: [x.id, y.id], fecha: HOY, texto: 'Juntos' }); tx.insertar('pesos', { mascota: x.id, fecha: HOY, gramos: 12_400 }); return [x, y]; });
  t += 1000;
  base.transaccion((tx) => tx.borrar('mascotas', a.id));
  assert.deepEqual([c.mascotas().length, c.recuerdos(b.id).length, base.todos('pesos').length], [1, 1, 0]);
  base.transaccion((tx) => tx.restaurar('mascotas', a.id));
  assert.deepEqual([c.mascotas().length, base.todos('pesos').length], [2, 1]);
});

test('cada archivo guardado sabe de quién es', () => {
  assert.deepEqual(archivosDe({ foto: 'a.jpg', archivos: ['b.pdf'], fotos: ['c.jpg'] }), ['a.jpg', 'a_m.jpg', 'b.pdf', 'c.jpg', 'c_m.jpg']);
  assert.equal(aFecha(AHORA), HOY);
});
