/** Datos inventados para probar la app: Luna, Copo y Milo no existen, y los números tampoco. */
import { HORA, aInstante, sumarDias } from '../nucleo/js/fechas.js';
import { puente } from '../nucleo/js/puente.js';
import { abrirImagen, achicar, miniatura } from '../nucleo/js/imagen.js';
import { base, c, caraDeAviso, chica, ajustar } from './datos.js';

const ES = (id) => String(id).startsWith('ej-');
export const hayEjemplo = () => c.mascotas().some((m) => ES(m.id));

/** Lo que se guarda, contado desde `hoy`. `ahora` sirve para que la última toma quede pendiente. */
export function datosDeEjemplo(hoy, ahora) {
  const d = (n) => sumarDias(hoy, n), t = (n, h, m = 0) => aInstante(d(n), h, m), luna = 'ej-luna', copo = 'ej-copo', milo = 'ej-milo', vera = 'ej-vera';
  const inicio = t(-6, 8), tomas = [];
  for (let n = 0; n < 14; n++) { const cuando = inicio + n * 12 * HORA; if (cuando < ahora - 2 * HORA) tomas.push({ id: `ej-toma-${n}`, receta: 'ej-receta', n, estado: n === 5 ? 'omitida' : 'dada', cuando: cuando + (n * 7 % 11) * 60_000, ...(n === 5 ? { motivo: 'No la quiso' } : { cantidad: '2,5 ml' }) }); }
  return {
    mascotas: [
      { id: luna, nombre: 'Luna', especie: 'perro', sexo: 'hembra', nacimiento: sumarDias(hoy, -2300), aproximada: true, esterilizada: true, microchip: '900 000 000 000 001', cuidado: 'Se lame la herida: usa el collar\nLe asustan los truenos', foto: 'ej-luna.jpg' },
      { id: copo, nombre: 'Copo', especie: 'conejo', sexo: 'macho', nacimiento: sumarDias(hoy, -800), foto: 'ej-copo.jpg', cuidado: 'Heno y agua a toda hora' },
      { id: milo, nombre: 'Milo', especie: 'gato', sexo: 'macho', nacimiento: sumarDias(hoy, -1500), esterilizada: true, alergias: 'Penicilina', foto: 'ej-milo.jpg' },
    ],
    pesos: [[-190, 11600], [-150, 11900], [-110, 12100], [-62, 12300], [-6, 12400]].map(([n, g], i) => ({ id: `ej-peso-${i}`, mascota: luna, fecha: d(n), gramos: g })).concat([[-90, 1750], [-12, 1850]].map(([n, g], i) => ({ id: `ej-pesoc-${i}`, mascota: copo, fecha: d(n), gramos: g })), [{ id: 'ej-pesom', mascota: milo, fecha: d(-41), gramos: 4300 }]),
    contactos: [
      { id: vera, nombre: 'Dra. Vera', rol: 'cabecera', numero: '099 000 0000', detalle: 'Lunes a sábado' }, { id: 'ej-24', nombre: 'Clínica de 24 horas', rol: 'urgencias', numero: '02 555 0100' },
      { id: 'ej-ana', nombre: 'Ana, la vecina', rol: 'cuidador', numero: '098 000 0000', detalle: 'Tiene llave de la casa' },
    ],
    documentos: [
      { id: 'ej-rabia', mascota: luna, tipo: 'vacuna', titulo: 'Antirrábica', puesto: sumarDias(d(23), -365), vence: d(23), contacto: vera, lote: 'A-0000', archivos: ['ej-carne.jpg'] }, { id: 'ej-multiple', mascota: luna, tipo: 'vacuna', titulo: 'Múltiple canina', puesto: d(-120), vence: d(245), contacto: vera, archivos: ['ej-carne.jpg'] },
      { id: 'ej-chip', mascota: luna, tipo: 'microchip', titulo: 'Microchip', puesto: d(-900), numero: '900 000 000 000 001' }, { id: 'ej-salud', mascota: copo, tipo: 'salud', titulo: 'Certificado de salud', puesto: d(-40), vence: d(-10), contacto: vera },
    ],
    visitas: [
      { id: 'ej-visita', mascota: luna, fecha: d(-7), motivo: 'Mordida en la pata', contacto: vera, nota: 'Lavó la herida y puso seis puntos. Antibiótico por 7 días. Collar hasta el control.', control: d(3) },
      { id: 'ej-visita2', mascota: luna, fecha: d(-120), motivo: 'Vacuna anual', contacto: vera }, { id: 'ej-visita3', mascota: copo, fecha: d(-40), motivo: 'Revisión de dientes', contacto: vera, nota: 'Todo bien. Más heno y menos pellets.' },
    ],
    tratamientos: [{ id: 'ej-receta', mascota: luna, nombre: 'Antibiótico', modo: 'peso', ugKg: 10_000, ugMl: 50_000, cadaHoras: 12, dias: 7, inicio, indicacion: 'con comida', contacto: vera, recetada: d(-7), archivos: [] }],
    tomas,
    heridas: [{ id: 'ej-herida', mascota: luna, titulo: 'Mordida, pata', desde: d(-7), estado: 'vigilada' }],
    fotosHerida: [{ id: 'ej-h1', herida: 'ej-herida', fecha: d(-7), archivo: 'ej-herida1.jpg' }, { id: 'ej-h4', herida: 'ej-herida', fecha: d(-4), archivo: 'ej-herida4.jpg', senales: { roja: false, caliente: false, hinchada: false, huele: false, pus: false } }],
    recuerdos: [
      { id: 'ej-r1', mascotas: [luna], fecha: d(-2), texto: 'Primera salida después de la mordida. Se echó entre las plantas y no quiso volver.', fotos: ['ej-luna.jpg'] },
      { id: 'ej-r2', mascotas: [copo], fecha: d(-16), texto: 'Descubrió el patio.', fotos: ['ej-copo.jpg'] }, { id: 'ej-r3', mascotas: [milo, luna], fecha: d(-55), texto: 'El día que Luna dejó que Milo durmiera en su cama.', fotos: ['ej-milo.jpg'] },
    ],
    cursos: [{ id: 'ej-c1', curso: 'conejo-bolitas', tarjeta: 5, terminado: true }, { id: 'ej-c2', curso: 'conejo-cargar', tarjeta: 2, terminado: false }, { id: 'ej-c3', curso: 'perro-herida', tarjeta: 6, terminado: true }],
  };
}
const FOTOS = { 'ej-luna.jpg': ['luna.jpg', [0.36, 0.3]], 'ej-copo.jpg': ['copo.jpg', [0.3, 0.4]], 'ej-milo.jpg': ['milo.jpg', [0.4, 0.4]], 'ej-herida1.jpg': ['herida1.jpg'], 'ej-herida4.jpg': ['herida4.jpg'], 'ej-carne.jpg': ['carne.jpg', [0.5, 0]] };

export async function cargarEjemplo() {
  for (const [nombre, [archivo, foco]] of Object.entries(FOTOS)) {
    const i = await abrirImagen(await (await fetch(`ejemplo/${archivo}`)).blob());
    await puente.guardarArchivo(nombre, await achicar(i, 1400));
    await puente.guardarArchivo(chica(nombre), await miniatura(i, 360, foco));
    i.close?.();
  }
  const datos = datosDeEjemplo(c.hoy(), c.ahora());
  base.transaccion((tx) => { for (const [tabla, filas] of Object.entries(datos)) for (const f of filas) { if (tabla === 'cursos' && tx.todos('cursos', (x) => x.curso === f.curso).length) continue; tx.insertar(tabla, f); } });
  ajustar('actual', 'ej-luna');
  for (const m of c.mascotas()) if (ES(m.id)) await caraDeAviso(m);
}

export function quitarEjemplo() {
  for (const m of c.mascotas()) if (ES(m.id)) puente.fotoDeAviso(`cara_${m.id}.jpg`, null);
  base.transaccion((tx) => { for (const m of tx.todos('mascotas', (x) => ES(x.id))) tx.borrar('mascotas', m.id); for (const x of tx.todos('contactos', (y) => ES(y.id))) tx.borrar('contactos', x.id); for (const x of tx.todos('cursos', (y) => ES(y.id))) tx.borrar('cursos', x.id); });
  base.transaccion((tx) => { for (const { tabla, fila } of base.papelera()) if (ES(fila.id) || ES(fila.receta) || ES(fila.herida) || ES(fila.mascota)) tx.quitar(tabla, fila.id); });
  for (const n of Object.keys(puente.lista())) if (ES(n)) puente.borrar(n);
}
