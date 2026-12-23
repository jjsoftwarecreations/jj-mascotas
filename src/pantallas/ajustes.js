/** Ajustes, papelera, candado y la primera vez. */
import { aFecha, diasEntre, fechaCorta, fechaLarga } from '../../nucleo/js/fechas.js';
import { cabecera, vacio } from '../../nucleo/js/marco.js';
import { contar } from '../../nucleo/js/numeros.js';
import { a, c, fila, h, ic, marco, puente } from '../comun.js';
import { ESPECIES } from '../reglas/especies.js';
import { FUENTES, LEIDAS } from '../contenido/fuentes.js';
import { ajustar, base, diasSinRespaldo, guardar, sincronizar } from '../datos.js';
import { cargarEjemplo, hayEjemplo, quitarEjemplo } from '../ejemplo.js';

const COSAS = { mascotas: ['paw-print', (f) => f.nombre], documentos: ['certificate', (f) => f.titulo], visitas: ['stethoscope', (f) => f.motivo], tratamientos: ['pill', (f) => f.nombre], heridas: ['bandaids', (f) => f.titulo], fotosHerida: ['camera', (f) => `Foto del ${fechaCorta(f.fecha)}`], recuerdos: ['images', (f) => f.texto || 'Recuerdo'], contactos: ['phone', (f) => f.nombre] };
export let conLlave = false;
export const ponerCandado = (x) => { conLlave = x; };

export const pantallasAjustes = {
  ajustes: {
    sinBarra: true,
    pinta() {
      const faltan = puente.faltantes(), r = diasSinRespaldo(), candado = c.ajuste('candado') === '1', papelera = delaPapelera().length;
      return h`${cabecera('Ajustes')}<div class="px">
        ${fila(a('respaldo'), 'cloud-check', 'Respaldo', r === null ? 'Todavía no hay una copia fuera del teléfono' : r === 0 ? 'La última copia es de hoy' : `La última copia es de hace ${contar(r, 'día', 'días')}`)}
        ${fila(a('alarmas'), 'bell-ringing', 'Alarmas', faltan.length ? h`<span class="rojo">Falta un permiso</span>` : 'Listas para sonar. Pruébalas aquí')}
        ${fila('candado', 'fingerprint', 'Candado con huella', candado ? 'Puesto. La emergencia abre sin él' : 'Sin poner', h`<span class="interruptor ${candado && 'on'}" role="switch" aria-checked="${candado}"></span>`)}
        ${fila('botonInicio', 'siren', 'Botón rojo en la pantalla de inicio', 'La emergencia, a un toque desde fuera')}
        ${fila(a('contactos'), 'phone', 'A quién llamo', contar(c.contactos().length, 'número', 'números'))}
        ${fila(a('papelera'), 'trash', 'Papelera', papelera ? contar(papelera, 'cosa', 'cosas') : 'Vacía')}
        ${fila('ejemplo', 'flask', hayEjemplo() ? 'Quitar los datos de ejemplo' : 'Cargar datos de ejemplo', hayEjemplo() ? 'Se van Luna, Copo y Milo, con todo lo suyo' : 'Tres mascotas inventadas, para probar todo')}
        ${fila(a('fuentes'), 'book-open-text', 'De dónde sale cada dato', c.guiasViejas() ? h`<span class="rojo">Tienen más de un año: pide la versión al día</span>` : `${Object.keys(FUENTES).length} fuentes veterinarias`)}
        <p class="gris chico">JJ Mascotas ${puente.version()}. Hecha por JJ Software Creations. No tiene permiso de internet: nada sale de tu teléfono sin que tú lo toques.</p>
        <p class="gris chico"><b>No reemplaza a tu veterinario.</b> Las guías salen de fuentes veterinarias y todavía no las revisa uno.</p></div>`;
    },
  },

  papelera: {
    sinBarra: true,
    pinta() {
      const l = delaPapelera();
      return h`${cabecera('Papelera')}<div class="px">${l.length ? h`<p class="intro">Lo que borras se queda aquí 90 días.</p>${l.map(({ tabla, fila: f }) => h`<div class="fil"><span class="ico">${ic(COSAS[tabla][0], 25)}</span><span class="d"><b>${COSAS[tabla][1](f)}</b><small>Quedan ${contar(Math.max(0, 90 - diasEntre(aFecha(f.borrado), c.hoy())), 'día', 'días')}</small></span><button class="bt c b" data-a="restaurar|${tabla}|${f.id}">Recuperar</button></div>`)}` : vacio('trash', 'Está vacía', 'Lo que borres se queda aquí 90 días.')}</div>`;
    },
  },

  fuentes: {
    sinBarra: true,
    pinta: () => h`${cabecera('Fuentes')}<div class="px"><p class="intro">Cada paso de las guías dice de cuáles salió. Están escritas con nuestras palabras.</p><p class="gris">Leídas el ${fechaLarga(LEIDAS)}. Las guías cambian: cuando cumplan un año, la app te avisa para actualizarlas.</p>${Object.entries(FUENTES).sort(([, x], [, y]) => x.de.localeCompare(y.de)).map(([k, x]) => h`<button class="fil" data-a="abrirFuente|${k}"><span class="d"><b>${x.de}</b><small>${x.titulo}</small></span>${ic('arrow-square-out', 21)}</button>`)}<h2 class="hs">Fotos, letras e iconos</h2><p class="gris chico">Las fotos de ejemplo son de dominio público: la perra, de Rodion Kutsaev; el conejo, de Ray Hennessy; el gato, de Stefan van der Walt. Letras Gabarito y Hanken Grotesk, licencia OFL. Iconos Phosphor, licencia MIT.</p><button class="enlace" data-a="licencias">Ver las licencias completas</button></div>`,
  },

  bienvenida: {
    sinBarra: true, clase: 'bienvenida', color: () => '#DCEF2E',
    pinta: () => h`<div class="saludo"><div class="animales">${['dog', 'rabbit', 'cat'].map((e) => ic(e, 74))}</div><h1>JJ Mascotas</h1><p>Su carné, sus medicinas y sus fotos. Y si algo pasa, qué hacer.</p>
      <button class="bt f" data-a="${a('mascota', { nueva: true, sigue: 'primeros' })}">Empezar</button><button class="bt b f" data-a="ejemplo">Verla con datos de ejemplo</button><button class="enlace" data-a="${a('traerRespaldo')}">Ya la usaba: traer una copia</button>
      <button class="bt r f abajo" data-a="${a('emergencia')}">${ic('siren', 24)}Es una emergencia</button></div>`,
  },
  primeros: {
    sinBarra: true,
    pinta() {
      const n = c.contactos().length, faltan = puente.faltantes().length;
      const f = (hecho, icono, t, x, accion) => h`<button class="fil" data-a="${accion}"><span class="ico ${hecho && 'm'}">${ic(hecho ? 'check:b' : icono, 26)}</span><span class="d"><b>${t}</b><small>${x}</small></span>${ic('caret-right:b', 19)}</button>`;
      return h`<header class="cab raiz"><h1>Ya casi</h1></header><div class="px"><p class="intro">Dos cosas que conviene tener antes de necesitarlas.</p>
        ${f(n > 1, 'phone', 'A quién llamas', n ? `${contar(n, 'número guardado', 'números guardados')}. Que uno atienda de madrugada` : 'Su veterinario y uno que atienda de madrugada', a('contacto', { nuevo: true }))}
        ${f(!faltan, 'bell-ringing', 'Que las alarmas suenen', faltan ? 'Falta dar permiso' : 'Listas', a('alarmas', { sigue: true }))}
        <button class="bt f" data-a="pestana|hoy">Entrar</button></div>`;
    },
  },

  candado: {
    sinBarra: true, clase: 'bienvenida', color: () => '#DCEF2E',
    pinta: () => h`<div class="saludo"><div class="animales">${ic(ESPECIES[c.mascotas()[0]?.especie ?? 'perro'].icono, 100)}</div><h1>JJ Mascotas</h1><button class="bt f" data-a="abrirCandado">${ic('fingerprint', 24)}Abrir</button><button class="bt r f abajo" data-a="${a('emergencia')}">${ic('siren', 24)}Emergencia</button></div>`,
  },
};

/** Sin repetir lo que se borró junto con algo más grande. */
const delaPapelera = () => { const l = base.papelera(), con = new Set(l.map((x) => x.fila.id)); return l.filter(({ tabla, fila: f }) => COSAS[tabla] && !con.has(f.mascota) && !con.has(f.herida) && !con.has(f.receta) && !(f.mascotas ?? []).some((m) => con.has(m))); };

export const accionesAjustes = {
  restaurar(tabla, id) { guardar((tx) => tx.restaurar(tabla, id)); marco.pintar(); marco.avisar('Recuperado'); },
  async candado() {
    const puesto = c.ajuste('candado') === '1';
    if (!puesto && !puente.hayHuella() && puente.android) return marco.avisar('Este teléfono no tiene una huella guardada');
    const r = await puente.huella('candado', puesto ? 'Quitar el candado' : 'Poner el candado');
    if (!r.ok) return;
    ajustar('candado', puesto ? '0' : '1');
    marco.pintar();
  },
  async abrirCandado() {
    const r = await puente.huella('candado', 'Abrir JJ Mascotas');
    if (r.porque === 'sin bloqueo') { ajustar('candado', '0'); marco.avisar('El teléfono ya no tiene bloqueo: se quitó el candado'); } else if (!r.ok) return;
    conLlave = false;
    const sigue = marco.actual().d.sigue;
    marco.ir('hoy', {}, { limpio: true });
    if (sigue) marco.ir(...sigue);
  },
  async botonInicio() {
    if (!puente.ponerBoton()) marco.hoja(() => h`<h2>Botón rojo en el inicio</h2><ol class="lista"><li>Deja el dedo en un espacio vacío de la pantalla de inicio.</li><li>Toca <b>Widgets</b>.</li><li>Busca <b>JJ Mascotas</b> y arrastra el botón.</li></ol><button class="bt f" data-a="cerrarHoja">Entendido</button>`);
  },
  async ejemplo() {
    if (hayEjemplo()) {
      if (!(await marco.confirmar({ titulo: '¿Quitar los datos de ejemplo?', texto: 'Lo tuyo no se toca.', si: 'Quitar' }))) return;
      quitarEjemplo(); sincronizar();
      marco.ir(c.mascotas().length ? 'ajustes' : 'bienvenida', {}, { limpio: true });
      return marco.avisar('Listo, quedó solo lo tuyo');
    }
    marco.avisar('Preparando a Luna, Copo y Milo');
    await cargarEjemplo();
    sincronizar();
    marco.ir('hoy', {}, { limpio: true });
  },
};
