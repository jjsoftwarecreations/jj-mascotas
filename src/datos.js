/** La base de la app abierta: se lee al empezar, se guarda en cada cambio y mantiene al día las alarmas. */
import { crearBase } from '../nucleo/js/base.js';
import { puente } from '../nucleo/js/puente.js';
import { reloj } from '../nucleo/js/reloj.js';
import { DIA, MINUTO } from '../nucleo/js/fechas.js';
import { crearArchivos } from '../nucleo/js/archivos.js';
import { chica } from '../nucleo/js/nombres.js';
import { ESQUEMA, archivosDe } from './esquema.js';
import { consultas } from './consultas.js';

export const ARCHIVO = 'datos.json';
export let base, c;

export async function abrirDatos() {
  await puente.listo();
  base = crearBase(ESQUEMA, { inicial: puente.leer(ARCHIVO), guardar: (t) => puente.guardar(ARCHIVO, t), ahora: () => reloj.ahora() });
  c = consultas(base, () => reloj.ahora());
  recogerNotas();
  if (!c.ajuste('estreno')) ajustar('estreno', reloj.ahora());
}

/** Un cambio de todo o nada. Después, las alarmas se vuelven a calcular. */
export function guardar(hacer) {
  const r = base.transaccion(hacer);
  sincronizar();
  return r;
}

let espera;
export function sincronizar(ya = false) {
  clearTimeout(espera);
  const f = () => puente.programar(c.avisos());
  if (ya) f(); else espera = setTimeout(f, 30);
}

export function ajustar(clave, valor) {
  base.transaccion((tx) => {
    const x = tx.todos('ajustes', (a) => a.clave === clave)[0], v = valor === undefined || valor === null ? undefined : String(valor);
    if (x) tx.cambiar('ajustes', x.id, { valor: v }); else tx.insertar('ajustes', { clave, valor: v });
  });
}

/** Lo que se contestó desde la alarma, con la app cerrada. */
export function recogerNotas() {
  const notas = puente.notas();
  if (!notas.length) return 0;
  const tarde = JSON.parse(c.ajuste('tarde') ?? '[]');
  base.transaccion((tx) => {
    for (const n of notas) {
      const [, receta, k] = /^t-(.+)-(\d+)$/.exec(n.id) ?? [], r = receta && tx.uno('tratamientos', receta);
      if (!r || r.borrado) continue;
      if (n.tipo === 'nosono' || (n.tipo === 'sono' && n.real - n.cuando > 2 * MINUTO)) tarde.push({ receta, cuando: n.cuando, real: n.tipo === 'sono' ? n.real : null });
      if (n.tipo === 'respuesta' && !tx.todos('tomas', (x) => x.receta === receta && x.n === Number(k)).length) tx.insertar('tomas', { receta, n: Number(k), estado: n.valor === 'si' ? 'dada' : 'omitida', cuando: n.real, motivo: n.valor === 'si' ? undefined : n.motivo || 'Sin motivo', cantidad: c.dosis(r).texto ?? undefined });
    }
  });
  if (tarde.length) ajustar('tarde', JSON.stringify(tarde.slice(-10)));
  puente.recogidas(notas.length);
  sincronizar();
  return notas.length;
}

// ---- fotos y papeles

export const archivos = crearArchivos();
export const { guardarFoto, url, urlChica } = archivos;
export { chica };

/** La cara que muestra la alarma con el teléfono bloqueado. */
export async function caraDeAviso(m) {
  await puente.fotoDeAviso(`cara_${m.id}.jpg`, m.foto ? new Blob([await puente.bytes(chica(m.foto))]) : null);
}

/** Saca de la papelera lo de hace más de 90 días y borra los archivos que ya nadie usa. */
export function limpiar() {
  base.vaciarPapelera();
  archivos.limpiar(enUso());
}
/** Las fotos y los papeles que alguna ficha todavía necesita, contando la papelera. */
export const enUso = () => new Set([...Object.keys(ESQUEMA.tablas).flatMap((t) => base.todos(t).flatMap(archivosDe)), ...base.papelera().flatMap((x) => archivosDe(x.fila))]);

/** ¿Hace cuántos días fue el último respaldo? null si nunca. */
export const diasSinRespaldo = () => { const r = Number(c.ajuste('respaldo') ?? 0); return r ? Math.floor((reloj.ahora() - r) / DIA) : null; };
