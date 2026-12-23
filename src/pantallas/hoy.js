/** «Hoy»: qué toca, a quién y qué se acerca. */
import { aInstante, diasEntre, fechaCorta, hora, hoyLargo } from '../../nucleo/js/fechas.js';
import { a, actual, c, cara, elegir, fondo, h, ic, marco, ok, puente, resumen } from '../comun.js';
import { ESPECIES } from '../reglas/especies.js';
import { MOTIVOS } from '../consultas.js';
import { ajustar, guardar } from '../datos.js';
import { vacio, cabecera, campo, texto } from '../../nucleo/js/marco.js';

const circulos = (m) => h`<div class="cir">${c.mascotas().map((x) => h`<button class="${x.id === m?.id && 'on'}" data-a="elegir|${x.id}">${cara(x, 70)}<span>${x.nombre}</span></button>`)}<button data-a="${a('mascota', { nueva: true })}"><i class="cara g" style="width:70px;height:70px">${ic('plus:b', 26)}</i><span>Agregar</span></button></div>`;

/** Una toma en la lista: la hora, qué es y el botón. */
export function filaToma(x) {
  const d = c.dosis(x.receta), nombre = [x.receta.nombre, x.toma?.cantidad ?? d.texto].filter(Boolean).join(', '), hecha = x.estado === 'dada', no = x.estado === 'omitida', ayer = x.cuando < aInstante(c.hoy());
  const detalle = hecha ? `Dada a las ${hora(x.toma.cuando)}` : no ? `No se dio: ${x.toma.motivo.toLowerCase()}` : !d.texto && x.receta.modo === 'peso' ? (d.faltan.some((f) => f.startsWith('peso')) ? 'Actualiza su peso para calcular la dosis' : 'Abre la receta') : x.ultima ? (x.de > 1 ? `La última de ${x.de}` : 'Una sola vez') : x.de ? `${x.n + 1} de ${x.de}` : x.receta.indicacion;
  return h`<div class="fil"><button class="cuerpo" data-a="toma|${x.receta.id}|${x.n}"><span class="h ${(hecha || no) && 'gris'}">${ayer && h`<small>Ayer</small>`}${hora(x.cuando)}</span><span class="d">${hecha || no ? nombre : h`<b>${nombre}</b>`}${detalle && h`<small>${detalle}</small>`}</span></button>${hecha ? ok() : no ? h`<span class="ok no-dada">${ic('minus:b', 20)}</span>` : h`<button class="bt c" data-a="dada|${x.receta.id}|${x.n}">Dada</button>`}</div>`;
}

function avisosDeAlarma() {
  const conAlarma = c.mascotas().some((x) => c.activas(x.id).some((r) => !r.sinAlarma)), faltan = conAlarma ? puente.faltantes() : [], tarde = JSON.parse(c.ajuste('tarde') ?? '[]');
  if (faltan.length) return h`<div class="nota alerta">${ic('bell-slash', 27)}<div><b>Las alarmas pueden no sonar</b>Le falta un permiso al teléfono.<br><button class="bt c" data-a="${a('alarmas')}">Arreglarlo</button></div></div>`;
  if (tarde.length) { const u = tarde.at(-1); return h`<div class="nota alerta">${ic('bell-slash', 27)}<div><b>${u.real ? `Una alarma sonó ${Math.round((u.real - u.cuando) / 60000)} minutos tarde` : 'Una alarma no sonó'}</b>Era la de las ${hora(u.cuando)}. Puede ser que el teléfono estuviera apagado, o que tenga dormida la app.<br><button class="bt c" data-a="${a('alarmas')}">Revisar</button> <button class="enlace" data-a="entendido">Entendido</button></div></div>`; }
  return '';
}

export const pantallasHoy = {
  hoy: {
    pinta() {
      const m = actual(), hoy = c.hoy();
      const arriba = h`<button class="redondo tuerca" data-a="${a('ajustes')}" aria-label="Ajustes">${ic('gear-six:r', 27)}</button>`;
      if (!m) return h`${circulos()}<div class="con-tuerca">${arriba}</div>${vacio('paw-print', 'Aquí va tu mascota', 'Agrega la primera y toda la app pasa a ser suya.', h`<button class="bt m" data-a="${a('mascota', { nueva: true })}">Agregar mascota</button>`)}`;
      const tomas = c.tomasDeHoy(m.id), fotos = c.fotosPendientes(m.id), pronto = c.pronto(m.id), otras = c.mascotas().filter((x) => x.id !== m.id).map((x) => [x, c.tomasDeHoy(x.id).filter((t) => t.estado !== 'dada' && t.estado !== 'omitida').length + c.fotosPendientes(x.id).length]).filter(([, n]) => n);
      const peso = c.pesoViejo(m.id) && (c.activas(m.id).some((r) => r.modo === 'peso') || !c.peso(m.id) || diasEntre(c.peso(m.id).fecha, hoy) > 30);
      const nada = !tomas.length && !fotos.length && !peso;
      return h`${circulos(m)}<div class="con-tuerca">${arriba}
        <button class="portada ${!m.foto && 'sin'}" ${m.foto && fondo(m.foto, true)} data-a="${a('ficha', {})}">${!m.foto && ic(ESPECIES[m.especie].icono, 120)}<span class="sombra"></span><span class="pie-foto"><b>${m.nombre}</b>${resumen(m)}</span></button></div>
        <div class="px">${avisosDeAlarma()}
        <h1 class="hh">Hoy, ${hoyLargo(hoy)}</h1>
        ${tomas.map(filaToma)}
        ${fotos.map(({ herida, fotos: f, toca }) => h`<div class="fil"><button class="cuerpo" data-a="${a('herida', { id: herida.id })}"><span class="h">${ic('camera', 31)}</span><span class="d"><b>Foto de la herida</b><small>${fotos.length > 1 ? `${herida.titulo}. ` : ''}Día ${toca.dia}${f.length ? `, ya ${f.length === 1 ? 'va una' : f.length === 2 ? 'van dos' : `van ${f.length}`}` : ''}</small></span></button><button class="bt c b" data-a="fotoHerida|${herida.id}">Tomar</button></div>`)}
        ${peso && h`<div class="fil"><button class="cuerpo" data-a="${a('peso')}"><span class="h">${ic('scales', 31)}</span><span class="d"><b>Pesa a ${m.nombre}</b><small>${c.peso(m.id) ? `Su último peso es de hace ${diasEntre(c.peso(m.id).fecha, hoy)} días` : 'De su peso dependen las dosis y varias guías'}</small></span></button><button class="bt c b" data-a="pesar">Anotar</button></div>`}
        ${nada && h`<p class="gris nada">Nada pendiente por hoy.</p>`}
        ${otras.map(([x, n]) => h`<button class="fil" data-a="elegir|${x.id}">${cara(x, 46)}<span class="d"><b>${x.nombre}</b><small>${n === 1 ? 'Tiene algo pendiente' : `Tiene ${n} pendientes`}</small></span>${ic('caret-right:b', 19)}</button>`)}
        ${pronto.length > 0 && h`<h2 class="hs">Pronto</h2>${pronto.map((x) => h`<button class="fil" data-a="${a(x.que, { id: x.id })}"><span class="h">${fechaCorta(x.fecha)}</span><span class="d">${x.titulo}<small class="${x.urge && 'rojo'}">${x.detalle}</small></span>${ic('caret-right:b', 19)}</button>`)}`}
        <h2 class="hs">Anotar algo</h2></div>
        <div class="fila-chs">${[['pill', 'Medicina', a('recetaForma')], ['certificate', 'Documento', 'nuevoDocumento'], ['bandaids', 'Herida', 'nuevaHerida'], ['stethoscope', 'Visita', a('visitaForma')], ['scales', 'Peso', 'pesar']].map(([i, t, x]) => h`<button class="chp" data-a="${x}"><span>${ic(i, 19)}${t}</span></button>`)}</div>`;
    },
  },
};

const marcar = (receta, n, campos) => guardar((tx) => {
  const ya = tx.todos('tomas', (x) => x.receta === receta && x.n === n)[0];
  if (ya) tx.cambiar('tomas', ya.id, campos); else tx.insertar('tomas', { receta, n, ...campos });
});
const receta = (id) => c.recetas(null).find((r) => r.id === id) ?? c.mascotas().flatMap((m) => c.recetas(m.id)).find((r) => r.id === id);

export const accionesHoy = {
  elegir(id) { elegir(id); marco.actual().p === 'hoy' ? marco.pintar() : marco.ir('hoy', {}, { limpio: true }); },
  entendido() { ajustar('tarde', '[]'); marco.pintar(); },

  dada(id, n) {
    const r = receta(id), d = c.dosis(r);
    if (r.modo === 'peso' && !d.texto && !d.faltan.includes('terminada')) return marco.ir('receta', { id });
    marcar(id, Number(n), { estado: 'dada', cuando: c.ahora(), cantidad: d.texto ?? undefined, motivo: undefined });
    marco.pintar();
    marco.avisar(`${r.nombre}: dada a las ${hora(c.ahora())}`, { boton: 'Deshacer', hacer: () => { guardar((tx) => { const x = tx.todos('tomas', (y) => y.receta === id && y.n === Number(n))[0]; if (x) tx.quitar('tomas', x.id); }); marco.pintar(); } });
  },

  /** Cada toma se puede corregir, y queda anotado qué decía antes. */
  async toma(id, n) {
    const r = receta(id), t = c.respuestas(r).get(Number(n)), que = await marco.elegir(r.nombre, [
      t?.estado !== 'dada' && ['dada', 'check-circle', 'Dada ahora'], ['hora', 'clock', t?.estado === 'dada' ? 'Corregir la hora' : 'Dada a otra hora'], t?.estado !== 'omitida' && ['no', 'x-circle', 'No se la di'], ['receta', 'prescription', 'Ver la receta'],
    ]);
    if (que === 'dada') return accionesHoy.dada(id, n);
    if (que === 'receta') return marco.ir('receta', { id });
    if (que === 'hora') return marco.ir('horaToma', { id, n: Number(n), hora: hora(t?.cuando ?? c.ahora()).padStart(5, '0') });
    if (que === 'no') {
      const i = await marco.elegir('¿Por qué no?', MOTIVOS.map((x, k) => [k, ['smiley-x-eyes', 'hand-palm', 'package', 'stethoscope'][k], x]));
      if (i === null) return;
      marcar(id, Number(n), { estado: 'omitida', cuando: c.ahora(), motivo: MOTIVOS[i] });
      marco.pintar();
      if (Number(i) === 3) marco.ir('receta', { id });
    }
  },
  horaToma(f) {
    const { id, n } = marco.actual().d, [hh, mm] = String(f.get('hora')).split(':').map(Number);
    let cu = aInstante(c.hoy(), hh, mm);
    if (cu > c.ahora()) cu -= 864e5;
    marcar(id, n, { estado: 'dada', cuando: cu, cantidad: c.dosis(receta(id)).texto ?? undefined, motivo: undefined });
    marco.volver();
  },
};
pantallasHoy.horaToma = { sinBarra: true, pinta: (d) => h`${cabecera('¿A qué hora?')}<form data-f="horaToma">${campo('hora', 'Se la di a las', texto('hora', d.hora, { tipo: 'time' }))}<button class="bt f" type="submit">Guardar</button></form>` };
