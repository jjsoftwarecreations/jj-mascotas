/** Documentos, visitas y contactos. */
import { fechaCorta, fechaLarga } from '../../nucleo/js/fechas.js';
import { cabecera, campo, fichas, marcar, parrafo, texto, vacio } from '../../nucleo/js/marco.js';
import { ErrorDeDatos } from '../../nucleo/js/base.js';
import { bonito, esNumero, paraLlamar, paraWhatsApp, enlaceWhatsApp } from '../../nucleo/js/telefono.js';
import { escanear } from '../../nucleo/js/camara.js';
import { a, actual, c, conArticulo, escribir, h, ic, marco, mayuscula, puente, rolDe } from '../comun.js';
import { decir } from '../reglas/especies.js';
import { TIPOS, cuantoFalta, estado, opcionesVale, tipo, vence } from '../reglas/documentos.js';
import { ROLES } from '../esquema.js';
import { quienEs, saludo } from '../reglas/mensaje.js';
import { abrirPapel, papelesNuevos, tira } from '../../nucleo/js/pantallas/papeles.js';
import { archivos, base, guardar, urlChica } from '../datos.js';
import { pdfDeHojas } from '../hoja.js';

const con = (t) => (t ? t.trim() : '') || undefined;
const etiqueta = (d) => { const e = estado(d, c.hoy()); return h`<span class="tag ${e === 'vencido' ? 'r' : e === 'por vencer' ? 'm' : ''}">${d.renovado ? 'Anterior' : cuantoFalta(d, c.hoy())}</span>`; };
const elegido = (contactos, id) => fichas('contacto', [...contactos.map((x) => [x.id, x.nombre]), ['', 'Otro']], id ?? '');

/** Lo que se eligió o escaneó antes de guardar. */
const nuevas = papelesNuevos(archivos);

export const pantallasPapeles = {
  documentos: {
    sinBarra: true,
    pinta() {
      const m = actual(), l = c.documentos(m.id), viejos = l.filter((d) => d.renovado), vivos = l.filter((d) => !d.renovado);
      const uno = (d) => h`<button class="fil" data-a="${a('documento', { id: d.id })}">${d.archivos?.[0]?.endsWith('.jpg') ? h`<img class="mini" src="${urlChica(d.archivos[0])}" alt="" loading="lazy">` : h`<span class="ico">${ic(tipo(d.tipo)[2], 25)}</span>`}<span class="d"><b>${d.titulo}</b><small>${d.puesto ? fechaCorta(d.puesto) : ''}</small></span>${etiqueta(d)}</button>`;
      return h`${cabecera('Documentos', { derecha: h`<button class="bt c m" data-a="nuevoDocumento">${ic('scan:b', 20)}Escanear</button>` })}<div class="px">${l.length ? vivos.map(uno) : vacio('certificate', 'El carné, siempre contigo', 'Escanea el carné de vacunas, los certificados y los exámenes. La app te avisa antes de que venzan.')}${viejos.length > 0 && h`<h2 class="hs">Anteriores</h2>${viejos.map(uno)}`}</div>`;
    },
  },

  documento: {
    sinBarra: true,
    pinta({ id }) {
      const d = base.uno('documentos', id);
      if (!d) return h`${cabecera('Documento')}${vacio('certificate', 'Ya no está', 'Lo borraste, o está en la papelera.')}`;
      const e = estado(d, c.hoy()), pronto = ['por vencer', 'vencido'].includes(e) && !d.renovado, x = d.contacto && base.uno('contactos', d.contacto), vet = x ?? c.veterinarios(d.mascota)[0];
      return h`${cabecera(d.titulo, { derecha: h`<button class="redondo" data-a="${a('documentoForma', { id })}" aria-label="Editar">${ic('pencil-simple', 24)}</button>` })}<div class="px">
        ${d.archivos?.length ? tira(d.archivos, `verHojas|${id}`, archivos) : ''}
        <div class="sep"></div>${etiqueta(d)}
        ${pronto && h`<div class="nota">${ic('bell-ringing', 27)}<div><b>${e === 'vencido' ? `Venció el ${fechaLarga(d.vence)}` : `Vence el ${fechaLarga(d.vence)}`}</b>${vet ? `Pide la cita. ${mayuscula(conArticulo(vet.nombre))} está a un toque.` : 'Agrega a tu veterinario para pedir la cita desde aquí.'}</div></div>`}
        <dl class="datos">${[['Qué es', tipo(d.tipo)[1]], ['Fecha', d.puesto && fechaLarga(d.puesto)], ['Vence', d.vence && fechaLarga(d.vence)], ['Veterinario', x?.nombre], ['Número', d.numero], ['Lote', d.lote], ['Nota', d.nota]].filter(([, v]) => v).map(([k, v]) => h`<dt>${k}</dt><dd>${v}</dd>`)}</dl>
        <div class="par arriba"><button class="bt" data-a="citaDocumento|${id}">${ic('whatsapp-logo', 22)}Cita</button><button class="bt b" data-a="pdfDocumento|${id}">${ic('share-network', 21)}Compartir</button></div>
        ${d.vence && !d.renovado && h`<button class="bt b f" data-a="renovar|${id}">${ic('arrows-clockwise', 21)}Ya lo renové</button>`}
        <button class="enlace rojo" data-a="borrarDocumento|${id}">${ic('trash', 20)}Borrar</button></div>`;
    },
  },

  documentoForma: {
    sinBarra: true,
    pinta({ id, renueva }) {
      const d = id ? base.uno('documentos', id) : renueva ? { ...base.uno('documentos', renueva), puesto: undefined, vence: undefined, archivos: [], numero: undefined, lote: undefined } : {}, t = d.tipo ?? 'vacuna';
      return h`${cabecera(id ? 'Editar' : '¿Qué es?')}<form data-f="documento">${nuevas.vista()}
        ${campo('tipo', id ? 'Qué es' : 'Elige uno', fichas('tipo', TIPOS, t))}
        ${campo('titulo', 'Nombre', texto('titulo', d.titulo, { maximo: 60, pista: 'Antirrábica, séxtuple…' }))}
        ${campo('puesto', 'Fecha en que se hizo', texto('puesto', d.puesto ?? c.hoy(), { tipo: 'date' }))}
        ${id ? campo('vence', 'Vence', texto('vence', d.vence, { tipo: 'date' }), { ayuda: 'Déjalo vacío si no vence.' }) : TIPOS.map(([x]) => h`<div data-si="tipo=${x}">${campo(`vale_${x}`, '¿Hasta cuándo vale?', fichas(`vale_${x}`, opcionesVale(x), opcionesVale(x)[0][0]))}${campo(`otra_${x}`, 'Vence el', texto(`otra_${x}`, '', { tipo: 'date' }), { si: `vale_${x}=otra` })}</div>`)}
        ${c.contactos(actual().id).length > 0 && campo('contacto', 'Quién lo hizo', elegido(c.veterinarios(actual().id), d.contacto))}
        ${campo('numero', 'Número', texto('numero', d.numero, { maximo: 40 }), { opcional: true })}${campo('lote', 'Lote', texto('lote', d.lote, { maximo: 40 }), { opcional: true, si: 'tipo=vacuna|desparasitacion' })}
        ${campo('nota', 'Nota', parrafo('nota', d.nota), { opcional: true })}
        <button type="button" class="bt b f" data-a="hojasDocumento">${ic('scan:b', 21)}${id || !nuevas.hay ? 'Agregar hojas' : 'Escanear otra vez'}</button><button class="bt f" type="submit">Guardar</button></form>`;
    },
  },

  visitas: {
    sinBarra: true,
    pinta() {
      const m = actual(), l = c.visitas(m.id);
      return h`${cabecera('Visitas', { derecha: h`<button class="bt c m" data-a="${a('visitaForma')}">${ic('plus:b', 19)}Anotar</button>` })}<div class="px">${l.length ? l.map((v) => h`<button class="fil" data-a="${a('visita', { id: v.id })}"><span class="h">${fechaCorta(v.fecha)}</span><span class="d"><b>${v.motivo}</b><small>${v.contacto ? base.uno('contactos', v.contacto)?.nombre : v.donde}</small></span>${ic('caret-right:b', 19)}</button>`) : vacio('stethoscope', 'Sin visitas anotadas', decir('Cuándo {lo} atendieron, qué dijeron y cuándo toca volver.', m))}</div>`;
    },
  },
  visita: {
    sinBarra: true,
    pinta({ id }) {
      const v = base.uno('visitas', id);
      if (!v) return h`${cabecera('Visita')}${vacio('stethoscope', 'Ya no está', 'La borraste, o está en la papelera.')}`;
      return h`${cabecera(v.motivo, { derecha: h`<button class="redondo" data-a="${a('visitaForma', { id })}" aria-label="Editar">${ic('pencil-simple', 24)}</button>` })}<div class="px">
        <dl class="datos">${[['Fecha', fechaLarga(v.fecha)], ['Quién la atendió'.replace('la', decir('{lo}', actual())), v.contacto && base.uno('contactos', v.contacto)?.nombre], ['Dónde', v.donde], ['Qué dijo', v.nota], ['Control', v.control && fechaLarga(v.control)]].filter(([, x]) => x).map(([k, x]) => h`<dt>${k}</dt><dd>${x}</dd>`)}</dl>
        ${v.archivos?.length ? tira(v.archivos, `verVisita|${id}`, archivos) : ''}
        <button class="bt b f" data-a="hojasVisita|${id}">${ic('scan:b', 21)}Agregar un papel o una foto</button><button class="bt b f" data-a="${a('recetaForma', { visita: id })}">${ic('pill', 21)}Anotar lo que recetó</button>
        <button class="enlace rojo" data-a="borrarVisita|${id}">${ic('trash', 20)}Borrar</button></div>`;
    },
  },
  visitaForma: {
    sinBarra: true,
    pinta({ id }) {
      const v = id ? base.uno('visitas', id) : {}, vets = c.veterinarios(actual().id);
      return h`${cabecera(id ? 'Editar visita' : 'Nueva visita')}<form data-f="visita">
        ${campo('motivo', '¿Por qué fueron?', texto('motivo', v.motivo, { pista: 'Vacuna, revisión, mordida…' }))}${campo('fecha', 'Fecha', texto('fecha', v.fecha ?? c.hoy(), { tipo: 'date' }))}
        ${vets.length > 0 && campo('contacto', decir('Quién {lo} atendió', actual()), elegido(vets, v.contacto ?? (id ? '' : vets[0].id)))}${campo('donde', 'Dónde', texto('donde', v.donde, { maximo: 80 }), { opcional: true })}
        ${campo('nota', 'Qué dijo', parrafo('nota', v.nota, 'Diagnóstico, cuidados, qué vigilar'), { opcional: true })}${campo('control', 'Volver el', texto('control', v.control, { tipo: 'date' }), { opcional: true, ayuda: 'La app te avisa el día anterior.' })}
        <button class="bt f" type="submit">Guardar</button></form>`;
    },
  },

  contactos: {
    sinBarra: true,
    pinta() {
      const l = c.contactos(actual()?.id);
      return h`${cabecera('A quién llamo')}<div class="px">${l.length ? l.map((x) => h`<div class="fil"><button class="cuerpo" data-a="${a('contacto', { id: x.id })}"><span class="ico m">${ic(rolDe(x)[2], 26)}</span><span class="d"><b>${x.nombre}</b><small>${rolDe(x)[1]}. ${x.detalle || (paraWhatsApp(x.numero) ? bonito(x.numero) : `${bonito(x.numero)}, solo llamada`)}</small></span></button>${paraWhatsApp(x.numero) && h`<button class="bt c cuad" data-a="chat|${x.id}" aria-label="WhatsApp a ${x.nombre}">${ic('whatsapp-logo', 24)}</button>`}<button class="bt c b cuad" data-a="marcar|${x.id}" aria-label="Llamar a ${x.nombre}">${ic('phone', 24)}</button></div>`) : vacio('phone', 'Guarda dos números hoy', 'El de su veterinario y el de uno que atienda de madrugada. El 911 es para personas.')}
        <button class="bt b f" data-a="${a('contacto', { nuevo: true })}">${ic('plus:b', 20)}Agregar número</button></div>`;
    },
  },
  contacto: {
    sinBarra: true,
    pinta(d) {
      const x = d.id ? base.uno('contactos', d.id) : {}, ms = c.mascotas(), hay = c.contactos().map((y) => y.rol);
      return h`${cabecera(d.id ? 'Editar número' : 'Agregar número')}<form data-f="contacto">
        ${campo('rol', '¿Quién es?', fichas('rol', ROLES.map(([r, t]) => [r, r === 'cuidador' ? decir('Quien {lo} cuida', actual()) : t]), x.rol ?? (hay.includes('cabecera') ? hay.includes('urgencias') ? 'cuidador' : 'urgencias' : 'cabecera')))}
        ${campo('nombre', 'Nombre', texto('nombre', x.nombre, { maximo: 50, pista: 'Dra. Vera' }))}${campo('numero', 'Número', texto('numero', x.numero, { tipo: 'tel', modo: 'tel', maximo: 24 }), { ayuda: 'Un celular tiene WhatsApp y llamada. Un fijo, solo llamada.' })}
        ${campo('detalle', 'Detalle', texto('detalle', x.detalle, { maximo: 80, pista: 'Lunes a sábado, de 8 a 18' }), { opcional: true })}
        ${ms.length > 1 && campo('mascotas', '¿De quién?', fichas('mascotas', ms.map((m) => [m.id, m.nombre]), x.mascotas?.length ? x.mascotas : ms.map((m) => m.id), { varias: true }))}
        <button class="bt f" type="submit">Guardar</button>${d.id && h`<button type="button" class="enlace rojo" data-a="borrarContacto|${d.id}">${ic('trash', 20)}Borrar</button>`}</form>`;
    },
  },
};

const contactoDe = (f) => (f.get('contacto') ? f.get('contacto') : undefined);

export const accionesPapeles = {
  async nuevoDocumento() {
    const r = await escanear();
    if (!r) { const si = await marco.confirmar({ titulo: '¿Anotarlo sin foto?', texto: 'Puedes guardar la fecha ahora y escanear la hoja después.', si: 'Anotar sin foto' }); if (!si) return; }
    nuevas.poner(r);
    marco.ir('documentoForma');
  },
  async hojasDocumento() {
    const f = document.querySelector('form'), datos = Object.fromEntries(new FormData(f)), r = await escanear();
    if (!r) return;
    nuevas.poner(r);
    marco.pintar();
    for (const [k, v] of Object.entries(datos)) for (const e of document.querySelectorAll(`form [name="${k}"]`)) { if (e.type === 'radio') e.checked = e.value === v; else e.value = v; }
    document.querySelector('form').dispatchEvent(new Event('change', { bubbles: true }));
  },
  async documento(f, form) {
    const { d } = marco.actual(), t = f.get('tipo'), puesto = f.get('puesto') || undefined;
    if (!con(f.get('titulo'))) return marcar(form, new ErrorDeDatos('Ponle un nombre', 'documentos', 'titulo'));
    if (!d.id && !puesto) return marcar(form, new ErrorDeDatos('Falta la fecha', 'documentos', 'puesto'));
    if (!d.id && f.get(`vale_${t}`) === 'otra' && !f.get(`otra_${t}`)) return marcar(form, new ErrorDeDatos('Falta la fecha en que vence', 'documentos', `otra_${t}`));
    const campos = { tipo: t, titulo: con(f.get('titulo')), puesto, vence: d.id ? f.get('vence') || undefined : vence(puesto, f.get(`vale_${t}`), f.get(`otra_${t}`)), contacto: contactoDe(f), numero: con(f.get('numero')), lote: con(f.get('lote')), nota: con(f.get('nota')) };
    if (campos.vence && puesto && campos.vence < puesto) return marcar(form, new ErrorDeDatos('No puede vencer antes de la fecha en que se hizo', 'documentos', d.id ? 'vence' : `otra_${t}`));
    const mas = await nuevas.guardar();
    const x = guardar((tx) => {
      if (d.id) return tx.cambiar('documentos', d.id, { ...campos, archivos: [...(tx.uno('documentos', d.id).archivos ?? []), ...mas] });
      const y = tx.insertar('documentos', { mascota: d.renueva ? tx.uno('documentos', d.renueva).mascota : actual().id, ...campos, archivos: mas });
      if (d.renueva) tx.cambiar('documentos', d.renueva, { renovado: y.id });
      return y;
    });
    if (d.id) return marco.volver();
    marco.volverA('documentos');
    marco.ir('documento', { id: x.id });
  },
  verHojas: (id, i) => abrirPapel(base.uno('documentos', id).archivos, Number(i), archivos),
  verVisita: (id, i) => abrirPapel(base.uno('visitas', id).archivos, Number(i), archivos),
  async renovar(id) {
    const r = await escanear({ titulo: 'La hoja nueva' });
    nuevas.poner(r);
    marco.ir('documentoForma', { renueva: id });
  },
  citaDocumento(id) {
    const d = base.uno('documentos', id), m = c.mascota(d.mascota);
    return escribir(m, (x) => `${saludo(x)} Quisiera una cita para ${quienEs(m, c.peso(m.id))}. ${d.vence ? `${d.vence < c.hoy() ? 'Le venció' : 'Le vence'} esto el ${fechaLarga(d.vence)}: ${d.titulo}.` : `Es por ${d.titulo}.`}\n\n¿Qué día puede recibirnos?`);
  },
  async pdfDocumento(id) {
    const d = base.uno('documentos', id), m = c.mascota(d.mascota), pdf = d.archivos?.find((n) => n.endsWith('.pdf')), fotos = (d.archivos ?? []).filter((n) => n.endsWith('.jpg')), nombre = `${m.nombre} ${d.titulo}.pdf`.replace(/[^\p{L}\p{N} ._-]/gu, '');
    if (pdf && !fotos.length) return puente.compartir({ nombre, tipo: 'application/pdf', bytes: await puente.bytes(pdf) });
    if (!fotos.length) return puente.compartir({ texto: `${m.nombre}, ${d.titulo}. ${d.puesto ? `Fecha: ${fechaLarga(d.puesto)}. ` : ''}${d.vence ? `Vence: ${fechaLarga(d.vence)}.` : ''}` });
    return puente.compartir({ nombre, tipo: 'application/pdf', bytes: await pdfDeHojas(`${m.nombre}, ${d.titulo}`, await Promise.all(fotos.map((n) => puente.bytes(n)))) });
  },
  async borrarDocumento(id) {
    if (!(await marco.confirmar({ titulo: '¿Borrar este documento?', texto: 'Queda 90 días en la papelera.', si: 'Borrar', peligro: true }))) return;
    guardar((tx) => tx.borrar('documentos', id)); marco.volver();
  },

  async visita(f, form) {
    const { d } = marco.actual(), campos = { motivo: con(f.get('motivo')), fecha: f.get('fecha'), contacto: contactoDe(f), donde: con(f.get('donde')), nota: con(f.get('nota')), control: f.get('control') || undefined };
    if (!campos.motivo) return marcar(form, new ErrorDeDatos('Escribe por qué fueron', 'visitas', 'motivo'));
    if (!campos.fecha) return marcar(form, new ErrorDeDatos('Falta la fecha', 'visitas', 'fecha'));
    if (campos.control && campos.control < campos.fecha) return marcar(form, new ErrorDeDatos('El control va después de la visita', 'visitas', 'control'));
    const v = guardar((tx) => (d.id ? tx.cambiar('visitas', d.id, campos) : tx.insertar('visitas', { mascota: actual().id, ...campos })));
    if (d.id) return marco.volver();
    marco.ir('visita', { id: v.id }, { cambia: true });
  },
  async hojasVisita(id) {
    const r = await escanear();
    if (!r) return;
    nuevas.poner(r);
    const mas = await nuevas.guardar();
    guardar((tx) => tx.cambiar('visitas', id, { archivos: [...(tx.uno('visitas', id).archivos ?? []), ...mas] }));
    marco.pintar();
  },
  async borrarVisita(id) {
    if (!(await marco.confirmar({ titulo: '¿Borrar esta visita?', texto: 'Queda 90 días en la papelera.', si: 'Borrar', peligro: true }))) return;
    guardar((tx) => tx.borrar('visitas', id)); marco.volver();
  },

  contacto(f, form) {
    const { d } = marco.actual(), numero = f.get('numero').trim(), ms = f.getAll('mascotas');
    if (!con(f.get('nombre'))) return marcar(form, new ErrorDeDatos('Escribe el nombre', 'contactos', 'nombre'));
    if (!esNumero(numero)) return marcar(form, new ErrorDeDatos('Revisa el número', 'contactos', 'numero'));
    const campos = { nombre: con(f.get('nombre')), rol: f.get('rol'), numero, detalle: con(f.get('detalle')), mascotas: ms.length && ms.length < c.mascotas().length ? ms : undefined };
    guardar((tx) => (d.id ? tx.cambiar('contactos', d.id, campos) : tx.insertar('contactos', campos)));
    marco.volver();
  },
  async borrarContacto(id) {
    if (!(await marco.confirmar({ titulo: '¿Borrar este número?', si: 'Borrar', peligro: true }))) return;
    guardar((tx) => tx.borrar('contactos', id)); marco.volver();
  },
  marcar: (id) => puente.llamar(paraLlamar(base.uno('contactos', id).numero)),
  chat(id) {
    const x = base.uno('contactos', id), m = actual(), vet = x.rol === 'cabecera' || x.rol === 'urgencias';
    const t = vet && m ? `${saludo(x)} Le escribo por ${quienEs(m, c.peso(m.id))}. ` : `${saludo(x)} `;
    if (!puente.abrirEnlace(enlaceWhatsApp(x.numero, t))) marco.avisar('No se pudo abrir WhatsApp');
  },
};
