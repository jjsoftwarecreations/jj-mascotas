/** Recuerdos: una foto grande tras otra, y toda su vida en una línea. */
import { fechaCorta, fechaLarga } from '../../nucleo/js/fechas.js';
import { cabecera, campo, fichas, marcar, parrafo, texto, vacio } from '../../nucleo/js/marco.js';
import { ErrorDeDatos } from '../../nucleo/js/base.js';
import { tomarFoto } from '../../nucleo/js/camara.js';
import { a, actual, c, cara, h, ic, marco, puente } from '../comun.js';
import { base, guardar, guardarFoto, url, urlChica } from '../datos.js';
import { verFoto } from './ficha.js';

const con = (t) => (t ? t.trim() : '') || undefined;
const DE = [['', 'Todo'], ['recuerdos', 'Recuerdos'], ['visitas', 'Visitas'], ['documentos', 'Documentos'], ['medicinas', 'Medicinas'], ['heridas', 'Heridas']];
const POR_VEZ = 12;
let fotos = [];
export const conFotos = (l) => { fotos = l; };

const quienes = (r) => r.mascotas.map((id) => c.mascota(id)).filter(Boolean);
const caras = (l) => h`<span class="caras">${l.map((m) => cara(m, 40))}</span>`;
const nombres = (l) => l.map((m) => m.nombre).join(' y ').replace(/ y (?=.* y )/g, ', ');

const entrada = (r) => { const q = quienes(r); return h`<article class="recuerdo"><header>${caras(q)}<div><b>${nombres(q)}</b><small>${fechaLarga(r.fecha)}</small></div><button class="redondo" data-a="masRecuerdo|${r.id}" aria-label="Opciones">${ic('dots-three:b', 26)}</button></header>${r.fotos?.length ? h`<div class="fotos ${r.fotos.length > 1 && 'varias'}">${r.fotos.map((n, i) => h`<button data-a="verRecuerdo|${r.id}|${i}"><img src="${url(n)}" alt="${r.texto || 'Foto'}" loading="lazy" decoding="async"></button>`)}</div>` : ''}${r.texto && h`<p>${r.texto}</p>`}</article>`; };

export const pantallasRecuerdos = {
  recuerdos: {
    pinta(d) {
      const m = actual(), varias = c.mascotas().length > 1, solo = d.solo ? m?.id : null, l = c.recuerdos(solo);
      const arriba = h`<header class="cab raiz"><h1>Recuerdos</h1><button class="bt c m" data-a="nuevoRecuerdo">${ic('camera', 20)}Foto</button></header>
        <div class="fila-chs"><button class="chp ${!d.linea && !d.solo && 'on'}" data-a="modoRecuerdos|todos"><span>${varias ? 'De todos' : 'Fotos'}</span></button>${varias && m && h`<button class="chp ${!d.linea && d.solo && 'on'}" data-a="modoRecuerdos|solo"><span>De ${m.nombre}</span></button>`}${m && h`<button class="chp ${d.linea && 'on'}" data-a="modoRecuerdos|linea"><span>${ic('path', 19)}Toda su vida</span></button>`}</div>`;
      if (d.linea && m) {
        const x = c.linea(m.id, d.que);
        let anio = '';
        return h`${arriba}<div class="fila-chs">${DE.map(([k, t]) => h`<button class="chp ${(d.que ?? '') === k && 'on'}" data-a="queLinea|${k}"><span>${t}</span></button>`)}</div><div class="linea">${x.length ? x.map((e) => { const y = e.fecha.slice(0, 4), sale = y !== anio; anio = y; return h`${sale && h`<h2>${y}</h2>`}<button data-a="${a(...e.ir)}"><span class="cuando">${fechaCorta(e.fecha)}</span><i>${ic(e.icono, 19)}</i><span class="d"><b>${e.titulo}</b>${e.detalle && h`<small>${e.detalle}</small>`}</span>${e.foto && h`<img src="${urlChica(e.foto)}" alt="" loading="lazy">`}</button>`; }) : vacio('path', 'Todavía nada', `Aquí se va armando la historia de ${m.nombre}.`)}</div>`;
      }
      if (!l.length) return h`${arriba}${vacio('images', 'Lo bueno también se guarda', 'Una foto, la fecha y una línea. Solo para ti.', h`<button class="bt m" data-a="nuevoRecuerdo">Guardar el primero</button>`)}`;
      const van = d.van ?? POR_VEZ;
      return h`${arriba}${l.slice(0, van).map(entrada)}${l.length > van && h`<div class="hay-mas" data-hay></div>`}`;
    },
    /** Va cargando de a pocos: mil fotos juntas no caben en la memoria. */
    lista(m, d) {
      const e = m.querySelector('[data-hay]');
      if (!e) return undefined;
      const o = new IntersectionObserver(([x]) => { if (!x.isIntersecting) return; o.disconnect(); const l = c.recuerdos(d.solo ? actual().id : null), de = d.van ?? POR_VEZ; d.van = de + POR_VEZ; e.insertAdjacentHTML('beforebegin', h`${l.slice(de, d.van).map(entrada)}`.html); if (l.length > d.van) o.observe(e); else e.remove(); }, { root: m, rootMargin: '900px' });
      o.observe(e);
      return () => o.disconnect();
    },
  },

  recuerdo: { sinBarra: true, pinta({ id }) { const r = base.uno('recuerdos', id); return h`${cabecera('Recuerdo')}${r ? entrada(r) : vacio('images', 'Ya no está', 'Lo borraste, o está en la papelera.')}`; } },

  recuerdoForma: {
    sinBarra: true,
    pinta({ id }) {
      const r = id ? base.uno('recuerdos', id) : {}, ms = c.mascotas();
      return h`${cabecera(id ? 'Editar' : 'Nuevo recuerdo')}<form data-f="recuerdo">
        <div class="tira">${(r.fotos ?? []).map((n) => h`<img src="${urlChica(n)}" alt="">`)}${fotos.map((b) => h`<img src="${URL.createObjectURL(b)}" alt="Foto nueva">`)}<button type="button" class="es-pdf" data-a="otraFoto">${ic('plus:b', 30)}Foto</button></div>
        ${campo('texto', 'Una línea', parrafo('texto', r.texto, 'Primera vez que vio el mar'), { opcional: true })}
        ${ms.length > 1 && campo('mascotas', '¿De quién es?', fichas('mascotas', ms.map((m) => [m.id, m.nombre]), r.mascotas ?? [actual().id], { varias: true }))}
        ${campo('fecha', 'Fecha', texto('fecha', r.fecha ?? c.hoy(), { tipo: 'date' }))}<button class="bt f" type="submit">Guardar</button></form>`;
    },
  },
};

export const accionesRecuerdos = {
  modoRecuerdos: (k) => { marco.actual().y = 0; marco.cambiar({ linea: k === 'linea', solo: k === 'solo', van: undefined, que: undefined }); },
  queLinea: (k) => marco.cambiar({ que: k || undefined }),
  async nuevoRecuerdo() {
    if (!c.mascotas().length) return marco.avisar('Primero agrega a tu mascota');
    const l = await tomarFoto({ titulo: 'Recuerdo', varios: true });
    if (!l) return;
    fotos = l;
    marco.ir('recuerdoForma');
  },
  async otraFoto() {
    const f = Object.fromEntries(new FormData(document.querySelector('form'))), l = await tomarFoto({ titulo: 'Recuerdo', varios: true });
    if (!l) return;
    fotos = [...fotos, ...l].slice(0, 20);
    marco.pintar();
    document.querySelector('[name=texto]').value = f.texto;
    document.querySelector('[name=fecha]').value = f.fecha;
  },
  async recuerdo(f, form) {
    const { d } = marco.actual(), ms = f.getAll('mascotas'), mascotas = ms.length || c.mascotas().length > 1 ? ms : [actual().id], r = d.id && base.uno('recuerdos', d.id), t = con(f.get('texto'));
    if (!mascotas.length) return marcar(form, new ErrorDeDatos('Elige de quién es', 'recuerdos', 'mascotas'));
    if (!f.get('fecha')) return marcar(form, new ErrorDeDatos('Falta la fecha', 'recuerdos', 'fecha'));
    if (!t && !fotos.length && !r?.fotos?.length) return marcar(form, new ErrorDeDatos('Pon una foto o unas palabras', 'recuerdos', 'texto'));
    const mas = [];
    for (const b of fotos) mas.push(await guardarFoto(b));
    fotos = [];
    guardar((tx) => { const x = { mascotas, fecha: f.get('fecha'), texto: t, fotos: [...(r?.fotos ?? []), ...mas] }; return r ? tx.cambiar('recuerdos', r.id, x) : tx.insertar('recuerdos', x); });
    if (r) return marco.volver();
    marco.ir('recuerdos', {}, { limpio: true });
  },
  verRecuerdo: (id, i) => verFoto(base.uno('recuerdos', id).fotos, Number(i)),
  async masRecuerdo(id) {
    const r = base.uno('recuerdos', id), q = await marco.elegir(fechaLarga(r.fecha), [r.fotos?.length && ['compartir', 'share-network', r.fotos.length > 1 ? 'Compartir la primera foto' : 'Compartir la foto'], ['editar', 'pencil-simple', 'Editar'], ['borrar', 'trash', 'Borrar']]);
    if (q === 'compartir') await puente.compartir({ nombre: 'recuerdo.jpg', tipo: 'image/jpeg', bytes: await puente.bytes(r.fotos[0]), texto: r.texto ?? '' });
    if (q === 'editar') { fotos = []; marco.ir('recuerdoForma', { id }); }
    if (q === 'borrar') { guardar((tx) => tx.borrar('recuerdos', id)); if (marco.actual().p === 'recuerdo') marco.volver(); else marco.pintar(); marco.avisar('Está en la papelera', { boton: 'Deshacer', hacer: () => { guardar((tx) => tx.restaurar('recuerdos', id)); marco.pintar(); } }); }
  },
};
