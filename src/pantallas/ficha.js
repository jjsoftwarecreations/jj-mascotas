/** La ficha: todo lo de una mascota, y los datos que se editan. */
import { diasEntre, fechaLarga, fechaCorta, sumarMeses } from '../../nucleo/js/fechas.js';
import { aMilesimas, contar, decimal, peso as escribirPeso } from '../../nucleo/js/numeros.js';
import { cabecera, campo, fichas, marcar, parrafo, texto, vacio } from '../../nucleo/js/marco.js';
import { ErrorDeDatos } from '../../nucleo/js/base.js';
import { tomarFoto } from '../../nucleo/js/camara.js';
import { verFotos } from '../../nucleo/js/pantallas/papeles.js';
import { a, actual, c, elegir, fila, fondo, h, ic, marco, resumen } from '../comun.js';
import { ESPECIES, decir, listaEspecies } from '../reglas/especies.js';
import { cambioRaro, enMl } from '../reglas/dosis.js';
import { estado } from '../reglas/documentos.js';
import { diaDe } from '../reglas/heridas.js';
import { nuncaDe, cuidadosDe } from '../contenido/nunca.js';
import { caraDeAviso, guardar, guardarFoto, url, urlChica } from '../datos.js';

const con = (t) => (t ? t.trim() : '') || undefined;

export const pantallasFicha = {
  ficha: {
    pinta() {
      const m = actual();
      if (!m) return h`${cabecera('Ficha', { atras: false })}${vacio('identification-card', 'Todavía no hay fichas', 'Agrega tu primera mascota.', h`<button class="bt m" data-a="${a('mascota', { nueva: true })}">Agregar mascota</button>`)}`;
      const p = c.peso(m.id), act = c.activas(m.id), docs = c.documentos(m.id), hoy = c.hoy(), vencen = docs.filter((d) => !d.renovado && ['por vencer', 'vencido'].includes(estado(d, hoy))).length, her = c.heridas(m.id), abiertas = her.filter((x) => x.estado !== 'sanada'), vis = c.visitas(m.id), con_ = c.contactos(m.id), nun = nuncaDe(m.especie), cui = cuidadosDe(m.especie);
      return h`<header class="ficha-cab ${!m.foto && 'sin'}" ${m.foto && fondo(m.foto, true)}>${!m.foto && ic(ESPECIES[m.especie].icono, 100)}<span class="sombra"></span><div class="pie-foto"><b>${m.nombre}</b>${resumen(m)}</div><button class="bt c b" data-a="${a('mascota', { id: m.id })}">${ic('pencil-simple', 18)}Editar</button></header>
        <div class="px">
        ${fila(a('peso'), 'scales', 'Peso', p ? `${escribirPeso(p.gramos)}, ${diasEntre(p.fecha, hoy) ? `hace ${contar(diasEntre(p.fecha, hoy), 'día', 'días')}` : 'hoy'}` : 'Sin anotar')}
        ${fila(a('recetas'), 'pill', 'Medicinas', act.length ? act.map((r) => r.nombre).join(', ') : 'Ninguna por ahora')}
        ${fila(a('documentos'), 'certificate', 'Documentos', docs.length ? `${contar(docs.length, 'guardado', 'guardados')}${vencen ? `, ${contar(vencen, 'por renovar', 'por renovar')}` : ''}` : 'Vacunas, certificados y exámenes')}
        ${fila(abiertas.length === 1 && her.length === 1 ? a('herida', { id: abiertas[0].id }) : a('heridas'), 'bandaids', 'Heridas', abiertas.length ? abiertas.map((x) => `${x.titulo}, día ${diaDe(x, hoy)}`).join('. ') : 'Fotos para ver cómo va')}
        ${fila(a('visitas'), 'stethoscope', 'Visitas', vis[0] ? `La última, el ${fechaCorta(vis[0].fecha)}` : 'Cuándo la atendieron y qué dijeron'.replace('la atendieron', decir('{lo} atendieron', m)))}
        ${fila(a('contactos'), 'phone', 'A quién llamo', con_.length ? `${con_[0].nombre}${con_.length > 1 ? ` y ${con_.length - 1} más` : ''}` : 'Agrega a su veterinario')}
        ${fila(a('nunca'), 'prohibit', 'Nunca', `${nun.length} cosas de tu casa que no puede`)}
        ${cui.length > 0 && fila(a('cuidados'), 'first-aid-kit', 'Cuidados de casa', cui.map((x) => x.titulo).slice(0, 2).join(', '))}
        ${fila(a('hoja'), 'file-pdf', decir('Hoja para quien {lo} cuide', m), 'Un PDF con lo necesario')}
        ${m.cuidado || m.alergias || m.microchip || m.senas ? h`<h2 class="hs">Para saber</h2><dl class="datos">${[['Alergias', m.alergias], ['Cuidado con', m.cuidado], ['Señas', m.senas], ['Microchip', m.microchip]].filter(([, v]) => v).map(([k, v]) => h`<dt>${k}</dt><dd>${v}</dd>`)}</dl>` : ''}</div>`;
    },
  },

  mascota: {
    sinBarra: true,
    pinta(d) {
      const m = d.id ? c.mascota(d.id) : {}, foto = d.foto ?? (m.foto && urlChica(m.foto));
      return h`${cabecera(d.id ? `Editar a ${m.nombre}` : 'Nueva mascota')}<form data-f="mascota">
        <button type="button" class="poner-foto" data-a="fotoMascota" ${foto && h`style="background-image:url('${foto}')"`} aria-label="Foto de tu mascota">${!foto && h`${ic('camera', 40)}<span>Su foto</span>`}</button>
        ${campo('nombre', '¿Cómo se llama?', texto('nombre', m.nombre, { maximo: 30 }))}
        ${campo('especie', '¿Qué es?', fichas('especie', listaEspecies, m.especie ?? 'perro'))}
        ${campo('otraEspecie', '¿Qué animal?', texto('otraEspecie', m.otraEspecie, { maximo: 30 }), { si: 'especie=otra' })}
        ${campo('sexo', 'Sexo', fichas('sexo', [['hembra', 'Hembra'], ['macho', 'Macho'], ['', 'No sé']], m.sexo ?? (d.id ? '' : 'hembra')))}
        ${!d.id && campo('peso', 'Peso', texto('peso', '', { modo: 'decimal', unidad: 'kg', pista: 'Ej.: 12,4', maximo: 8 }), { opcional: true, ayuda: 'De su peso dependen las dosis y varias guías.' })}
        ${campo('cuando', '¿Cuándo nació?', fichas('cuando', [['fecha', 'Sé la fecha'], ['aprox', 'Más o menos'], ['', 'No sé']], m.nacimiento ? (m.aproximada ? 'aprox' : 'fecha') : ''))}
        ${campo('nacimiento', 'Fecha', texto('nacimiento', m.nacimiento, { tipo: 'date' }), { si: 'cuando=fecha' })}
        ${campo('anios', 'Edad en años', texto('anios', m.aproximada && m.nacimiento ? String(Math.floor(diasEntre(m.nacimiento, c.hoy()) / 365)) : '', { modo: 'decimal', maximo: 4, unidad: 'años' }), { si: 'cuando=aprox' })}
        ${campo('esterilizada', 'Esterilización', fichas('esterilizada', [['si', 'Sí'], ['no', 'No'], ['', 'No sé']], m.esterilizada === true ? 'si' : m.esterilizada === false ? 'no' : ''))}
        ${campo('alergias', 'Alergias', parrafo('alergias', m.alergias), { opcional: true })}
        ${campo('cuidado', 'Cuidado con', parrafo('cuidado', m.cuidado, 'Se escapa si abres la puerta de atrás'), { opcional: true, ayuda: decir('Sale en la hoja para quien {lo} cuide.', m) })}
        ${campo('raza', 'Raza', texto('raza', m.raza, { maximo: 40 }), { opcional: true })}
        ${campo('senas', 'Señas', texto('senas', m.senas, { maximo: 200, pista: 'Mancha blanca en el pecho' }), { opcional: true })}
        ${campo('microchip', 'Número de microchip', texto('microchip', m.microchip, { modo: 'numeric', maximo: 30 }), { opcional: true })}
        <button class="bt f" type="submit">Guardar</button>${d.id && h`<button type="button" class="enlace rojo" data-a="borrarMascota|${d.id}">${ic('trash', 20)}Borrar a ${m.nombre}</button>`}</form>`;
    },
  },

  peso: {
    sinBarra: true,
    pinta() {
      const m = actual(), l = c.pesos(m.id);
      return h`${cabecera(`El peso de ${m.nombre}`)}<div class="px">${l.length ? h`<div class="enorme">${escribirPeso(l[0].gramos)}</div><p class="gris">${fechaLarga(l[0].fecha)}</p>${grafica([...l].reverse())}` : h`<p class="gris">Anota el primero. De su peso dependen las dosis y varias guías.</p>`}
        <button class="bt f" data-a="pesar">${ic('plus:b', 20)}Anotar peso</button>
        <div class="sep"></div>${l.map((p, i) => h`<button class="fil" data-a="pesar|${p.id}"><span class="d">${fechaLarga(p.fecha)}</span><b>${escribirPeso(p.gramos)}</b><span class="cambio">${l[i + 1] ? `${p.gramos >= l[i + 1].gramos ? '+' : '−'}${decimal(Math.abs(p.gramos - l[i + 1].gramos) / 1000, 2)}` : ''}</span></button>`)}</div>`;
    },
  },

  nunca: {
    sinBarra: true,
    pinta() {
      const m = actual(), l = nuncaDe(m.especie);
      return h`${cabecera('Nunca')}<div class="px"><p class="intro">Está en tu casa y ${m.nombre} no puede. No es la lista completa: ante la duda, no se lo des y llama.</p>${l.map((x) => h`<button class="fil" data-a="fuentes|${x.fuentes.join(',')}"><span class="ico roja">${ic('prohibit:b', 25)}</span><span class="d"><b>${x.que}</b><small>${m.sexo === 'hembra' ? x.porque.replace('matarlo', 'matarla').replace(' para él', ' para ella').replace('Hacerlo', 'Hacerla') : x.porque}</small></span></button>`)}</div>`;
    },
  },
  cuidados: {
    sinBarra: true,
    pinta: () => h`${cabecera('Cuidados de casa')}<div class="px"><p class="intro">Aquí no hay medicinas. Lo que tu veterinario te autorice va en <b>Medicinas</b>, con su nombre y la fecha.</p>${cuidadosDe(actual().especie).map((x) => h`<section class="cuidado"><h2>${ic(x.icono, 27)}${x.titulo}</h2><ol>${x.pasos.map((p) => h`<li>${p}</li>`)}</ol><div class="no">${ic('prohibit:b', 23)}<span>${x.no}</span></div><button class="enlace" data-a="fuentes|${x.fuentes.join(',')}">De dónde sale esto</button></section>`)}</div>`,
  },
};

/** Una línea con sus puntos. El último valor va escrito; los demás están en la lista de abajo. */
function grafica(l) {
  if (l.length < 2) return '';
  const W = 344, H = 170, x0 = 6, x1 = W - 58, y0 = 22, y1 = H - 30, g = l.map((p) => p.gramos), min = Math.min(...g), max = Math.max(...g), hueco = (max - min || max * 0.1) * 0.25, a0 = min - hueco, a1 = max + hueco;
  const d0 = l[0].fecha, total = Math.max(1, diasEntre(d0, l.at(-1).fecha)), px = (p) => x0 + ((x1 - x0) * diasEntre(d0, p.fecha)) / total, py = (v) => y1 - ((y1 - y0) * (v - a0)) / (a1 - a0);
  const pts = l.map((p) => [px(p), py(p.gramos)]), u = pts.at(-1);
  return h`<svg class="grafica" viewBox="0 0 ${W} ${H}" role="img" aria-label="Peso desde ${fechaCorta(d0)}: de ${escribirPeso(g[0])} a ${escribirPeso(g.at(-1))}">${[min, max].map((v) => h`<line x1="${x0}" x2="${x1}" y1="${py(v)}" y2="${py(v)}" stroke="#E3E3E3"/><text x="${W}" y="${py(v) + (Math.abs(py(v) - u[1]) < 15 ? 99999 : 5)}" text-anchor="end" fill="#595959">${escribirPeso(v)}</text>`)}<polyline points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#000" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${pts.map(([x, y], i) => h`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === pts.length - 1 ? 7 : 4.5}" fill="${i === pts.length - 1 ? '#DCEF2E' : '#000'}" stroke="#000" stroke-width="2.5"/>`)}<text x="${W}" y="${u[1] + 5}" text-anchor="end" font-weight="800">${escribirPeso(g.at(-1))}</text><text x="${x0}" y="${H - 6}" fill="#595959">${fechaCorta(d0)}</text><text x="${x1}" y="${H - 6}" text-anchor="end" fill="#595959">${fechaCorta(l.at(-1).fecha)}</text></svg>`;
}

let fotoNueva = null;

export const accionesFicha = {
  async fotoMascota() {
    const b = await tomarFoto({ titulo: 'Su foto', pista: 'Que se le vea bien la cara' });
    if (!b) return;
    fotoNueva = b;
    const e = document.querySelector('.poner-foto');
    e.style.backgroundImage = `url('${URL.createObjectURL(b)}')`;
    e.innerHTML = '';
  },

  async mascota(f, form) {
    const { d } = marco.actual(), hoy = c.hoy(), cuando = f.get('cuando'), anios = aMilesimas(f.get('anios')), gramos = f.get('peso') ? aMilesimas(f.get('peso')) : null;
    if (f.get('peso') && !gramos) return marcar(form, new ErrorDeDatos('Escribe solo el número, por ejemplo 12,4', 'pesos', 'peso'));
    if (cuando === 'fecha' && !f.get('nacimiento')) return marcar(form, new ErrorDeDatos('Falta la fecha', 'mascotas', 'nacimiento'));
    if (cuando === 'fecha' && f.get('nacimiento') > hoy) return marcar(form, new ErrorDeDatos('La fecha todavía no llega', 'mascotas', 'nacimiento'));
    if (cuando === 'aprox' && (anios === null || anios > 100_000)) return marcar(form, new ErrorDeDatos('Escribe la edad en años', 'mascotas', 'anios'));
    const campos = {
      nombre: f.get('nombre').trim(), especie: f.get('especie'), otraEspecie: f.get('especie') === 'otra' ? con(f.get('otraEspecie')) : undefined, sexo: f.get('sexo') || undefined,
      nacimiento: cuando === 'fecha' ? f.get('nacimiento') : cuando === 'aprox' ? sumarMeses(hoy, -Math.round((anios * 12) / 1000)) : undefined, aproximada: cuando === 'aprox' || undefined,
      esterilizada: f.get('esterilizada') ? f.get('esterilizada') === 'si' : undefined, alergias: con(f.get('alergias')), cuidado: con(f.get('cuidado')), raza: con(f.get('raza')), senas: con(f.get('senas')), microchip: con(f.get('microchip')),
    };
    if (campos.especie === 'otra' && !campos.otraEspecie) return marcar(form, new ErrorDeDatos('Escribe qué animal es', 'mascotas', 'otraEspecie'));
    if (fotoNueva) { campos.foto = await guardarFoto(fotoNueva, { maximo: 1400 }); fotoNueva = null; }
    const m = guardar((tx) => {
      if (d.id) return tx.cambiar('mascotas', d.id, campos);
      const x = tx.insertar('mascotas', campos);
      if (gramos) tx.insertar('pesos', { mascota: x.id, fecha: hoy, gramos });
      return x;
    });
    if (campos.foto || !d.id) await caraDeAviso(m);
    elegir(m.id);
    if (d.id) return marco.volver();
    if (d.sigue) return marco.ir(d.sigue, { primera: true }, { limpio: true });
    marco.ir('hoy', {}, { limpio: true });
  },

  async borrarMascota(id) {
    const m = c.mascota(id);
    if (!(await marco.confirmar({ titulo: `¿Borrar a ${m.nombre}?`, texto: 'Se van también sus documentos, medicinas, heridas y recuerdos. Quedan 90 días en la papelera, por si te arrepientes.', si: 'Borrar', peligro: true }))) return;
    guardar((tx) => tx.borrar('mascotas', id));
    marco.ir('hoy', {}, { limpio: true });
    marco.avisar(`${m.nombre} está en la papelera`);
  },

  async pesar(id) {
    const m = actual(), viejo = typeof id === 'string' ? c.pesos(m.id).find((p) => p.id === id) : null;
    const r = await marco.hoja(() => h`<h2>${viejo ? 'Corregir el peso' : `¿Cuánto pesa ${m.nombre}?`}</h2><form data-f="peso">${campo('kilos', 'Kilos', texto('kilos', viejo ? decimal(viejo.gramos / 1000, 3) : '', { modo: 'decimal', unidad: 'kg', maximo: 8, pista: 'Ej.: 12,4' }))}${campo('fecha', 'Fecha', texto('fecha', viejo?.fecha ?? c.hoy(), { tipo: 'date' }))}<input type="hidden" name="id" value="${viejo?.id ?? ''}"><button class="bt f" type="submit">Guardar</button>${viejo && h`<button type="button" class="enlace rojo" data-a="borrarPeso|${viejo.id}">${ic('trash', 20)}Borrar este peso</button>`}</form>`, { lista: (el) => setTimeout(() => el.querySelector('input').focus(), 260) });
    if (r) marco.pintar();
  },

  async peso(f, form) {
    const m = actual(), gramos = aMilesimas(f.get('kilos')), fecha = f.get('fecha'), id = f.get('id');
    if (!gramos) return marcar(form, new ErrorDeDatos('Escribe solo el número, por ejemplo 12,4', 'pesos', 'kilos'));
    if (!fecha || fecha > c.hoy()) return marcar(form, new ErrorDeDatos('Revisa la fecha', 'pesos', 'fecha'));
    const antes = c.pesos(m.id).find((p) => p.id !== id && p.fecha <= fecha);
    const recetas = c.activas(m.id).filter((r) => r.modo === 'peso').map((r) => [r, c.dosis(r).centesimas]);
    if (cambioRaro(antes?.gramos, gramos) && form.dataset.seguro !== String(gramos)) {
      form.dataset.seguro = String(gramos);
      return marcar(form, new ErrorDeDatos(`Antes pesaba ${escribirPeso(antes.gramos)}. Si ${escribirPeso(gramos)} está bien, toca Guardar otra vez`, 'pesos', 'kilos'));
    }
    guardar((tx) => {
      const mismo = tx.todos('pesos', (p) => p.mascota === m.id && p.fecha === fecha && p.id !== id)[0];
      if (mismo) tx.quitar('pesos', mismo.id);
      if (id) tx.cambiar('pesos', id, { gramos, fecha }); else tx.insertar('pesos', { mascota: m.id, fecha, gramos });
    });
    marco.cerrarHoja(true);
    const cambian = recetas.map(([r, antesC]) => [r, antesC, c.dosis(r).centesimas]).filter(([, x, y]) => x && y && x !== y);
    if (cambian.length) marco.hoja(() => h`<h2>Cambió la dosis</h2>${cambian.map(([r, x, y]) => h`<p class="grande"><b>${r.nombre}</b>: ahora son ${enMl(y)}. Antes, ${enMl(x)}.</p>`)}<p class="gris">Sale de la misma receta, con el peso nuevo. Si tienes dudas, confírmalo con tu veterinario.</p><button class="bt f" data-a="cerrarHoja">Entendido</button>`);
  },
  borrarPeso(id) { guardar((tx) => tx.quitar('pesos', id)); marco.cerrarHoja(true); },
};
export const verFoto = (nombres, i) => verFotos(nombres.map(url), i);
