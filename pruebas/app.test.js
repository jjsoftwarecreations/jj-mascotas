/** Usa la app armada como una persona. Antes: npm run armar. */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { abrirApp as abrir, abrirChrome, revisarPantalla, servir } from '../nucleo/pruebas/navegador.js';

/** Con `ejemplo`, espera a que estén Luna, Copo y Milo. */
const abrirApp = (c, url, { ejemplo, ...o } = {}) => abrir(c, url, { ...o, ejemplo: ejemplo && (() => window.app.marco.actual().p === 'hoy' && window.app.c.mascotas().length === 3) });

let sitio, chrome;
before(async () => { sitio = await servir(); chrome = await abrirChrome(); });
after(async () => { await chrome.close(); sitio.cerrar(); });
const con = (nombre, opciones, hacer) => test(nombre, async () => { const app = await abrirApp(chrome, sitio.url, opciones); try { await hacer(app); assert.deepEqual(app.fallas, []); } finally { await app.cerrar(); } });

con('la primera vez: una mascota, un número y a la pantalla de hoy', {}, async (app) => {
  await app.toca('Empezar');
  await app.guarda(); await app.ve('Falta');
  await app.escribe('nombre', 'Canela'); await app.elige('especie', 'gato'); await app.elige('sexo', 'hembra'); await app.escribe('peso', '4,2');
  await app.p.locator('[name=cuando][value=aprox]').check({ force: true }); await app.escribe('anios', '3');
  await app.guarda(); await app.ve('Ya casi');
  await app.toca('A quién llamas'); await app.escribe('nombre', 'Dr. Paz'); await app.escribe('numero', '099 000 0000'); await app.guarda();
  await app.toca('Entrar'); await app.ve('Hoy, martes 22');
  assert.match(await app.dice(), /Canela[\s\S]*Gata, unos 3 años, 4,2 kg/);
  assert.equal(await app.atras(), false); // en Hoy, «atrás» sale de la app
});

con('emergencia sin internet: tres toques y menos de cinco segundos hasta la primera indicación', { ejemplo: true }, async (app) => {
  await app.cx.setOffline(true);
  const t = Date.now();
  await app.accion('pestana|emergencia'); await app.accion('ir|que'); await app.toca('La mordieron');
  await app.ve('Paso 1 de 6');
  assert.ok(Date.now() - t < 5000);
  await app.toca('No'); await app.ve('Presiona con una gasa limpia. No la levantes.');
  await app.p.waitForTimeout(1300); assert.match(await app.p.locator('.aro text').textContent(), /2:5\d/);
  await app.toca('Siguiente'); await app.toca('Sí'); await app.toca('Siguiente'); await app.toca('Siguiente'); await app.ve('Ve hoy');
  await app.toca('WhatsApp');
  const [que, url] = (await app.llamadas()).at(-1), u = new URL(url);
  assert.deepEqual([que, u.hostname, u.pathname], ['enlace', 'wa.me', '/593990000000']);
  assert.match(u.searchParams.get('text'), /^Hola, doctora\. Luna, perra de 12,4 kg, la mordieron\.[\s\S]*¿Dejó de sangrar\? Sí\.[\s\S]*Toma: Antibiótico, 2,5 ml\.[\s\S]*Alergias: ninguna anotada\.[\s\S]*¿Puede recibirla ahora\?$/);
  await app.toca('Llamar'); await app.ve('¿A quién llamas?'); await app.toca('Clínica de 24 horas');
  assert.deepEqual((await app.llamadas()).at(-1), ['llamar', '025550100']);
  for (let i = 0; i < 6; i++) await app.atras();
  await app.ve('¿Qué le pasó a Luna?');
});

con('sin mascotas guardadas, la emergencia sirve igual', {}, async (app) => {
  await app.toca('Es una emergencia'); await app.toca('Conejo'); await app.toca('Comió algo tóxico');
  await app.ve('Un conejo no puede vomitar'); await app.toca('Siguiente'); await app.toca('Comida, planta'); await app.toca('No');
  await app.ve('Llama ahora');
  await app.toca('Llamar'); await app.ve('Todavía no hay un número');
});

con('chocolate: 50 gramos de 70 % en Luna es ir ya, y con 30 kilos es llamar', { ejemplo: true }, async (app) => {
  await app.ir('chocolate', { m: 'ej-luna' });
  await app.accion('choco|tipo'); await app.toca('Negro, 70'); await app.toca('Media tableta');
  await app.ve('Ve ahora'); assert.match(await app.dice(), /43,8 mg por cada kilo/);
  await app.accion('choco|peso'); await app.escribe('n', '30'); await app.guarda();
  await app.ve('Llama ahora'); assert.match(await app.dice(), /18,1 mg por cada kilo/);
  await app.toca('WhatsApp');
  assert.match(new URL((await app.llamadas()).at(-1)[1]).searchParams.get('text'), /comió 50 g de chocolate negro \(70 %\)/);
});

con('receta: calcula con el peso, crea sus alarmas y con un peso de 31 días se detiene', { ejemplo: true }, async (app) => {
  await app.ir('recetaForma');
  await app.escribe('nombre', 'Para el dolor'); await app.escribe('mgKg', '4'); await app.escribe('mg', '100'); await app.escribe('ml', '5');
  await app.elige('cada', '24'); await app.elige('dias', '5'); await app.escribe('dia', '2026-12-23'); await app.escribe('hora', '09:00'); await app.guarda();
  await app.ve('2,5 ml'); assert.match(await app.dice(), /4 × 12,4 ÷ 20 = 2,48 ml/);
  const l = (await app.agenda()).filter((x) => x.texto.startsWith('Para el dolor'));
  assert.deepEqual([l.length, l[0].titulo, l[0].si, l[0].no, l[0].motivos.length], [5, 'Luna, 2,5 ml', 'Dada', 'No se la di', 4]);
  await app.recarga('2027-01-16T10:00:00'); // el peso ya tiene 31 días
  await app.ir('receta', { id: await app.p.evaluate(() => app.base().todos('tratamientos').find((r) => r.nombre === 'Para el dolor').id) });
  assert.doesNotMatch(await app.p.locator('#pantalla').innerText(), /2,5 ml\n/);
});

con('un peso viejo pide pesarla, y al anotarlo vuelve la dosis', { ejemplo: true }, async (app) => {
  await app.p.evaluate(() => { const b = app.base(); b.transaccion((tx) => { for (const p of tx.todos('pesos', (x) => x.mascota === 'ej-luna')) tx.quitar('pesos', p.id); tx.insertar('pesos', { mascota: 'ej-luna', fecha: '2026-11-21', gramos: 12_400 }); }); });
  await app.ir('receta', { id: 'ej-receta' });
  await app.ve('Así no puedo calcular la dosis'); await app.ve('Su peso es de hace más de 30 días');
  assert.equal(await app.p.locator('.enorme').count(), 0);
  await app.toca('Anotar su peso'); await app.escribe('kilos', '124'); await app.guarda(); await app.ve('Antes pesaba 12,4 kg');
  await app.escribe('kilos', '12,6'); await app.guarda(); await app.p.waitForTimeout(400);
  assert.equal(await app.p.locator('.enorme').innerText(), '2,5 ml');
});

con('una toma se marca, se corrige, queda anotado qué decía antes y no se duplica', { ejemplo: true }, async (app) => {
  await app.accion('dada|ej-receta|13'); await app.ve('Dada a las 19:12');
  await app.accion('toma|ej-receta|13'); await app.toca('No se la di'); await app.toca('La vomitó'); await app.ve('No se dio: la vomitó');
  const r = await app.p.evaluate(() => ({ n: app.base().todos('tomas', (x) => x.receta === 'ej-receta' && x.n === 13).length, antes: app.base().todos('cambios', (x) => x.tabla === 'tomas').at(-1).antes.estado }));
  assert.deepEqual(r, { n: 1, antes: 'dada' });
  assert.equal((await app.agenda()).some((x) => x.id === 't-ej-receta-13'), false);
});

con('lo que se contestó desde la alarma, con la app cerrada, aparece al abrirla', { ejemplo: true }, async (app) => {
  await app.p.evaluate(() => { const t = app.reloj.ahora(); window.__puente.sonar([{ tipo: 'sono', id: 't-ej-receta-13', cuando: t - 12 * 60_000, real: t }, { tipo: 'respuesta', id: 't-ej-receta-13', valor: 'si', motivo: '', real: t }]); });
  await app.p.evaluate(() => window.app.puente && document.dispatchEvent(new Event('x')));
  assert.equal(await app.p.evaluate(async () => { const antes = app.base().todos('tomas').length; for (const f of window.__puente.oyentes?.aviso ?? []) f({}); return app.base().todos('tomas').length - antes; }), 1);
  await app.ir('hoy'); await app.ve('Una alarma sonó 12 minutos tarde'); await app.ve('Dada a las 19:12');
});

con('herida: la segunda foto lleva la silueta de la primera, y una señal la reabre', { ejemplo: true }, async (app) => {
  await app.accion('fotoHerida|ej-herida');
  await app.p.locator('.silueta').waitFor();
  assert.match(await app.p.locator('.silueta').getAttribute('src'), /^data:image\/png/);
  await app.p.waitForFunction(() => document.querySelector('.camara video').videoWidth > 0);
  await app.p.locator('.disparador').click(); await app.toca('Usar esta');
  await app.ve('Desde la foto anterior');
  for (const k of ['caliente', 'hinchada', 'huele', 'pus']) await app.elige(k, 'no');
  await app.guarda(); await app.ve('Responde las cinco');
  await app.elige('roja', 'si'); await app.guarda();
  await app.ve('Hay una señal de infección');
  assert.equal(await app.p.evaluate(() => app.base().uno('heridas', 'ej-herida').estado), 'abierta');
  assert.match(await app.p.locator('.dias').innerText(), /Día 1\s*Día 4\s*Día 8\s*Día 15/);
  const barra = app.p.locator('.compara input'); await barra.fill('20');
  assert.equal(await app.p.locator('.compara').evaluate((e) => e.style.getPropertyValue('--p')), '20%');
});

con('un certificado que vence el 14 de enero aparece en «Pronto» el 15 de diciembre', { ahora: '2026-12-15T09:00:00' }, async (app) => {
  await app.p.evaluate(() => { app.base().transaccion((tx) => { const m = tx.insertar('mascotas', { nombre: 'Canela', especie: 'gato' }); tx.insertar('documentos', { mascota: m.id, tipo: 'vacuna', titulo: 'Antirrábica', puesto: '2026-01-14', vence: '2027-01-14' }); }); });
  await app.ir('hoy'); await app.ve('Pronto'); await app.ve('Vence: Antirrábica'); await app.ve('Faltan 30 días');
  await app.recarga('2026-12-14T09:00:00'); assert.doesNotMatch(await app.dice(), /Pronto/);
});

con('documento: se anota, se renueva y el anterior queda en el historial', { ejemplo: true }, async (app) => {
  await app.ir('documentoForma'); await app.elige('tipo', 'viaje'); await app.escribe('titulo', 'Certificado zoosanitario'); await app.elige('vale_viaje', 'cinco'); await app.guarda();
  await app.ve('Faltan 5 días');
  await app.ir('documentoForma', { renueva: 'ej-rabia' }); await app.elige('vale_vacuna', 'otra'); await app.guarda(); await app.ve('Falta la fecha en que vence');
  await app.escribe('otra_vacuna', '2026-12-01'); await app.guarda(); await app.ve('No puede vencer antes');
  await app.escribe('otra_vacuna', '2027-12-22'); await app.guarda(); await app.ve('Faltan 365 días');
  await app.ir('documentos'); await app.ve('Anteriores');
  await app.ir('hoy'); assert.doesNotMatch(await app.dice(), /Vence: Antirrábica/);
});

con('cita y PDF de un documento', { ejemplo: true }, async (app) => {
  await app.ir('documento', { id: 'ej-rabia' });
  await app.toca('Cita');
  assert.match(new URL((await app.llamadas()).at(-1)[1]).searchParams.get('text'), /Quisiera una cita para Luna, perra de 12,4 kg\. Le vence esto el 14 de enero de 2027: Antirrábica\./);
  const baja = app.p.waitForEvent('download'); await app.toca('Compartir');
  const b = readFileSync(await (await baja).path()); assert.equal(b.subarray(0, 5).toString(), '%PDF-');
});

con('la hoja para quien la cuide sale en PDF con lo necesario', { ejemplo: true }, async (app) => {
  await app.ir('hoja');
  const t = await app.dice(); for (const x of ['A las 20:00: Antibiótico, 2,5 ml, con comida', 'Se lame la herida', 'No le des medicinas de personas', 'Dra. Vera: 099 000 0000', 'Antirrábica: vale hasta el 14 de enero de 2027']) assert.ok(t.includes(x), x);
  const baja = app.p.waitForEvent('download'); await app.guarda();
  assert.equal((await baja).suggestedFilename(), 'Luna.pdf');
});

con('teléfono nuevo: con el archivo y la clave vuelven las fichas, las fotos y las alarmas', { ejemplo: true }, async (app) => {
  await app.ir('respaldo'); await app.toca('Respaldar ahora');
  await app.escribe('clave', '12345678'); await app.escribe('otra', '12345678'); await app.guarda(); await app.ve('Muy fácil de adivinar');
  await app.escribe('clave', 'gato mesa lluvia'); await app.escribe('otra', 'gato mesa lluvia'); await app.guarda();
  await app.ve('Ya las anoté'); const palabras = await app.p.locator('.palabras li').allInnerTexts(); assert.equal(palabras.length, 12);
  const baja = app.p.waitForEvent('download'); await app.toca('Ya las anoté'); const archivo = await (await baja).path();
  await app.ve('Hoy, '); const cruda = readFileSync(archivo); for (const x of ['Luna', 'ej-luna', 'Antibiótico', 'JFIF', 'gato mesa']) assert.equal(cruda.includes(Buffer.from(x)), false, x);
  const antes = await app.p.evaluate(() => app.base().texto()), alarmas = (await app.agenda()).filter((x) => x.id.startsWith('t-')).length;

  const nuevo = await abrirApp(chrome, sitio.url), trae = async (campo, v) => {
    await nuevo.ir('traerRespaldo'); const elige = nuevo.p.waitForEvent('filechooser'); await nuevo.toca('Elegir el archivo'); await (await elige).setFiles(archivo); await nuevo.ve('Abrir la copia');
    if (campo === 'palabras') await nuevo.toca('Olvidé la clave');
    await nuevo.escribe(campo, v); await nuevo.guarda();
  };
  await trae('clave', 'otra cosa distinta'); await nuevo.ve('La clave no es la de este respaldo'); assert.equal(await nuevo.p.evaluate(() => app.c.mascotas().length), 0);
  await trae('clave', 'gato mesa lluvia'); await nuevo.ve('Listo: ya está todo aquí');
  const tablas = (t) => { const { tablas: x } = JSON.parse(t); delete x.ajustes; for (const k in x) x[k].sort((a, b) => (a.id < b.id ? -1 : 1)); return x; };
  assert.deepEqual(tablas(await nuevo.p.evaluate(() => app.base().texto())), tablas(antes));
  assert.equal(await nuevo.p.evaluate(() => Object.keys(app.puente.lista()).filter((n) => n.endsWith('.jpg')).length), 12);
  assert.equal((await nuevo.agenda()).filter((x) => x.id.startsWith('t-')).length, alarmas);
  await trae('palabras', palabras.join(' ').toUpperCase()); await nuevo.ve('Listo: ya está todo aquí'); // otra vez no duplica nada
  assert.deepEqual(tablas(await nuevo.p.evaluate(() => app.base().texto())), tablas(antes));
  assert.deepEqual(nuevo.fallas, []); await nuevo.cerrar();
});

con('un curso entero, con la respuesta equivocada primero', { ejemplo: true }, async (app) => {
  await app.ir('leccion', { id: 'gato-dolor' });
  for (let i = 0; i < 5; i++) await app.toca('Siguiente');
  await app.toca('La pregunta'); await app.toca('Se está poniendo viejo'); await app.ve('La edad no quita');
  await app.toca('Otra vez'); await app.toca('Algo le puede doler'); await app.ve('Así es'); await app.toca('Terminar');
  assert.equal(await app.p.evaluate(() => app.c.avanceCurso('gato-dolor').terminado), true);
});

con('borrar va a la papelera y se recupera; los datos de ejemplo se quitan sin tocar lo tuyo', { ejemplo: true }, async (app) => {
  await app.ir('visita', { id: 'ej-visita2' }); await app.toca('Borrar'); await app.p.locator('.hoja .bt.r').click();
  await app.ir('papelera'); await app.ve('Vacuna anual'); await app.toca('Recuperar'); assert.equal(await app.p.evaluate(() => !!app.base().uno('visitas', 'ej-visita2')), true);
  await app.p.evaluate(() => app.base().transaccion((tx) => { const m = tx.insertar('mascotas', { nombre: 'Mía', especie: 'ave' }); tx.insertar('pesos', { mascota: m.id, fecha: '2026-12-22', gramos: 90 }); }));
  await app.ir('ajustes'); await app.toca('Quitar los datos de ejemplo'); await app.p.locator('.hoja .bt').first().click(); await app.p.waitForTimeout(200);
  assert.deepEqual(await app.p.evaluate(() => [app.c.mascotas().map((m) => m.nombre), app.base().todos('pesos').length, app.base().papelera().length, Object.keys(app.puente.lista()).filter((n) => n.startsWith('ej-')).length]), [['Mía'], 1, 0, 0]);
});

con('lo que se escribe nunca se ejecuta', {}, async (app) => {
  const malo = '<img src=x onerror="window.malo=1">';
  await app.p.evaluate((m) => app.base().transaccion((tx) => { const x = tx.insertar('mascotas', { nombre: '"><b>x</b>', especie: 'perro', cuidado: m, alergias: m }); tx.insertar('contactos', { nombre: m, rol: 'cabecera', numero: '0990000000' }); tx.insertar('recuerdos', { mascotas: [x.id], fecha: '2026-12-22', texto: m }); }), malo);
  for (const p of ['hoy', 'ficha', 'emergencia', 'recuerdos', 'contactos', 'hoja']) { await app.ir(p); assert.equal(await app.p.evaluate(() => window.malo), undefined, p); }
  assert.equal(await app.p.locator('#pantalla img[src=x]').count(), 0);
});

con('con el candado puesto, la emergencia abre y lo demás no', { ejemplo: true }, async (app) => {
  await app.ir('ajustes'); await app.toca('Candado con huella'); await app.recarga();
  await app.ve('Abrir'); await app.ir('ficha'); await app.ve('Abrir');
  await app.toca('Emergencia'); await app.accion('ir|que'); await app.toca('No responde'); await app.ve('Paso 1');
  await app.ir('hoy'); await app.toca('Abrir'); await app.ve('Hoy, martes 22');
});

con('se lee y se toca bien: contraste, tamaños y nada fuera de la pantalla', { ejemplo: true }, async (app) => {
  const pantallas = [['hoy'], ['ficha'], ['emergencia'], ['que', { m: 'ej-luna' }], ['guia', { m: 'ej-luna', s: 'mordieron' }], ['guia', { m: 'ej-luna', s: 'mordieron', camino: ['grave', 'presiona'] }], ['guia', { m: 'ej-milo', s: 'toxico', camino: ['quita', 'peligro', 'ya'] }], ['guia', { m: 'ej-luna', s: 'mordieron', camino: ['grave', 'presiona', 'paro', 'lava', 'abriga', 'hoy'] }], ['chocolate', { m: 'ej-luna', tipo: 'n70', gramos: 50 }], ['receta', { id: 'ej-receta' }], ['recetas'], ['recetaForma'], ['documentos'], ['documento', { id: 'ej-rabia' }], ['documentoForma'], ['herida', { id: 'ej-herida' }], ['senales', {}], ['recuerdos'], ['recuerdos', { linea: true }], ['cursos'], ['leccion', { id: 'perro-rcp' }], ['ajustes'], ['alarmas'], ['respaldo'], ['peso'], ['nunca'], ['cuidados'], ['contactos'], ['contacto', { nuevo: true }], ['mascota', { nueva: true }], ['hoja'], ['papelera'], ['fuentes'], ['visitas'], ['visita', { id: 'ej-visita' }]];
  for (const [p, d] of pantallas) {
    await app.ir(p, d ?? {});
    await app.p.waitForTimeout(230);
    const f = await revisarPantalla(app, ['que', 'guia', 'emergencia', 'chocolate'].includes(p));
    assert.deepEqual(f, [], `${p} ${JSON.stringify(d ?? '')}`);
  }
});

con('con mil fotos guardadas, abre en menos de dos segundos', { ejemplo: true }, async (app) => {
  await app.p.evaluate(async () => {
    const b = app.base(), foto = await app.puente.bytes('ej-copo_m.jpg');
    b.transaccion((tx) => { for (let i = 0; i < 1000; i++) tx.insertar('recuerdos', { id: `r${i}`, mascotas: ['ej-luna'], fecha: `20${String(10 + (i % 16)).padStart(2, '0')}-0${1 + (i % 9)}-1${i % 9}`, texto: `Recuerdo ${i}`, fotos: [`f${i}.jpg`] }); });
    for (let i = 0; i < 1000; i++) await app.puente.guardarArchivo(`f${i}.jpg`, foto);
  });
  await app.p.waitForTimeout(500);
  const t = Date.now(); await app.recarga(); await app.ve('Hoy, martes 22'); const abre = Date.now() - t;
  assert.ok(abre < 2000, `${abre} ms`);
  const t2 = Date.now(); await app.accion('pestana|recuerdos'); await app.p.locator('.recuerdo').first().waitFor(); assert.ok(Date.now() - t2 < 1000);
  assert.ok(await app.p.locator('.recuerdo').count() < 60);
  await app.p.evaluate(async () => { const m = document.querySelector('#pantalla'); for (let i = 0; i < 6; i++) { m.scrollTop = m.scrollHeight; await new Promise((r) => setTimeout(r, 120)); } });
  assert.ok(await app.p.locator('.recuerdo').count() > 60);
});
