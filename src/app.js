/** Arranque: abre los datos, junta las pantallas y escucha al teléfono. */
import ICONOS from 'iconos';
import { conIconos, h, ic } from '../nucleo/js/html.js';
import { accionesDelMarco, cabecera, campo, marco, texto } from '../nucleo/js/marco.js';
import { escuchar, puente } from '../nucleo/js/puente.js';
import { reloj } from '../nucleo/js/reloj.js';
import { MINUTO } from '../nucleo/js/fechas.js';
import { aMilesimas } from '../nucleo/js/numeros.js';
import { respaldo } from '../nucleo/js/pantallas/respaldo.js';
import { alarmas } from '../nucleo/js/pantallas/alarmas.js';
import { ARCHIVO, abrirDatos, ajustar, base, c, caraDeAviso, enUso, limpiar, recogerNotas, sincronizar } from './datos.js';
import { pantallasHoy, accionesHoy } from './pantallas/hoy.js';
import { pantallasEmergencia, accionesEmergencia } from './pantallas/emergencia.js';
import { pantallasFicha, accionesFicha } from './pantallas/ficha.js';
import { pantallasPapeles, accionesPapeles } from './pantallas/papeles.js';
import { pantallasRecetas, accionesRecetas } from './pantallas/recetas.js';
import { pantallasHeridas, accionesHeridas } from './pantallas/heridas.js';
import { pantallasRecuerdos, accionesRecuerdos, conFotos } from './pantallas/recuerdos.js';
import { pantallasCursos, accionesCursos } from './pantallas/cursos.js';
import { pantallasAjustes, accionesAjustes, conLlave, ponerCandado } from './pantallas/ajustes.js';
import { accionesLicencias, pantallasLicencias } from '../nucleo/js/pantallas/licencias.js';
import { pantallasHoja, accionesHoja } from './hoja.js';

conIconos(ICONOS);
const PESTANAS = [['hoy', 'house', 'house:r', 'Hoy'], ['ficha', 'identification-card', 'identification-card:r', 'Ficha'], ['emergencia', 'siren', 'siren', 'Emergencia'], ['recuerdos', 'images', 'images:r', 'Recuerdos'], ['cursos', 'graduation-cap', 'graduation-cap:r', 'Cursos']];
const barra = (p) => h`<nav class="nav">${PESTANAS.map(([id, i, linea, t]) => (id === 'emergencia' ? h`<button class="em" data-a="pestana|${id}"><i>${ic('siren', 34)}</i>${t}</button>` : h`<button class="${p === id && 'on'}" data-a="pestana|${id}" ${p === id && 'aria-current="page"'}>${ic(p === id ? i : linea, 27)}${t}</button>`))}</nav>`;

/** Ajustes de este teléfono, que no viajan en el respaldo. */
const DE_ESTE = new Set(['candado', 'tarde', 'estreno', 'actual']);
let traido = null;
const copia = respaldo({
  app: 'mascotas', nombre: 'JJ Mascotas',
  archivos() {
    const l = puente.lista(), usa = enUso();
    return [{ nombre: ARCHIVO, tamano: l[ARCHIVO], leer: async () => new TextEncoder().encode(base.texto()) }, ...Object.keys(l).filter((n) => usa.has(n)).map((n) => ({ nombre: n, tamano: l[n], leer: () => puente.bytes(n) }))];
  },
  ultimo: () => (c.ajuste('respaldo') ? { cuando: Number(c.ajuste('respaldo')), bytes: Number(c.ajuste('respaldoBytes') ?? 0) } : null),
  llaves: () => JSON.parse(c.ajuste('llaves') ?? 'null'), guardarLlaves: (x) => ajustar('llaves', JSON.stringify(x)),
  hecho({ cuando, bytes }) { ajustar('respaldo', cuando); ajustar('respaldoBytes', bytes); sincronizar(); },
  traer: async (nombre, b) => { if (nombre === ARCHIVO) traido = new TextDecoder().decode(b); else if (/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/.test(nombre)) await puente.guardarArchivo(nombre, b); },
  async terminar() { base.combinar(traido, { omitir: (t, f) => t === 'ajustes' && DE_ESTE.has(f.clave) }); traido = null; for (const m of c.mascotas()) if (m.foto) await caraDeAviso(m); sincronizar(true); },
  costo: new URLSearchParams(location.search).has('prueba') ? { m: 1024, t: 1, p: 1 } : undefined,
});
const suena = alarmas({ nombre: 'JJ Mascotas', avisos: () => c.avisos(), sincronizar, prueba: { titulo: 'Prueba', texto: 'Así van a sonar sus medicinas', si: 'Sonó bien' } });

const pantallas = {
  ...pantallasHoy, ...pantallasEmergencia, ...pantallasFicha, ...pantallasPapeles, ...pantallasRecetas, ...pantallasHeridas, ...pantallasRecuerdos, ...pantallasCursos, ...pantallasAjustes, ...pantallasHoja, ...pantallasLicencias, ...copia.pantallas, ...suena.pantallas,
  gramos: { sinBarra: true, pinta: (d) => h`${cabecera(d.que === 'peso' ? '¿Cuánto pesa?' : '¿Cuántos gramos?')}<form data-f="gramos">${campo('n', d.que === 'peso' ? 'Más o menos, en kilos' : 'Gramos de chocolate', texto('n', '', { modo: 'decimal', unidad: d.que === 'peso' ? 'kg' : 'g', maximo: 7 }), { ayuda: d.que === 'peso' ? 'Si dudas, pon el menor: es más seguro.' : 'En el empaque dice cuánto pesa la tableta.' })}<button class="bt f" type="submit">Listo</button></form>` },
};
const acciones = {
  ...accionesDelMarco, ...accionesHoy, ...accionesEmergencia, ...accionesFicha, ...accionesPapeles, ...accionesRecetas, ...accionesHeridas, ...accionesRecuerdos, ...accionesCursos, ...accionesAjustes, ...accionesHoja, ...accionesLicencias, ...copia.acciones, ...suena.acciones,
  pestana: (p) => { if (marco.actual().p !== p) marco.ir(p, {}, { limpio: true }); else document.querySelector('#pantalla').scrollTo({ top: 0, behavior: 'smooth' }); },
  gramos(f) { const v = aMilesimas(f.get('n')), { d } = marco.actual(); if (!v) return marco.avisar('Escribe solo el número'); marco.volver(); marco.cambiar(d.que === 'peso' ? { gramosPerro: v } : { gramos: Math.max(1, Math.round(v / 1000)) }); },
};

const LIBRES = new Set(['candado', 'emergencia', 'que', 'guia', 'chocolate', 'gramos']);
/** Con el candado puesto, solo se llega a la emergencia. */
const paso = (p, d) => (conLlave && !LIBRES.has(p) ? ['candado', p === 'hoy' ? {} : { sigue: [p, d] }] : [p, d]);

/** Se abrió desde un aviso, el botón rojo, un atajo o «Compartir». */
async function atender() {
  const x = puente.pedido();
  if (!x) return;
  if (x.recibidos) {
    const l = [];
    for (let i = 0; i < x.recibidos.length; i++) if (x.recibidos[i].startsWith('image/')) l.push(await puente.recibido(i));
    if (!l.length) return void marco.avisar('Solo se pueden guardar fotos');
    if (!c.mascotas().length) return void marco.avisar('Primero agrega a tu mascota');
    conFotos(l);
    return void marco.ir('recuerdoForma');
  }
  const [p, id] = String(x.ir).split('/');
  if (!pantallas[p]) return;
  if (id) { const de = { receta: 'tratamientos', herida: 'heridas', documento: 'documentos', visita: 'visitas' }[p], f = de && base.uno(de, id); if (!f) return; ajustar('actual', f.mascota); }
  marco.ir('hoy', {}, { limpio: true });
  if (p !== 'hoy') marco.ir(p, id ? { id } : {});
}

async function empezar() {
  const q = new URLSearchParams(location.search);
  if (!puente.android && q.get('ahora')) reloj.fijar(new Date(q.get('ahora')).getTime());
  await abrirDatos();
  if (c.ajuste('candado') === '1') ponerCandado(true);
  const inicio = conLlave ? 'candado' : c.mascotas().length || base.papelera().length ? 'hoy' : 'bienvenida';
  marco.iniciar({ raiz: document.querySelector('#app'), pantallas, acciones, barra, inicio: 'hoy', paso, color: (x) => { const v = x ?? '#FFFFFF'; puente.barra(v, v !== '#D0021B'); document.querySelector('meta[name=theme-color]').content = v; } });
  if (inicio !== 'hoy') marco.ir(inicio, {}, { limpio: true });
  sincronizar();
  let fuera = 0;
  escuchar('pausa', () => { fuera = performance.now(); });
  escuchar('vuelta', () => { if (c.ajuste('candado') === '1' && fuera && performance.now() - fuera > 2 * MINUTO && !LIBRES.has(marco.actual().p)) { ponerCandado(true); marco.ir('candado', {}, { limpio: true }); } fuera = 0; if (recogerNotas() || marco.actual().p === 'hoy' || marco.actual().p === 'alarmas') marco.pintar(); });
  escuchar('aviso', () => { if (recogerNotas()) marco.pintar(); });
  escuchar('pedido', atender);
  window.telefonoAtras = () => marco.volver();
  if (!puente.android && q.has('ejemplo') && inicio === 'bienvenida') await acciones.ejemplo();
  await atender();
  setTimeout(limpiar, 4000);
  if (!puente.android) { window.app = { base: () => base, c, marco, reloj, puente }; document.addEventListener('keydown', (e) => e.key === 'Escape' && marco.volver()); }
}
empezar();
