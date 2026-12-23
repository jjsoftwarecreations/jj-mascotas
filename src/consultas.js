/** Lo que las pantallas preguntan a la base. No sabe de pantallas ni de Android: se prueba solo. */
import { DIA, HORA, aFecha, aInstante, diasEntre, sumarDias, sumarMeses } from '../nucleo/js/fechas.js';
import { avisosDeTomas, estadoToma, recetaActiva, respuestasDe, tomasEntre, totalTomas, ultimaToma } from '../nucleo/js/tomas.js';
import { dosisDe } from './reglas/dosis.js';
import { estado as estadoDoc, cuantoFalta, diasDeAviso } from './reglas/documentos.js';
import { fechasDeFoto, tocaFoto } from './reglas/heridas.js';
import { LEIDAS } from './contenido/fuentes.js';

export const MOTIVOS = ['La vomitó', 'No la quiso', 'Ya no había', 'La suspendió el veterinario'];
const porFecha = (a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : b.creado - a.creado);

export function consultas(base, ahora) {
  const hoy = () => aFecha(ahora()), c = {
    hoy, ahora,
    mascotas: () => base.todos('mascotas').sort((a, b) => a.creado - b.creado),
    mascota: (id) => base.uno('mascotas', id),
    pesos: (m) => base.todos('pesos', (p) => p.mascota === m).sort(porFecha),
    peso: (m) => c.pesos(m)[0],
    /** Los contactos que sirven para esta mascota, el de cabecera primero. */
    contactos: (m) => { const orden = ['cabecera', 'urgencias', 'cuidador', 'familia', 'otro']; return base.todos('contactos', (x) => !m || !x.mascotas?.length || x.mascotas.includes(m)).sort((a, b) => orden.indexOf(a.rol) - orden.indexOf(b.rol) || a.creado - b.creado); },
    veterinarios: (m) => c.contactos(m).filter((x) => x.rol === 'cabecera' || x.rol === 'urgencias'),
    ajuste: (k) => base.todos('ajustes', (x) => x.clave === k)[0]?.valor,
    /** ¿Ya pasó un año desde que se leyeron las fuentes de las guías? */
    guiasViejas: () => hoy() >= sumarMeses(LEIDAS, 12),

    recetas: (m) => base.todos('tratamientos', (r) => r.mascota === m).sort((a, b) => b.inicio - a.inicio),
    activas: (m) => c.recetas(m).filter((r) => recetaActiva(r, ahora())),
    dosis: (r) => dosisDe(r, c.peso(r.mascota), hoy(), ahora()),
    respuestas: (r) => respuestasDe(base.todos('tomas', (x) => x.receta === r.id), r),
    ultimaDada: (r) => base.todos('tomas', (x) => x.receta === r.id && x.estado === 'dada').sort((a, b) => b.cuando - a.cuando)[0]?.cuando,
    medicinas: (m) => c.activas(m).map((r) => ({ nombre: r.nombre, dosis: c.dosis(r).texto, ultima: c.ultimaDada(r) })),

    /** Las tomas de hoy, con su estado. De ayer, solo las que quedaron sin contestar. */
    tomasDeHoy(m) {
      const t = ahora(), ini = aInstante(hoy()), fin = ini + DIA - 1;
      return c.recetas(m).filter((r) => !r.suspendida).flatMap((r) => {
        const resp = c.respuestas(r), total = totalTomas(r);
        return tomasEntre(r, Math.max(ini - 12 * HORA, r.creado - 12 * HORA), fin).filter((x) => x.cuando >= ini || !resp.has(x.n)).map((x) => ({ receta: r, ...x, de: total, ultima: total !== null && x.n === total - 1, estado: estadoToma(x, resp, t), toma: resp.get(x.n) }));
      }).sort((a, b) => a.cuando - b.cuando);
    },

    documentos: (m) => base.todos('documentos', (d) => d.mascota === m).sort((a, b) => (a.vence ?? '9999') < (b.vence ?? '9999') ? -1 : 1),
    heridas: (m) => base.todos('heridas', (h) => h.mascota === m).sort((a, b) => (a.desde < b.desde ? 1 : -1)),
    fotos: (h) => base.todos('fotosHerida', (f) => f.herida === h).sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : a.creado - b.creado)),
    fotosPendientes: (m) => c.heridas(m).map((h) => ({ herida: h, fotos: c.fotos(h.id), toca: tocaFoto(h, c.fotos(h.id), hoy()) })).filter((x) => x.toca),
    visitas: (m) => base.todos('visitas', (v) => v.mascota === m).sort(porFecha),
    recuerdos: (m) => base.todos('recuerdos', (r) => !m || r.mascotas.includes(m)).sort(porFecha),
    avanceCurso: (id) => base.todos('cursos', (x) => x.curso === id)[0],

    /** Lo que se acerca: papeles por vencer o vencidos, controles y el peso que ya no sirve para la dosis. */
    pronto(m) {
      const h = hoy(), l = [];
      for (const d of c.documentos(m)) if (!d.renovado && ['por vencer', 'vencido'].includes(estadoDoc(d, h))) l.push({ que: 'documento', id: d.id, fecha: d.vence, titulo: `${d.vence < h ? 'Venció' : 'Vence'}: ${d.titulo}`, detalle: cuantoFalta(d, h), urge: d.vence < h });
      for (const v of c.visitas(m)) if (v.control && v.control >= h && diasEntre(h, v.control) <= 30) l.push({ que: 'visita', id: v.id, fecha: v.control, titulo: `Control: ${v.motivo}`, detalle: diasEntre(h, v.control) === 0 ? 'Es hoy' : `Faltan ${diasEntre(h, v.control)} días` });
      return l.sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
    },
    pesoViejo: (m) => { const p = c.peso(m); return !p || diasEntre(p.fecha, hoy()) > 30; },

    /** Toda la vida de una mascota, en orden. `que`: solo un tipo. */
    linea(m, que) {
      const dia = (f, tipo, icono, titulo, detalle, ir, foto) => ({ fecha: f.fecha ?? f.puesto ?? f.desde ?? aFecha(f.creado), creado: f.creado, tipo, icono, titulo, detalle, ir, foto });
      const l = [
        ...c.recuerdos(m).map((r) => dia(r, 'recuerdos', 'images', r.texto?.split('\n')[0] || 'Recuerdo', '', ['recuerdo', { id: r.id }], r.fotos?.[0])),
        ...c.visitas(m).map((v) => dia(v, 'visitas', 'stethoscope', v.motivo, v.contacto ? base.uno('contactos', v.contacto)?.nombre : v.donde, ['visita', { id: v.id }])),
        ...c.documentos(m).map((d) => dia(d, 'documentos', 'certificate', d.titulo, d.puesto ? '' : 'Guardado ese día', ['documento', { id: d.id }])),
        ...c.heridas(m).map((h) => dia(h, 'heridas', 'bandaids', h.titulo, h.estado === 'sanada' ? 'Sanada' : 'En seguimiento', ['herida', { id: h.id }], c.fotos(h.id).at(-1)?.archivo)),
        ...c.recetas(m).map((r) => dia({ fecha: aFecha(r.inicio), creado: r.creado }, 'medicinas', 'pill', r.nombre, r.quien || (r.contacto ? base.uno('contactos', r.contacto)?.nombre : ''), ['receta', { id: r.id }])),
      ];
      return l.filter((x) => !que || x.tipo === que).sort(porFecha);
    },

    /** Lo que Android tiene que hacer sonar en los próximos `dias`. */
    avisos(dias = 60) {
      const t = ahora(), hasta = t + dias * DIA, l = [], alas9 = (f) => aInstante(f, 9);
      for (const m of c.mascotas()) {
        const foto = m.foto ? `cara_${m.id}.jpg` : undefined;
        for (const r of c.activas(m.id)) {
          const total = totalTomas(r), lista = avisosDeTomas(r, base.todos('tomas', (x) => x.receta === r.id), t, hasta);
          for (const x of lista) {
            const ultima = total !== null && x.n === total - 1;
            const d = dosisDe(r, c.peso(m.id), aFecha(x.cuando), t);
            const pie = d.texto ? (total === 1 ? '' : ultima ? `La última de ${total}` : total ? `${x.n + 1} de ${total}` : '') : d.faltan.some((f) => f.startsWith('peso')) ? 'Falta su peso para calcular la dosis' : 'Abre la app para ver la dosis';
            l.push({ id: `t-${r.id}-${x.n}`, cuando: x.cuando, titulo: d.texto ? `${m.nombre}, ${d.texto}` : m.nombre, texto: [r.nombre, r.indicacion].filter(Boolean).join(', '), pie, foto, si: 'Dada', no: 'No se la di', pregunta: '¿Por qué no?', motivos: MOTIVOS, ir: `receta/${r.id}` });
          }
          const fin = ultimaToma(r);
          if (!r.sinAlarma && (fin === null || fin > hasta)) l.push({ id: `sigue-${r.id}`, cuando: hasta - 2 * DIA, titulo: 'Abre JJ Mascotas', texto: `Para que las alarmas de ${r.nombre} sigan sonando`, ir: `receta/${r.id}` });
        }
        for (const h of c.heridas(m.id)) if (h.estado !== 'sanada') {
          const fotos = c.fotos(h.id);
          for (const x of fechasDeFoto(h)) if (alas9(x.fecha) > t && alas9(x.fecha) <= hasta && !fotos.some((f) => f.fecha >= x.fecha)) l.push({ id: `h-${h.id}-${x.dia}`, cuando: alas9(x.fecha), titulo: `Foto de la herida de ${m.nombre}`, texto: `${h.titulo}, día ${x.dia}`, ir: `herida/${h.id}` });
        }
        for (const d of c.documentos(m.id)) if (d.vence && !d.renovado) for (const antes of new Set([diasDeAviso(d), 0])) {
          const cuando = alas9(sumarDias(d.vence, -antes));
          if (cuando > t && cuando <= hasta) l.push({ id: `d-${d.id}-${antes}`, cuando, titulo: antes ? `${d.titulo} de ${m.nombre}: faltan ${antes} días` : `Hoy vence: ${d.titulo} de ${m.nombre}`, texto: 'Pide la cita', ir: `documento/${d.id}` });
        }
        for (const v of c.visitas(m.id)) if (v.control) { const cuando = alas9(sumarDias(v.control, -1)); if (cuando > t && cuando <= hasta) l.push({ id: `v-${v.id}`, cuando, titulo: `Mañana es el control de ${m.nombre}`, texto: v.motivo, ir: `visita/${v.id}` }); }
      }
      const alAnio = alas9(sumarMeses(LEIDAS, 12));
      if (c.mascotas().length && alAnio > t && alAnio <= hasta) l.push({ id: `guias-${LEIDAS}`, cuando: alAnio, titulo: 'Las guías cumplen un año', texto: 'Pide la versión al día de JJ Mascotas', ir: 'fuentes' });
      const r = Number(c.ajuste('respaldo') ?? 0), base0 = r || Number(c.ajuste('estreno') ?? 0);
      if (base0 && c.mascotas().length) for (let k = 1; k <= 8; k++) { const cuando = alas9(sumarDias(aFecha(base0), 7 * k)) + HORA; if (cuando > t && cuando <= hasta) l.push({ id: `r-${base0}-${k}`, cuando, titulo: 'Respalda JJ Mascotas', texto: r ? `Tu última copia fue hace ${7 * k} días` : 'Todavía no tienes una copia fuera del teléfono', ir: 'respaldo' }); }
      return l.sort((a, b) => a.cuando - b.cuando).slice(0, 600);
    },
  };
  return c;
}
