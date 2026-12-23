/** Heridas: la misma foto cada vez, comparar con el dedo y cinco preguntas. */
import { fechaCorta, fechaLarga } from '../../nucleo/js/fechas.js';
import { cabecera, campo, marcar, parrafo, texto, vacio } from '../../nucleo/js/marco.js';
import { ErrorDeDatos } from '../../nucleo/js/base.js';
import { pasar } from '../../nucleo/js/estados.js';
import { tomarFoto } from '../../nucleo/js/camara.js';
import { abrirImagen, aJpeg, contorno, lienzo } from '../../nucleo/js/imagen.js';
import { a, actual, c, elegir, escribir, h, ic, marco, puente } from '../comun.js';
import { DIAS, SENALES, diaDe, fechasDeFoto, malas } from '../reglas/heridas.js';
import { mensaje } from '../reglas/mensaje.js';
import { base, guardar, guardarFoto, url, urlChica } from '../datos.js';
import { verFoto } from './ficha.js';

const con = (t) => (t ? t.trim() : '') || undefined;
let primera = null;

export const pantallasHeridas = {
  heridas: {
    sinBarra: true,
    pinta() {
      const l = c.heridas(actual().id);
      return h`${cabecera('Heridas', { derecha: h`<button class="bt c m" data-a="nuevaHerida">${ic('camera', 20)}Nueva</button>` })}<div class="px">${l.length ? l.map((x) => { const f = c.fotos(x.id).at(-1); return h`<button class="fil" data-a="${a('herida', { id: x.id })}">${f ? h`<img class="mini" src="${urlChica(f.archivo)}" alt="" loading="lazy">` : h`<span class="ico">${ic('bandaids', 25)}</span>`}<span class="d"><b>${x.titulo}</b><small>${x.estado === 'sanada' ? 'Sanada' : `Día ${diaDe(x, c.hoy())}`}, desde el ${fechaCorta(x.desde)}</small></span>${ic('caret-right:b', 19)}</button>`; }) : vacio('bandaids', 'Ninguna herida', 'Si un día se lastima, tómale una foto. Las siguientes salen con el mismo encuadre, para comparar.')}</div>`;
    },
  },

  herida: {
    sinBarra: true,
    pinta(d) {
      const x = base.uno('heridas', d.id);
      if (!x) return h`${cabecera('Herida')}${vacio('bandaids', 'Ya no está', 'La borraste, o está en la papelera.')}`;
      const l = c.fotos(x.id), dia = diaDe(x, c.hoy()), sana = x.estado === 'sanada', i = Math.min(d.antes ?? 0, l.length - 1), k = Math.min(d.despues ?? l.length - 1, l.length - 1), A = l[i], B = l[k], p = d.corte ?? 50, faltan = fechasDeFoto(x).filter((f) => f.dia > (l.length ? diaDe(x, l.at(-1).fecha) : 0));
      const mal = malas(l.at(-1)?.senales), tocaHoy = !sana && !l.some((f) => f.fecha === c.hoy());
      return h`${cabecera(x.titulo, { derecha: h`<span class="gris">${sana ? 'Sanada' : `Día ${dia}`}</span>` })}
        ${l.length > 1 ? h`<div class="compara" style="--p:${p}%"><img src="${url(B.archivo)}" alt="Día ${diaDe(x, B.fecha)}"><img class="de-antes" src="${url(A.archivo)}" alt="Día ${diaDe(x, A.fecha)}"><i class="corte">${ic('arrows-horizontal:b', 26)}</i><span class="et iz">Día ${diaDe(x, A.fecha)}</span><span class="et de">Día ${diaDe(x, B.fecha)}</span><input type="range" min="0" max="100" value="${p}" aria-label="Comparar las dos fotos"></div>` : l.length ? h`<div class="compara"><img src="${url(A.archivo)}" alt="Día ${diaDe(x, A.fecha)}"><span class="et iz">Día ${diaDe(x, A.fecha)}</span></div>` : ''}
        <div class="dias" role="group" aria-label="Fotos por día">${l.map((f, n) => h`<button class="${(n === i || n === k) && 'on'}" data-a="diaHerida|${n}">Día ${diaDe(x, f.fecha)}${malas(f.senales).length > 0 && h`<i class="mala" title="Con señales"></i>`}</button>`)}${!sana && faltan.map((f) => h`<button class="falta-dia" disabled>Día ${f.dia}</button>`)}</div>
        <div class="px">${mal.length && !sana ? h`<div class="nota alerta">${ic('warning-circle', 28)}<div><b>${mal.length === 1 ? 'Hay una señal de infección' : `Hay ${mal.length} señales de infección`}</b>${mal.join(', ')}. Mándale las fotos al veterinario hoy.<br><button class="bt c" data-a="enviarHerida|${x.id}">${ic('whatsapp-logo', 20)}Enviar</button></div></div>` : ''}
        ${tocaHoy && h`<button class="bt f" data-a="fotoHerida|${x.id}">${ic('camera', 22)}Foto del día ${dia}</button>`}
        <div class="par arriba"><button class="bt b" data-a="enviarHerida|${x.id}">${ic('share-network', 21)}Enviar</button>${sana ? h`<button class="bt b" data-a="estadoHerida|${x.id}|abierta">${ic('arrow-counter-clockwise', 21)}Reabrir</button>` : h`<button class="bt b" data-a="estadoHerida|${x.id}|sanada">${ic('check:b', 21)}Ya sanó</button>`}</div>
        <p class="gris chico">La app no juzga la herida. Guarda, compara y pregunta. Quien decide es tu veterinario.</p>
        ${l.length ? h`<h2 class="hs">Día por día</h2>${[...l].reverse().map((f) => h`<button class="fil" data-a="fichaFoto|${f.id}"><img class="mini" src="${urlChica(f.archivo)}" alt="" loading="lazy"><span class="d"><b>Día ${diaDe(x, f.fecha)}</b><small>${malas(f.senales).join(', ') || (f.senales ? 'Sin señales de infección' : 'Primera foto')}${f.nota ? `. ${f.nota}` : ''}</small></span>${ic('caret-right:b', 19)}</button>`)}` : ''}
        ${!sana && h`<button class="enlace" data-a="diasFoto|${x.id}">${ic('calendar-dots', 20)}Fotos los días ${(x.dias ?? DIAS).join(', ').replace(/, (\d+)$/, ' y $1')}</button><br>`}<button class="enlace rojo" data-a="borrarHerida|${x.id}">${ic('trash', 20)}Borrar</button></div>`;
    },
    lista(m, d) {
      const r = m.querySelector('.compara input');
      r?.addEventListener('input', () => { d.corte = Number(r.value); r.parentElement.style.setProperty('--p', `${r.value}%`); });
    },
  },

  heridaForma: {
    sinBarra: true,
    pinta: () => h`${cabecera('¿Dónde es?')}<form data-f="herida">${primera && h`<img class="previa" src="${URL.createObjectURL(primera)}" alt="La primera foto">`}
      ${campo('titulo', 'Qué y dónde', texto('titulo', '', { maximo: 60, pista: 'Mordida, pata' }))}${campo('desde', '¿Desde cuándo?', texto('desde', c.hoy(), { tipo: 'date' }), { ayuda: 'Ese es el día 1. La app te pide foto los días 1, 4, 8 y 15.' })}${campo('nota', 'Nota', parrafo('nota', ''), { opcional: true })}<button class="bt f" type="submit">Empezar el seguimiento</button></form>`,
  },

  senales: {
    sinBarra: true,
    pinta: (d) => h`${cabecera('Desde la foto anterior, ¿está…')}<form data-f="senales">${SENALES.map(([k, t]) => h`<div class="fil si-no"><span class="d" id="t-${k}">${t}</span><div role="radiogroup" aria-labelledby="t-${k}">${[['si', 'Sí'], ['no', 'No']].map(([v, x]) => h`<label class="chp"><input type="radio" name="${k}" value="${v}" ${d.senales && (d.senales[k] ? v === 'si' : v === 'no') && 'checked'}><span>${x}</span></label>`)}</div></div>`)}${campo('nota', 'Nota', parrafo('nota', d.nota ?? ''), { opcional: true })}<button class="bt f" type="submit">Guardar</button></form>`,
  },
};

export const accionesHeridas = {
  async nuevaHerida(titulo) {
    const b = await tomarFoto({ titulo: 'Día 1', pista: 'Pon una moneda al lado, para la escala', girar: false });
    if (!b) return;
    primera = b;
    marco.ir('heridaForma', { titulo });
  },
  heridaDesdeGuia(m) { elegir(m); return accionesHeridas.nuevaHerida(); },
  async herida(f, form) {
    if (!con(f.get('titulo'))) return marcar(form, new ErrorDeDatos('Escribe dónde es', 'heridas', 'titulo'));
    if (!f.get('desde') || f.get('desde') > c.hoy()) return marcar(form, new ErrorDeDatos('Revisa la fecha', 'heridas', 'desde'));
    const archivo = await guardarFoto(primera), x = guardar((tx) => {
      const y = tx.insertar('heridas', { mascota: actual().id, titulo: con(f.get('titulo')), desde: f.get('desde'), estado: pasar('herida', 'abierta', 'vigilada'), nota: con(f.get('nota')) });
      tx.insertar('fotosHerida', { herida: y.id, fecha: c.hoy(), archivo });
      return y;
    });
    primera = null;
    marco.ir('herida', { id: x.id }, { cambia: true });
  },

  /** La siguiente foto, con la silueta de la primera encima. Después, las cinco preguntas. */
  async fotoHerida(id) {
    const x = base.uno('heridas', id), l = c.fotos(id);
    let silueta;
    if (l.length) { const i = await abrirImagen(new Blob([await puente.bytes(l[0].archivo)])); silueta = contorno(i); i.close?.(); }
    const b = await tomarFoto({ titulo: `Herida, día ${diaDe(x, c.hoy())}`, silueta, pista: silueta ? 'Haz coincidir la silueta' : 'Pon una moneda al lado, para la escala', girar: false });
    if (!b) return;
    const archivo = await guardarFoto(b), foto = guardar((tx) => {
      const y = tx.insertar('fotosHerida', { herida: id, fecha: c.hoy(), archivo });
      if (tx.uno('heridas', id).estado === 'abierta') tx.cambiar('heridas', id, { estado: 'vigilada' });
      return y;
    });
    marco.volverA('hoy');
    marco.ir('herida', { id });
    if (l.length) marco.ir('senales', { foto: foto.id });
  },
  senales(f, form) {
    const { d } = marco.actual(), s = {};
    for (const [k] of SENALES) { if (!f.get(k)) return marcar(form, new ErrorDeDatos('Responde las cinco', 'fotosHerida', 'nota')); s[k] = f.get(k) === 'si'; }
    const foto = base.uno('fotosHerida', d.foto), hay = malas(s).length > 0;
    guardar((tx) => {
      tx.cambiar('fotosHerida', d.foto, { senales: s, nota: con(f.get('nota')) });
      const x = tx.uno('heridas', foto.herida);
      if (hay && x.estado !== 'abierta') tx.cambiar('heridas', x.id, { estado: pasar('herida', x.estado, 'abierta') });
    });
    marco.volver();
  },
  diaHerida(n) {
    const { d } = marco.actual(), k = Number(n), i = d.antes ?? 0;
    marco.cambiar(k < i ? { antes: k } : k === i ? {} : { despues: k });
  },
  async fichaFoto(id) {
    const f = base.uno('fotosHerida', id), x = base.uno('heridas', f.herida), q = await marco.elegir(`Día ${diaDe(x, f.fecha)}, ${fechaCorta(f.fecha)}`, [['ver', 'magnifying-glass-plus', 'Ver la foto'], ['senales', 'list-checks', f.senales ? 'Corregir las respuestas' : 'Responder las cinco preguntas'], ['borrar', 'trash', 'Borrar la foto']]);
    if (q === 'ver') verFoto([f.archivo]);
    if (q === 'senales') marco.ir('senales', { foto: id, senales: f.senales, nota: f.nota });
    if (q === 'borrar') { guardar((tx) => tx.borrar('fotosHerida', id)); marco.pintar(); }
  },
  estadoHerida(id, a_) { guardar((tx) => { const x = tx.uno('heridas', id); tx.cambiar('heridas', id, { estado: pasar('herida', x.estado, a_) }); }); marco.pintar(); },
  async diasFoto(id) {
    const r = await marco.hoja(() => h`<h2>¿Qué días quiere fotos tu veterinario?</h2><form data-f="diasHerida">${campo('dias', 'Días', texto('dias', (base.uno('heridas', id).dias ?? DIAS).join(', '), { modo: 'text', maximo: 60 }), { ayuda: 'Separados por comas. El día 1 es el de la primera foto.' })}<input type="hidden" name="id" value="${id}"><button class="bt f" type="submit">Guardar</button></form>`);
    if (r) marco.pintar();
  },
  diasHerida(f, form) {
    const l = [...new Set(f.get('dias').split(/[\s,;y]+/).filter(Boolean).map(Number))].sort((x, y) => x - y);
    if (!l.length || l.some((n) => !Number.isInteger(n) || n < 1 || n > 365)) return marcar(form, new ErrorDeDatos('Escribe los días como 1, 4, 8, 15', 'heridas', 'dias'));
    guardar((tx) => tx.cambiar('heridas', f.get('id'), { dias: l }));
    marco.cerrarHoja(true);
  },

  /** El enlace de WhatsApp no lleva fotos: se comparten juntas en una imagen, con el texto. */
  async enviarHerida(id) {
    const x = base.uno('heridas', id), m = c.mascota(x.mascota), l = c.fotos(id), mal = malas(l.at(-1)?.senales);
    const t = (k) => mensaje({ contacto: k, mascota: m, peso: c.peso(m.id), paso: `tiene una herida (${x.titulo.toLowerCase()}) desde el ${fechaLarga(x.desde)}`, extra: mal.length ? `Hoy la veo así: ${mal.join(', ').toLowerCase()}.` : '', medicinas: c.medicinas(m.id), ahora: c.ahora() });
    const q = await marco.elegir('¿Qué le mandas?', [l.length && ['fotos', 'images', 'Las fotos juntas', 'Eliges el chat en Compartir'], ['texto', 'whatsapp-logo', 'El mensaje', 'Va directo a tu veterinario']]);
    if (q === 'texto') return escribir(m, t);
    if (q === 'fotos') { const v = c.veterinarios(m.id)[0]; await puente.compartir({ nombre: `${m.nombre} herida.jpg`, tipo: 'image/jpeg', bytes: await juntas(x, l), texto: t(v) }); }
  },
  async borrarHerida(id) {
    if (!(await marco.confirmar({ titulo: '¿Borrar esta herida?', texto: 'Con todas sus fotos. Queda 90 días en la papelera.', si: 'Borrar', peligro: true }))) return;
    guardar((tx) => tx.borrar('heridas', id)); marco.volver();
  },
};

/** La primera foto y las tres últimas, en una sola imagen con su día. */
async function juntas(x, l) {
  const usa = l.length > 4 ? [l[0], ...l.slice(-3)] : l, W = 760, H = 1013, n = usa.length, cols = n === 1 ? 1 : 2, [cv, g] = lienzo(W * cols, H * Math.ceil(n / cols));
  g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
  for (const [k, f] of usa.entries()) {
    const i = await abrirImagen(new Blob([await puente.bytes(f.archivo)])), X = (k % cols) * W, Y = Math.floor(k / cols) * H, e = Math.max(W / i.width, H / i.height);
    g.save(); g.beginPath(); g.rect(X + 4, Y + 4, W - 8, H - 8); g.clip(); g.drawImage(i, X + (W - i.width * e) / 2, Y + (H - i.height * e) / 2, i.width * e, i.height * e); g.restore(); i.close?.();
    const t = `Día ${diaDe(x, f.fecha)}, ${fechaCorta(f.fecha)}`; g.font = '700 40px Texto, sans-serif'; const w = g.measureText(t).width;
    g.fillStyle = '#000'; g.fillRect(X + 24, Y + 24, w + 40, 66); g.fillStyle = '#fff'; g.fillText(t, X + 44, Y + 71);
  }
  return aJpeg(cv, 0.88);
}
