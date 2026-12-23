/** El botón rojo: quién, qué le pasó y qué hacer, un paso por pantalla. */
import { avance, avanzar, atras, empezar, SALIDAS } from '../../nucleo/js/guias.js';
import { andar, aro, latido } from '../../nucleo/js/cronometro.js';
import { diasEntre, fechaLarga } from '../../nucleo/js/fechas.js';
import { decimal, peso as escribirPeso } from '../../nucleo/js/numeros.js';
import { a, actual, c, cara, escribir, fondo, h, ic, llamar, marco, puente } from '../comun.js';
import { ESPECIES, decir } from '../reglas/especies.js';
import { CANTIDADES, LIMITE, TIPOS, chocolate } from '../reglas/chocolate.js';
import { mensaje } from '../reglas/mensaje.js';
import { CON_GUIA, SITUACIONES, guiaDe, situacion } from '../contenido/guias/indice.js';
import { FUENTES, LEIDAS } from '../contenido/fuentes.js';
import { dibujo } from '../dibujos.js';

const ROJO = '#D0021B';
/** Sin mascotas guardadas también sirve: se elige solo la especie. */
const quien = (d) => (d.m ? c.mascota(d.m) : { nombre: 'tu mascota', especie: d.e, sexo: undefined });
const paraEspecie = (e) => (CON_GUIA.includes(e) ? e : 'otra');

const cuadro = (m, dos) => h`<button class="quien ${!m.foto && 'sin'}" data-a="${a(paraEspecie(m.especie) === 'otra' ? 'guia' : 'que', { m: m.id, ...(paraEspecie(m.especie) === 'otra' && { s: 'basica' }) })}" style="height:${dos ? 176 : 150}px"><i ${m.foto && fondo(m.foto)}>${!m.foto && ic(ESPECIES[m.especie].icono, 76)}</i><span class="sombra"></span><b>${m.nombre}</b></button>`;

/** Arma el mensaje con lo que ya se respondió en la guía. */
function paraVeterinario(d, x) {
  const m = quien(d), s = situacion(d.s, paraEspecie(m.especie)), g = guiaDe(d.s, paraEspecie(m.especie)), resp = [];
  for (let i = 0; i < (d.camino?.length ?? 0) - 1; i++) { const p = g.pasos[d.camino[i]]; if (p.opciones) { const o = p.opciones.find((y) => y.va === d.camino[i + 1]); if (o && !p.solo) resp.push([p.texto, `${o.t}.`]); } }
  return mensaje({ contacto: x, mascota: m, peso: d.m && c.peso(d.m), paso: s.frase, respuestas: resp, medicinas: d.m ? c.medicinas(d.m) : [], ahora: c.ahora() });
}

const pie = (extra = '') => h`<footer class="pie-em"><button class="bt r" data-a="llamarYa">${ic('phone', 22)}Llamar</button><button class="bt" data-a="avisarYa">${ic('whatsapp-logo', 23)}WhatsApp</button>${extra}</footer>`;

function pantallaGuia(d) {
  const m = quien(d), e = paraEspecie(m.especie), g = guiaDe(d.s, e), s = situacion(d.s, e), rec = { camino: d.camino }, id = d.camino.at(-1), p = g.pasos[id], av = avance(g, rec), t = (x) => decir(x, m);
  if (p.salida) {
    const x = SALIDAS[p.salida], fuerte = x.color === 'rojo';
    return h`<div class="salida ${x.color}"><header class="cab"><button class="redondo" data-a="guiaAtras" aria-label="Atrás">${ic('arrow-left:b', 25)}</button><span class="donde">${m.nombre}, ${t(s.titulo).toLowerCase()}</span></header>
      <div class="px"><h1>${x.titulo}</h1><p class="grande">${t(p.texto)}</p>
      ${p.ritmo && latido()}
      ${p.vigila && h`<h2 class="hs">Llama si pasa una de estas</h2><ul class="vigila">${p.vigila.map((v) => h`<li>${ic('warning-circle', 25)}${t(v)}</li>`)}</ul>`}
      ${p.ayuda && h`<p class="ayuda-em">${t(p.ayuda)}</p>`}${p.no && h`<div class="no">${ic('prohibit:b', 25)}<span>${t(p.no)}</span></div>`}
      ${p.pantalla === 'chocolate' && h`<button class="bt b f" data-a="${a('chocolate', { m: d.m, e: d.e })}">${ic('calculator', 23)}Calcular con su peso</button>`}
      ${p.otra && h`<button class="bt b f" data-a="${a('guia', { m: d.m, e: d.e, s: p.otra })}">${ic('heartbeat', 23)}Se desmayó: qué hacer</button>`}
      ${['mordieron', 'sangra'].includes(d.s) && d.m && h`<button class="bt b f" data-a="heridaDesdeGuia|${d.m}|${d.s}">${ic('camera', 22)}Foto de la herida, para comparar</button>`}
      <button class="enlace" data-a="fuentes|${(p.fuentes ?? []).join(',')}">De dónde sale esto</button></div></div>${pie(!fuerte && h``)}`;
  }
  return h`<div class="paso-em"><header class="cab"><button class="redondo" data-a="guiaAtras" aria-label="Atrás">${ic('arrow-left:b', 25)}</button><span class="donde">${m.nombre}, ${t(s.titulo).toLowerCase()}</span><span class="cuantos">Paso ${av.paso} de ${av.de}</span></header>
    <div class="px"><div class="barra-av"><i style="width:${(av.paso / av.de) * 100}%"></i></div>
    ${p.dibujo && h`<div class="dibujo">${dibujo(p.dibujo, e)}</div>`}
    <div class="texto-em"><h1>${t(p.texto)}</h1>${p.segundos || p.cuenta ? aro(p.segundos ?? 0) : ''}</div>
    ${p.ritmo && latido()}
    ${p.ayuda && h`<p class="ayuda-em">${t(p.ayuda)}</p>`}
    ${p.no && h`<div class="no">${ic('prohibit:b', 25)}<span>${t(p.no)}</span></div>`}
    <div class="respuestas">${p.opciones ? p.opciones.map((o, i) => h`<button data-a="guiaSigue|${i}">${t(o.t)}</button>`) : h`<button class="sigue" data-a="guiaSigue|0">Siguiente</button>`}</div>
    <button class="enlace" data-a="fuentes|${(p.fuentes ?? []).join(',')}">De dónde sale esto</button></div></div>${pie()}`;
}

/** Si la respuesta depende del tamaño y ya se sabe el peso, no se pregunta. */
function saltar(g, camino, m) {
  const p = g.pasos[camino.at(-1)], gramos = m.id && c.peso(m.id)?.gramos, i = p.opciones?.findIndex((o) => o.hasta) ?? -1;
  if (i < 0 || !gramos) return camino;
  const va = p.opciones[gramos <= p.opciones[i].hasta ? i : i === 0 ? 1 : 0].va;
  return [...camino.slice(0, -1), va];
}
const pasoActual = () => { const { d } = marco.actual(), m = quien(d); return { d, m, g: guiaDe(d.s, paraEspecie(m.especie)) }; };

export const pantallasEmergencia = {
  emergencia: {
    color: ROJO,
    pinta() {
      const l = c.mascotas();
      return h`<div class="em-cab"><h1>Emergencia</h1><button class="bt f" data-a="llamarYa">${ic('phone', 23)}Llamar al veterinario</button></div>
        <div class="px"><h2 class="hh">¿Quién?</h2>${l.length ? h`<div class="quienes">${l.map((m) => cuadro(m, l.length < 5))}</div>` : ''}
        ${l.length ? h`<button class="enlace" data-a="otroAnimal">Es otro animal</button>` : h`<div class="especies">${[...CON_GUIA, 'otra'].map((e) => h`<button data-a="${a(e === 'otra' ? 'guia' : 'que', { e, ...(e === 'otra' && { s: 'basica' }) })}">${ic(ESPECIES[e].icono, 44)}<b>${e === 'otra' ? 'Otro animal' : ESPECIES[e].nombre}</b></button>`)}</div>`}</div>`;
    },
  },
  que: {
    sinBarra: true, clase: 'con-pie',
    pinta(d) {
      const m = quien(d);
      return h`<header class="cab"><button class="redondo" data-a="volver" aria-label="Volver">${ic('arrow-left:b', 25)}</button>${m.id ? cara(m, 44) : ic(ESPECIES[m.especie].icono, 34)}<h1>¿Qué le pasó${m.id ? ` a ${m.nombre}` : ''}?</h1></header>
        <div class="px"><div class="situaciones">${SITUACIONES.map((s) => situacion(s.id, m.especie)).map((s) => h`<button data-a="${a('guia', { ...d, s: s.id })}">${ic(s.icono, 30)}<b>${decir(s.titulo, m)}</b></button>`)}</div></div>${pie()}`;
    },
  },
  guia: {
    sinBarra: true, clase: 'guia',
    color: (d) => (SALIDAS[guiaDe(d.s, paraEspecie(quien(d).especie)).pasos[(d.camino ?? [''])[(d.camino ?? ['']).length - 1]]?.salida]?.color === 'rojo' ? ROJO : undefined),
    pinta(d) { const g = guiaDe(d.s, paraEspecie(quien(d).especie)); d.camino ??= saltar(g, empezar(g).camino, quien(d)); return pantallaGuia(d); },
    lista: (m, d) => andar(m, guiaDe(d.s, paraEspecie(quien(d).especie)).pasos[d.camino.at(-1)]),
    alVolver(d) { const r = atras({ camino: d.camino }); if (!r) return false; d.camino = r.camino; d.y = 0; marco.pintar(); return true; },
  },
  chocolate: {
    sinBarra: true, clase: 'con-pie',
    pinta(d) {
      const m = quien(d), p = d.gramosPerro ? { gramos: d.gramosPerro } : d.m && c.peso(d.m), t = TIPOS.find((x) => x.id === d.tipo), r = t && d.gramos && p ? chocolate(d.tipo, d.gramos, p.gramos) : null, dias = p?.fecha && diasEntre(p.fecha, c.hoy());
      const f = (que, titulo, valor, tag = '') => h`<button class="fil" data-a="choco|${que}"><span class="d"><small>${titulo}</small><b class="${!valor && 'gris'}">${valor || 'Elige'}</b></span>${tag}${ic('caret-down:b', 21)}</button>`;
      const x = r && SALIDAS[r.salida], pc = r && Math.min(100, (r.mgKg / 80) * 100);
      return h`<header class="cab"><button class="redondo" data-a="volver" aria-label="Volver">${ic('arrow-left:b', 25)}</button>${m.id && cara(m, 42)}<h1>Comió chocolate</h1></header><div class="px">
        ${f('tipo', 'Cuál', t?.titulo)}${f('gramos', 'Cuánto', d.gramos && `${d.gramos} gramos`)}${f('peso', m.id ? `Cuánto pesa ${m.nombre}` : 'Cuánto pesa', p && escribirPeso(p.gramos), dias > 0 ? h`<span class="tag ${dias > 30 && 'r'}">hace ${dias} ${dias === 1 ? 'día' : 'días'}</span>` : '')}
        ${r ? h`<div class="resultado"><h2>${x.titulo}</h2><p>${decimal(r.mgKg)} mg por cada kilo. ${r.salida === 'ahora' ? `Desde ${LIMITE} ya hay que ir.` : `Está por debajo de ${LIMITE}, pero cada perro reacciona distinto. Tu veterinario decide.`}</p>
          <div class="escala"><i style="width:${pc}%"></i>${[25, 50, 75].map((n) => h`<s style="left:${n}%"></s>`)}</div><div class="marcas"><span>0</span><span style="left:25%">20</span><span style="left:50%">40</span><span style="left:75%">60</span><span style="right:0">80</span></div></div>
          <p class="gris chico">A ${m.nombre} le bastan ${r.bastan} g de ese chocolate para llegar al límite. El cálculo solo puede apurarte: nunca dice que no pasa nada.</p>` : h`<div class="nota">${ic('phone', 26)}<div><b>Si tienes dudas, llama primero</b>La cuenta tarda más que la llamada.</div></div>`}
        <button class="enlace" data-a="fuentes|merckChocolate">De dónde sale esto</button></div>${pie()}`;
    },
  },
};

export const accionesEmergencia = {
  guiaSigue(i) {
    const { d, m, g } = pasoActual();
    d.camino = saltar(g, avanzar(g, { camino: d.camino }, Number(i)).camino, m);
    marco.actual().y = 0;
    marco.cambiar({ camino: d.camino });
    document.querySelector('#pantalla').scrollTop = 0;
  },
  guiaAtras: () => { marco.volver(); },
  llamarYa: () => { const { d } = marco.actual(); return llamar(d.m ? c.mascota(d.m) : undefined); },
  avisarYa() {
    const { p, d } = marco.actual(), m = d.m || d.e ? quien(d) : actual() ?? { nombre: 'mi mascota', especie: 'perro' };
    if (p === 'chocolate') { const t = TIPOS.find((x) => x.id === d.tipo), kg = d.gramosPerro ? { gramos: d.gramosPerro } : d.m && c.peso(d.m); return escribir(m, (x) => mensaje({ contacto: x, mascota: m, peso: kg, paso: `comió ${d.gramos ? `${d.gramos} g de ` : ''}${t?.dice ?? 'chocolate'}`, medicinas: m.id ? c.medicinas(m.id) : [], ahora: c.ahora() })); }
    return escribir(m, (x) => (d.s ? paraVeterinario(d, x) : mensaje({ contacto: x, mascota: m, peso: m.id && c.peso(m.id), paso: 'necesita que l{o} vean', medicinas: m.id ? c.medicinas(m.id) : [], ahora: c.ahora() })));
  },
  async otroAnimal() {
    const e = await marco.elegir('¿Qué animal es?', [...CON_GUIA, 'otra'].map((x) => [x, ESPECIES[x].icono, x === 'otra' ? 'Otro' : ESPECIES[x].nombre]));
    if (e) marco.ir(e === 'otra' ? 'guia' : 'que', { e, ...(e === 'otra' && { s: 'basica' }) });
  },
  async choco(que) {
    const { d } = marco.actual();
    if (que === 'tipo') { const v = await marco.elegir('¿Qué chocolate era?', TIPOS.map((t) => [t.id, 'cookie', t.titulo, t.detalle])); if (v) { marco.cambiar({ tipo: v }); if (!d.gramos) return accionesEmergencia.choco('gramos'); } }
    if (que === 'gramos') { const v = await marco.elegir('¿Cuánto, más o menos?', [...CANTIDADES.map(([g, t]) => [g, 'cookie', t, `${g} gramos`]), ['otro', 'pencil-simple', 'Otra cantidad']]); if (v === 'otro') marco.ir('gramos', { que: 'gramos' }); else if (v) marco.cambiar({ gramos: Number(v) }); }
    if (que === 'peso') marco.ir('gramos', { que: 'peso', m: d.m });
  },
  fuentes(lista) {
    marco.hoja(() => h`<h2>De dónde sale esto</h2><p class="gris">Escrito con nuestras palabras a partir de estas páginas, leídas el ${fechaLarga(LEIDAS)}. Falta que lo revise un veterinario.</p><div class="menu">${String(lista).split(',').filter((k) => FUENTES[k]).map((k) => h`<button data-a="abrirFuente|${k}">${ic('book-open-text', 26)}<span><b>${FUENTES[k].de}</b><small>${FUENTES[k].titulo}</small></span></button>`)}</div>`);
  },
  abrirFuente: (k) => { puente.abrirEnlace(FUENTES[k].url); },
};
