/** Medicinas: la receta del veterinario, la dosis con su peso y las tomas. */
import { HORA, MINUTO, aFecha, aInstante, fechaCorta, fechaLarga, hace, hora } from '../../nucleo/js/fechas.js';
import { momento, recetaActiva, tomasEntre, totalTomas, ultimaToma } from '../../nucleo/js/tomas.js';
import { aMilesimas, contar, decimal, peso as escribirPeso } from '../../nucleo/js/numeros.js';
import { cabecera, campo, fichas, marcar, texto, vacio } from '../../nucleo/js/marco.js';
import { ErrorDeDatos } from '../../nucleo/js/base.js';
import { escanear } from '../../nucleo/js/camara.js';
import { a, actual, c, cara, conArticulo, fechaClara, h, ic, marco, puente } from '../comun.js';
import { QUE_FALTA, enMl, jeringaPara } from '../reglas/dosis.js';
import { abrirPapel, papelesNuevos, tira } from '../../nucleo/js/pantallas/papeles.js';
import { archivos, base, guardar } from '../datos.js';

const con = (t) => (t ? t.trim() : '') || undefined;
const mg = (ug) => decimal(ug / 1000, 3);
export const cada = (r) => (r.cadaHoras % 24 === 0 ? (r.cadaHoras === 24 ? 'Cada día' : `Cada ${r.cadaHoras / 24} días`) : `Cada ${r.cadaHoras} horas`);
const quienReceto = (r) => r.quien || (r.contacto && base.uno('contactos', r.contacto)?.nombre) || '';

/** La jeringa con la dosis cargada, a escala. */
export function jeringa(cent) {
  const m = jeringaPara(cent), veces = Math.ceil(cent / m), v = cent / veces, x0 = 62, L = 220, x = x0 + (L * v) / m, n = m === 100 ? 10 : m === 300 ? 30 : m === 500 ? 25 : 20, cadaN = { 100: 2, 300: 10, 500: 5, 1000: 4, 2000: 4 }[m];
  return h`<svg class="jeringa" viewBox="0 0 376 122" role="img" aria-label="Jeringa de ${m / 100} ml con ${enMl(v)}"><rect x="${x0}" y="60" width="${x - x0}" height="40" fill="#DCEF2E"/><rect x="${x0 - 3}" y="60" width="${L + 9}" height="40" rx="5" fill="none" stroke="#000" stroke-width="3"/><path d="M${x0 - 3} 73H42V76H14V84H42V87H${x0 - 3}" fill="#fff" stroke="#000" stroke-width="3" stroke-linejoin="round"/><rect x="${x}" y="62.5" width="12" height="35"/><rect x="${x + 12}" y="75" width="${352 - x - 12}" height="10" fill="#fff" stroke="#000" stroke-width="3"/><rect x="350" y="58" width="11" height="44" rx="4"/><path d="M${x0 + L + 6} 50v60" stroke="#000" stroke-width="6" stroke-linecap="round"/>
    ${Array.from({ length: n + 1 }, (_, i) => { const X = x0 + (L * i) / n, g = i % cadaN === 0; return h`<line x1="${X.toFixed(1)}" x2="${X.toFixed(1)}" y1="${g ? 39 : 50}" y2="59" stroke="#000" stroke-width="${g ? 2 : 1.1}"/>${g && h`<text x="${X}" y="31" text-anchor="middle">${decimal((m * i) / n / 100, 1)}</text>`}`; })}</svg>${veces > 1 ? h`<p class="gris">En ${veces} jeringas iguales de ${enMl(v)}.</p>` : m === 100 ? h`<p class="gris">Usa una jeringa de 1 ml, que tiene marcas más finas.</p>` : ''}`;
}

export const pantallasRecetas = {
  recetas: {
    sinBarra: true,
    pinta() {
      const m = actual(), l = c.recetas(m.id), act = l.filter((r) => recetaActiva(r, c.ahora())), viejas = l.filter((r) => !act.includes(r));
      const uno = (r) => { const d = c.dosis(r), fin = ultimaToma(r); return h`<button class="fil" data-a="${a('receta', { id: r.id })}"><span class="ico ${act.includes(r) && 'm'}">${ic('pill', 26)}</span><span class="d"><b>${r.nombre}${d.texto && `, ${d.texto}`}</b><small>${cada(r)}${r.suspendida ? `. Suspendida el ${fechaCorta(aFecha(r.suspendida))}` : fin ? `. ${act.includes(r) ? 'Hasta el' : 'Terminó el'} ${fechaCorta(aFecha(fin))}` : '. Sin fecha final'}</small></span>${ic('caret-right:b', 19)}</button>`; };
      return h`${cabecera('Medicinas', { derecha: h`<button class="bt c m" data-a="${a('recetaForma')}">${ic('plus:b', 19)}Receta</button>` })}<div class="px">${l.length ? act.map(uno) : vacio('pill', 'Ninguna medicina', 'Copia la receta de tu veterinario una vez. La app hace la cuenta con su peso y suena a la hora.')}${viejas.length > 0 && h`<h2 class="hs">Anteriores</h2>${viejas.map(uno)}`}</div>`;
    },
  },

  receta: {
    sinBarra: true,
    pinta({ id }) {
      const r = base.uno('tratamientos', id);
      if (!r) return h`${cabecera('Receta')}${vacio('pill', 'Ya no está', 'La borraste, o está en la papelera.')}`;
      const m = c.mascota(r.mascota), d = c.dosis(r), p = c.peso(m.id), activa = recetaActiva(r, c.ahora()), resp = c.respuestas(r), total = totalTomas(r), t = c.ahora();
      const hoyT = c.tomasDeHoy(m.id).filter((x) => x.receta.id === id && !x.toma), toca = hoyT[0], dadas = [...resp.values()].filter((x) => x.estado === 'dada').length, sig = tomasEntre(r, t, t + 40 * 864e5).find((x) => !resp.has(x.n));
      const falta = d.faltan.filter((x) => x !== 'terminada'), f = (k, v) => h`<div class="fil baja"><span class="d">${k}</span><b>${v}</b></div>`;
      return h`<header class="cab"><button class="redondo" data-a="volver" aria-label="Volver">${ic('arrow-left:b', 24)}</button>${cara(m, 42)}<h1>${r.nombre}</h1><button class="redondo" data-a="${a('recetaForma', { id })}" aria-label="Editar">${ic('pencil-simple', 24)}</button></header><div class="px">
        <p class="gris">${quienReceto(r) ? `Recetado por ${conArticulo(quienReceto(r))}` : 'Receta'}${r.recetada ? ` el ${fechaClara(r.recetada)}` : ''}</p>
        ${d.texto ? h`<div class="enorme">${d.texto}</div>${d.centesimas ? jeringa(d.centesimas) : ''}` : falta.length ? h`<div class="nota alerta">${ic(falta[0].startsWith('peso') ? 'scales' : 'warning-circle', 28)}<div><b>Así no puedo calcular la dosis</b>${falta.map((x) => h`${QUE_FALTA[x]}.<br>`)}${falta.some((x) => x.startsWith('peso')) ? h`<button class="bt c" data-a="pesar">Anotar su peso</button>` : h`<button class="bt c" data-a="${a('recetaForma', { id })}">Completar la receta</button>`}</div></div>` : ''}
        ${r.modo === 'peso' ? h`${f('La receta', r.ugKg ? `${mg(r.ugKg)} mg por kilo` : 'Falta')}${f(p ? `${m.nombre}, ${hace(p.fecha, c.hoy())}` : m.nombre, p ? escribirPeso(p.gramos) : 'Falta')}${f('El frasco', r.ugMl ? `${mg(r.ugMl)} mg por ml` : 'Falta')}${d.exacta && h`<p class="cuenta">${mg(r.ugKg)} × ${decimal(p.gramos / 1000, 3)} ÷ ${mg(r.ugMl)} = ${d.exacta} ml</p>`}` : ''}
        ${f(cada(r), total ? (total === 1 ? 'Una sola toma' : `${dadas} de ${total} dadas`) : `${dadas} dadas`)}${r.indicacion && f('Cómo darla', r.indicacion)}${!activa ? f(r.suspendida ? 'Suspendida' : 'Terminó', fechaLarga(aFecha(r.suspendida ?? ultimaToma(r)))) : ultimaToma(r) ? f('La última', `${fechaCorta(aFecha(ultimaToma(r)))}, ${hora(ultimaToma(r))}`) : ''}
        ${activa && toca && (d.texto || r.modo === 'fija') ? h`<button class="bt f alto" data-a="dada|${id}|${toca.n}">${ic('check:b', 23)}Dada, la de las ${hora(toca.cuando)}</button>` : activa && sig ? h`<p class="gris sigue">La próxima, ${hace(aFecha(sig.cuando), c.hoy())} a las ${hora(sig.cuando)}.</p>` : ''}
        ${r.archivos?.length ? h`<h2 class="hs">La receta en papel</h2>${tira(r.archivos, `verReceta|${id}`, archivos)}` : ''}
        ${activa ? h`<div class="par arriba"><button class="bt b" data-a="alarmaReceta|${id}">${ic(r.sinAlarma ? 'bell-slash' : 'bell-ringing', 21)}${r.sinAlarma ? 'Sin alarma' : 'Con alarma'}</button><button class="bt b" data-a="suspender|${id}">${ic('hand-palm', 21)}Suspender</button></div>` : ''}
        ${historia(r, resp)}
        <button class="enlace rojo" data-a="borrarReceta|${id}">${ic('trash', 20)}Borrar la receta</button></div>`;
    },
  },

  recetaForma: {
    sinBarra: true,
    pinta({ id, visita }) {
      const r = id ? base.uno('tratamientos', id) : {}, m = actual(), vets = c.veterinarios(m.id), v = visita && base.uno('visitas', visita), hayTomas = id && c.respuestas(r).size > 0;
      const prox = new Date(Math.ceil((c.ahora() + 5 * MINUTO) / HORA) * HORA), ini = r.inicio ?? prox.getTime(), cada_ = r.cadaHoras ?? 12, dias = r.dias ?? (id ? 'siempre' : 7);
      return h`${cabecera(id ? 'Editar receta' : `Receta de ${m.nombre}`)}<form data-f="receta">
        ${campo('nombre', '¿Qué medicina es?', texto('nombre', r.nombre, { maximo: 60, pista: 'Como dice el frasco' }))}
        ${campo('modo', '¿Cómo viene la dosis?', fichas('modo', [['peso', 'Por kilo de peso'], ['fija', 'Ya viene escrita']], r.modo ?? 'peso'), { ayuda: 'La dosis la pone tu veterinario. La app solo hace la cuenta.' })}
        ${campo('mgKg', 'Miligramos por kilo', texto('mgKg', r.ugKg && mg(r.ugKg), { modo: 'decimal', unidad: 'mg / kg', maximo: 10, pista: '10' }), { si: 'modo=peso' })}
        <div data-si="modo=peso">${campo('frasco', 'El frasco dice', h`<div class="en-linea">${texto('mg', r.ugMl && mg(r.ugMl), { modo: 'decimal', unidad: 'mg', maximo: 10, pista: '50' })}<span>en</span>${texto('ml', '1', { modo: 'decimal', unidad: 'ml', maximo: 6 })}</div>`, { ayuda: 'Por ejemplo, «250 mg en 5 ml». Si no lo tienes a mano, déjalo vacío: la app te lo va a pedir.' })}</div>
        ${campo('fija', '¿Cuánto?', texto('fija', r.fija, { maximo: 60, pista: '1 tableta, 3 gotas, 2,5 ml' }), { si: 'modo=fija' })}
        ${campo('cada', '¿Cada cuánto?', fichas('cada', [[6, '6 horas'], [8, '8 horas'], [12, '12 horas'], [24, 'Cada día'], ['otro', 'Otro']], [6, 8, 12, 24].includes(cada_) ? cada_ : 'otro'))}
        ${campo('cadaOtro', 'Cada', texto('cadaOtro', [6, 8, 12, 24].includes(cada_) ? '' : String(cada_), { modo: 'numeric', unidad: 'horas', maximo: 4 }), { si: 'cada=otro' })}
        ${campo('dias', '¿Cuántos días?', fichas('dias', [[1, 'Una vez'], [5, '5'], [7, '7'], [10, '10'], [14, '14'], ['otro', 'Otro'], ['siempre', 'Siempre']], dias === 'siempre' || [5, 7, 10, 14].includes(dias) ? dias : dias === 1 && cada_ === 24 ? 1 : 'otro'))}
        ${campo('diasOtro', 'Días', texto('diasOtro', [5, 7, 10, 14, 'siempre'].includes(dias) ? '' : String(dias), { modo: 'numeric', unidad: 'días', maximo: 3 }), { si: 'dias=otro' })}
        ${hayTomas ? h`<p class="ayuda campo">Ya hay tomas anotadas, así que la primera no se mueve: fue el ${fechaCorta(aFecha(ini))} a las ${hora(ini)}. Para cambiar de hora, suspende esta y crea otra.</p>` : h`<div class="dos">${campo('dia', 'Primera dosis', texto('dia', aFecha(ini), { tipo: 'date' }))}${campo('hora', 'Hora', texto('hora', hora(ini).padStart(5, '0'), { tipo: 'time' }))}</div>`}
        ${campo('indicacion', 'Cómo darla', texto('indicacion', r.indicacion, { maximo: 200, pista: 'Con comida' }), { opcional: true })}
        ${campo('contacto', '¿Quién la recetó?', h`${vets.length > 0 && fichas('contacto', [...vets.map((x) => [x.id, x.nombre]), ['', 'Otro']], r.contacto ?? v?.contacto ?? (id ? '' : vets[0].id))}`)}
        ${campo('quien', vets.length ? 'Nombre' : 'Nombre del veterinario', texto('quien', r.quien, { maximo: 60, pista: 'Dra. Vera' }), { si: vets.length ? 'contacto=' : '' })}
        ${campo('recetada', 'Fecha de la receta', texto('recetada', r.recetada ?? v?.fecha ?? c.hoy(), { tipo: 'date' }))}
        ${campo('nota', 'Foto de la receta', h`<button type="button" class="bt b" data-a="fotoReceta">${ic('scan:b', 21)}Escanear</button><span class="gris" id="van-hojas"></span>`, { opcional: true })}
        <button class="bt f" type="submit">Guardar y poner alarmas</button></form>`;
    },
  },
};

function historia(r, resp) {
  const l = [...resp.values()].sort((x, y) => y.n - x.n), viejas = tomasEntre(r, r.creado, c.ahora() - 6 * HORA).filter((x) => !resp.has(x.n)).slice(-12).map((x) => ({ n: x.n, cuando: x.cuando, sin: true }));
  const todo = [...l.map((x) => ({ n: x.n, x })), ...viejas].sort((x, y) => y.n - x.n).slice(0, 40);
  return todo.length ? h`<h2 class="hs">Lo que se le dio</h2>${todo.map(({ n, x, sin }) => h`<button class="fil baja" data-a="toma|${r.id}|${n}"><span class="d">${fechaCorta(aFecha(momento(r, n)))}, ${hora(momento(r, n))}<small>${sin ? 'Sin respuesta' : x.estado === 'dada' ? `Dada a las ${hora(x.cuando)}${x.cantidad ? `, ${x.cantidad}` : ''}` : `No se dio: ${x.motivo.toLowerCase()}`}</small></span>${ic(sin ? 'question:b' : x.estado === 'dada' ? 'check:b' : 'x:b', 20)}</button>`)}` : '';
}

const hojasReceta = papelesNuevos(archivos);
export const accionesRecetas = {
  async fotoReceta() {
    const r = await escanear({ titulo: 'La receta' });
    if (!r?.hojas.length) return;
    hojasReceta.poner(r);
    document.querySelector('#van-hojas').textContent = contar(r.hojas.length, 'hoja lista', 'hojas listas');
  },

  async receta(f, form) {
    const { d } = marco.actual(), modo = f.get('modo'), falla = (m, k) => marcar(form, new ErrorDeDatos(m, 'tratamientos', k));
    const mgKg = aMilesimas(f.get('mgKg')), mgF = aMilesimas(f.get('mg')), mlF = aMilesimas(f.get('ml')) ?? 1000, cadaH = f.get('cada') === 'otro' ? Number(f.get('cadaOtro')) : Number(f.get('cada'));
    let dias = f.get('dias') === 'siempre' ? undefined : f.get('dias') === 'otro' ? Number(f.get('diasOtro')) : Number(f.get('dias'));
    if (!con(f.get('nombre'))) return falla('Escribe el nombre', 'nombre');
    if (modo === 'peso' && !mgKg) return falla('Copia los miligramos por kilo de la receta', 'mgKg');
    if (modo === 'peso' && con(f.get('mg')) && (!mgF || !mlF)) return falla('Escribe solo números', 'frasco');
    if (modo === 'fija' && !con(f.get('fija'))) return falla('Escribe cuánto se le da', 'fija');
    if (!Number.isInteger(cadaH) || cadaH < 1 || cadaH > 1440) return falla('Escribe cada cuántas horas', 'cadaOtro');
    if (dias !== undefined && (!Number.isInteger(dias) || dias < 1 || dias > 365)) return falla('Escribe entre 1 y 365 días', 'diasOtro');
    const una = f.get('dias') === '1', contacto = f.get('contacto') || undefined;
    if (!contacto && !con(f.get('quien'))) return falla('Escribe quién la recetó', 'quien');
    if (una) dias = Math.max(1, Math.ceil(cadaH / 24));
    const campos = {
      nombre: con(f.get('nombre')), modo, ugKg: modo === 'peso' ? mgKg : undefined, ugMl: modo === 'peso' && mgF ? Math.round((mgF * 1000) / mlF) : undefined, fija: modo === 'fija' ? con(f.get('fija')) : undefined,
      cadaHoras: una ? 24 * dias : cadaH, dias, indicacion: con(f.get('indicacion')), contacto, quien: contacto ? undefined : con(f.get('quien')), recetada: f.get('recetada') || undefined,
    };
    if (f.get('dia')) { const [hh, mm] = f.get('hora').split(':').map(Number); campos.inicio = aInstante(f.get('dia'), hh, mm); }
    const mas = await hojasReceta.guardar();
    const r = guardar((tx) => (d.id ? tx.cambiar('tratamientos', d.id, { ...campos, archivos: [...(tx.uno('tratamientos', d.id).archivos ?? []), ...mas] }) : tx.insertar('tratamientos', { mascota: actual().id, ...campos, archivos: mas })));
    if (d.id) marco.volver(); else marco.ir('receta', { id: r.id }, { cambia: true });
    if (!r.sinAlarma && puente.faltantes().includes('avisos')) marco.ir('alarmas', { sigue: true });
  },
  alarmaReceta(id) { guardar((tx) => tx.cambiar('tratamientos', id, { sinAlarma: !tx.uno('tratamientos', id).sinAlarma || undefined })); marco.pintar(); },
  async suspender(id) {
    if (!(await marco.confirmar({ titulo: '¿Suspender esta medicina?', texto: 'Se apagan sus alarmas. No la cortes por tu cuenta: un antibiótico a medias puede hacer que la infección vuelva.', si: 'La suspendió el veterinario' }))) return;
    guardar((tx) => tx.cambiar('tratamientos', id, { suspendida: c.ahora(), motivo: 'La suspendió el veterinario' }));
    marco.pintar();
  },
  verReceta: (id, i) => abrirPapel(base.uno('tratamientos', id).archivos, Number(i), archivos),
  async borrarReceta(id) {
    if (!(await marco.confirmar({ titulo: '¿Borrar la receta?', texto: 'Se borran también sus tomas y sus alarmas. Queda 90 días en la papelera.', si: 'Borrar', peligro: true }))) return;
    guardar((tx) => tx.borrar('tratamientos', id)); marco.volver();
  },
};
