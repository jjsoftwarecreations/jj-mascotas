/** Los PDF que salen de la app: papeles escaneados y la hoja para quien cuide a la mascota. */
import { crearPdf, leerLetra, medidaJpeg } from '../nucleo/js/pdf.js';
import { matrizQr } from '../nucleo/js/qr.js';
import { fechaLarga, fechaCorta, aFecha, hora } from '../nucleo/js/fechas.js';
import { ultimaToma, tomasEntre } from '../nucleo/js/tomas.js';
import { bonito } from '../nucleo/js/telefono.js';
import { cabecera, campo, texto } from '../nucleo/js/marco.js';
import { actual, c, h, ic, marco, puente, resumen } from './comun.js';
import { estado } from './reglas/documentos.js';
import { decir } from './reglas/especies.js';
import { ajustar } from './datos.js';

let letras;
const cargarLetras = async () => (letras ??= Object.fromEntries(await Promise.all([['titulo', 'titulo.ttf'], ['texto', 'texto.ttf'], ['negrita', 'texto-b.ttf']].map(async ([k, f]) => [k, leerLetra(new Uint8Array(await (await fetch(`fuentes/${f}`)).arrayBuffer()))]))));

/** Una página por hoja escaneada, del tamaño de la hoja. */
export async function pdfDeHojas(titulo, fotos) {
  const p = crearPdf({ letras: await cargarLetras(), titulo });
  for (const f of fotos) { const m = medidaJpeg(f), e = Math.min(595 / m.ancho, 842 / m.alto); p.hoja(m.ancho * e, m.alto * e).foto(f, 0, 0, m.ancho * e, m.alto * e); }
  return p.terminar();
}

/** Lo que lleva la hoja, como texto: es lo mismo que guarda el código QR. */
export function datosDeHoja(m, quien = '') {
  const hoy = c.hoy(), t = c.ahora(), partes = [], extra = [];
  const med = c.activas(m.id).map((r) => { const d = c.dosis(r), hrs = [...new Set(tomasEntre(r, t, t + 864e5 * Math.max(1, r.cadaHoras / 24)).map((x) => hora(x.cuando)))].sort((a, b) => a.localeCompare(b, 'es', { numeric: true })), fin = ultimaToma(r); return `${hrs.length ? `A las ${hrs.join(', ').replace(/, ([^,]+)$/, ' y $1')}` : `Cada ${r.cadaHoras} horas`}: ${[r.nombre, d.texto ?? 'dosis por confirmar', r.indicacion].filter(Boolean).join(', ')}.${fin ? ` Hasta el ${fechaCorta(aFecha(fin))}.` : ''}`; });
  if (med.length) partes.push(['Medicina', med]);
  if (m.alergias) extra.push(`Alergias: ${m.alergias}`);
  if (m.cuidado) extra.push(...m.cuidado.split('\n').filter(Boolean));
  extra.push('No le des medicinas de personas');
  partes.push(['Cuidado con', extra]);
  const con = c.contactos(m.id).filter((x) => x.rol !== 'cuidador').slice(0, 4).map((x) => `${x.nombre}: ${bonito(x.numero)}`);
  if (quien) con.push(quien);
  if (con.length) partes.push(['Si pasa algo', con]);
  const vac = c.documentos(m.id).filter((d) => d.tipo === 'vacuna' && !d.renovado && d.vence).map((d) => `${d.titulo}: ${estado(d, hoy) === 'vencido' ? 'venció el' : 'vale hasta el'} ${fechaLarga(d.vence)}`);
  if (vac.length) partes.push(['Vacunas', vac]);
  return partes;
}

export async function pdfDeHoja(m, quien) {
  const p = crearPdf({ letras: await cargarLetras(), titulo: `${m.nombre}, para quien ${m.sexo === 'hembra' ? 'la' : 'lo'} cuide`, ancho: 419.53, alto: 595.28 }), partes = datosDeHoja(m, quien), x = 34, ancho = 419.53 - 68;
  p.hoja().caja(0, 0, 419.53, 14, { relleno: '#DCEF2E' });
  let X = x, y = 40;
  if (m.foto) { p.foto(await puente.bytes(m.foto.replace('.jpg', '_m.jpg')), x, y, 104, 104, { radio: 12 }); X = x + 120; }
  p.texto(m.nombre, X, y + 30, { letra: 'titulo', tamano: 32 });
  const mas = [resumen(m), m.raza, [m.esterilizada && decir('Esterilizad{o}', m), m.microchip && `Microchip ${m.microchip}`].filter(Boolean).join(', '), m.senas].filter(Boolean);
  let yy = y + 50; for (const l of mas) yy = p.parrafo(l, X, yy, 419.53 - X - 34, { letra: 'texto', tamano: 11, interlinea: 1.35 });
  y = Math.max(m.foto ? 172 : 100, yy + 12);
  const qr = matrizQr([`${m.nombre}. ${resumen(m)}`, ...partes.flatMap(([t, l]) => [`${t}:`, ...l])].join('\n').slice(0, 900)), lado = 96;
  for (const [t, l] of partes) {
    if (y > 470) { p.hoja().caja(0, 0, 419.53, 14, { relleno: '#DCEF2E' }); y = 50; }
    p.texto(t, x, y, { letra: 'titulo', tamano: 14.5 }); y += 18;
    for (const e of l) y = p.parrafo(e, x, y, ancho - (y > 430 ? 110 : 0), { letra: 'texto', tamano: 11.5 }) + 2;
    y += 10;
  }
  const q = lado / qr.length, qx = 419.53 - 34 - lado, qy = 595.28 - 34 - lado;
  for (let f = 0; f < qr.length; f++) for (let k = 0; k < qr.length; k++) if (qr[f][k]) { let n = 1; while (qr[f][k + n]) n++; p.caja(qx + k * q, qy + f * q, n * q + 0.05, q + 0.05, { relleno: '#000000' }); k += n; }
  p.texto('El código lleva estos mismos datos.', x, 595.28 - 48, { letra: 'texto', tamano: 9.5, color: '#595959' }).texto(`Hecha el ${fechaLarga(c.hoy())} con JJ Mascotas`, x, 595.28 - 36, { letra: 'texto', tamano: 9.5, color: '#595959' });
  return p.terminar();
}

export const pantallasHoja = {
  hoja: {
    sinBarra: true,
    pinta() {
      const m = actual(), partes = datosDeHoja(m, c.ajuste('quien') ?? '');
      return h`${cabecera(decir('Para quien {lo} cuide', m))}<div class="px"><div class="papel"><b class="titulo">${m.nombre}</b><p>${resumen(m)}</p>${partes.map(([t, l]) => h`<h3>${t}</h3>${l.map((x) => h`<p>${x}</p>`)}`)}</div></div>
        <form data-f="hoja">${campo('quien', 'Tu nombre y tu número', texto('quien', c.ajuste('quien'), { maximo: 60, pista: 'Ana: 099 000 0000' }), { opcional: true, ayuda: 'Va en «Si pasa algo».' })}<button class="bt f" type="submit">${ic('share-network', 21)}Compartir el PDF</button></form>`;
    },
  },
};
export const accionesHoja = {
  async hoja(f) {
    const m = actual(), quien = f.get('quien').trim();
    ajustar('quien', quien || undefined);
    await puente.compartir({ nombre: `${m.nombre}.pdf`.replace(/[^\p{L}\p{N} ._-]/gu, ''), tipo: 'application/pdf', bytes: await pdfDeHoja(m, quien) });
    marco.pintar();
  },
};
