/**
 * Los dibujos de guías y cursos. El animal va en negro, las manos y las cosas en blanco con borde, y lo que se mueve
 * con flechas. Están hechos con trazos gruesos para que se entiendan de un vistazo; ninguno muestra heridas.
 */
import { crudo, icono } from '../nucleo/js/html.js';

const N = '#000', B = '#fff', F = '#DCEF2E', R = '#D0021B';
const ln = (d, w, c = N) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** Un trazo blanco con borde negro: brazos, dedos, tubos. */
const br = (d, w, b = 5) => ln(d, w + b * 2) + ln(d, w, B);
const ov = (x, y, a, b, g = 0, c = N) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${g ? ` transform="rotate(${g} ${x} ${y})"` : ''}/>`;
const en = (x, y, dentro, e = 1, g = 0) => `<g transform="translate(${x} ${y})${g ? ` rotate(${g})` : ''}${e !== 1 ? ` scale(${e})` : ''}">${dentro}</g>`;
/** Un icono: negro, o blanco con borde. */
const ico = (n, x, y, t, { blanco = false, g = 0, c = N } = {}) => `<g transform="translate(${x} ${y})${g ? ` rotate(${g})` : ''} scale(${t / 256}) translate(-128 -128)" ${blanco ? `fill="${B}" stroke="${N}" stroke-width="${(11 * 256) / t}" paint-order="stroke" stroke-linejoin="round"` : `fill="${c}"`}>${icono(n)}</g>`;
const flecha = (d, x, y, g, c = N) => ln(d, 8, c) + en(x, y, `<path d="M0-15L15 0L0 15Z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`, 1, g);
const prohibido = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${R}" stroke-width="11"/><path d="M${x - r * 0.7} ${y - r * 0.7}L${x + r * 0.7} ${y + r * 0.7}" stroke="${R}" stroke-width="11" stroke-linecap="round"/>`;
const letras = (t, x, y, tam = 34, c = N) => `<text x="${x}" y="${y}" text-anchor="middle" font-weight="800" font-size="${tam}" fill="${c}">${t}</text>`;
const gota = (x, y, t = 26) => ico('drop', x, y, t, { blanco: true });
const suelo = (y = 172) => ln(`M22 ${y}H318`, 5);

const CARA = { perro: 'dog', gato: 'cat', conejo: 'rabbit', otra: 'paw-print' };
const cara = (e, x, y, t, o) => ico(CARA[e] ?? 'paw-print', x, y, t, o);

/** De pie, mirando a la izquierda. */
function pie(e) {
  if (e === 'conejo') return sentado();
  const g = e === 'gato', cola = g ? ln('M172 66C206 74 214 40 200 12', 10) : ln('M176 60C196 54 204 38 200 22', 10);
  const oreja = g ? `<path d="M30 16L33-10L49 8ZM48 10L58-10L63 18Z"/>` : ln('M54 12L64 34', 19, F) + ln('M54 12L63 32', 13);
  return `${cola}${ln('M68 72H160', g ? 40 : 46)}${ln('M64 64L48 34', g ? 25 : 31)}${ln('M66 92V142', 13)}${ln('M82 94V142', 13)}${ln('M150 90L146 114L151 142', 14)}${ln('M168 82L165 112L172 142', 14)}${ov(43, 27, 22, g ? 19 : 17)}${g ? ln('M28 32L23 33', 14) : ln('M34 31L13 36', 16)}${oreja}`;
}
/** Conejo sentado, de lado. */
const sentado = () => `${ov(196, 112, 13, 13)}${ov(132, 96, 60, 45)}${ln('M150 134H112', 18)}${ln('M84 116L80 134H66', 13)}${ov(72, 62, 28, 23, -14)}${ln('M84 44L104 0', 15)}${ln('M72 42L82-6', 19, F)}${ln('M72 42L82-6', 14)}`;
/** Acostado de lado, con el cuello estirado. */
function lado(e) {
  const g = e === 'gato', c = e === 'conejo';
  return `${c ? ov(238, 78, 13, 13) : ln(g ? 'M228 74C262 62 268 100 298 86' : 'M228 74C250 62 266 66 278 80', 10)}${ln('M92 76H204', g || c ? 50 : 60)}${ln('M88 68L56 54', g || c ? 25 : 32)}${ln('M100 100L80 142', 13)}${ln('M118 102L108 148', 13)}${ln('M190 100L206 144', 14)}${ln('M206 92L238 130', 14)}${ov(44, 48, 23, g ? 20 : 18, 10)}${g || c ? ln('M30 46L25 45', 14) : ln('M36 46L12 40', 16)}${c ? ln('M56 34L96 12', 14) + ln('M60 40L104 30', 13) : g ? `<path d="M38 32L48 8L58 34Z"/>` : ln('M54 36L70 22', 13)}`;
}
/** Visto desde arriba, echado sobre una toalla. */
const toalla = (x = 22, y = 14, w = 296, h = 164) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${B}" stroke="${N}" stroke-width="6"/>`;
/** Dos brazos que bajan y aprietan. */
const dosManos = (x, y) => br(`M${x - 46} -20L${x - 6} ${y - 8}`, 19) + br(`M${x + 46} -20L${x + 6} ${y - 8}`, 19) + br(`M${x - 20} ${y}H${x + 20}`, 15);

const D = {
  // ---- manos a la obra
  presionar: () => ln('M-20 150H360', 96) + br('M112 100H216', 34) + ln('M126 100H202', 2.5, '#9A9A9A') + ln('M126 90H202', 2.5, '#9A9A9A') + ln('M126 110H202', 2.5, '#9A9A9A') + br('M260 -20L196 66', 26) + br('M196 66C176 70 156 74 142 82', 17) + br('M200 78C184 84 170 88 158 92', 15) + flecha('M76 14V46', 76, 48, 90),
  lavar: (e) => ln('M-20 178H360', 66) + en(236, 58, `<path d="M-36-38H36L25 40H-25Z" fill="${B}" stroke="${N}" stroke-width="8" stroke-linejoin="round"/>`, 1, -112) + gota(186, 84, 30) + gota(170, 116, 27) + ln('M112 148Q136 140 160 149', 5, B) + cara(e, 62, 62, 84),
  abrigar: (e) => suelo(172) + en(26, 40, lado(e)) + `<path d="M108 96C150 66 230 64 272 98C292 118 292 150 290 170H98C94 140 96 116 108 96Z" fill="${B}" stroke="${N}" stroke-width="6" stroke-linejoin="round"/>` + ln('M134 98L128 158M170 88L166 160M206 88L208 160M242 98L250 158', 3, '#9A9A9A'),
  toalla: (e) => `<path d="M94 186C84 128 110 92 170 92S256 128 246 186Z" fill="${B}" stroke="${N}" stroke-width="7"/>` + ln('M108 116C150 148 202 160 244 152', 5) + ln('M100 142C140 168 178 178 214 180', 5) + cara(e === 'conejo' ? 'conejo' : e, 170, 66, 116),
  transportadora: (e) => `<rect x="72" y="42" width="196" height="132" rx="20" fill="${B}" stroke="${N}" stroke-width="8"/>` + ln('M136 40C136 14 204 14 204 40', 9) + `<rect x="100" y="66" width="140" height="92" rx="12" fill="${F}" stroke="${N}" stroke-width="6"/>` + cara(e, 170, 114, 82) + ln('M128 68V156M212 68V156', 5),
  empaque: () => ico('jar-label', 104, 98, 128, { blanco: true }) + ico('skull', 104, 118, 36) + ico('camera', 236, 98, 116) + letras('o', 170, 112, 30),
  boca: (e) => { const g = e === 'gato'; return ln('M214 76L148 52', 62) + ln('M150 52L84 38', g ? 34 : 38) + ln('M196 108L108 138', 24) + ln('M190 86L150 96', 40) + `<path d="M176 92C146 92 128 104 116 120" fill="none" stroke="${B}" stroke-width="13" stroke-linecap="round"/>` + (g ? `<path d="M186 36L206 -2L224 44Z"/>` : ln('M214 46L250 92', 34, F) + ln('M214 46L248 88', 25)) + ln('M232 90L340 150', 74) + flecha('M44 60V32', 44, 30, -90) + flecha('M44 122V148', 44, 150, 90); },
  balancear: (e) => en(114, 210, lado(e === 'conejo' ? 'gato' : e), 0.68, -90) + br('M104 -14L156 38', 17) + br('M236 -14L184 38', 17) + br('M146 46H196', 15) + ln('M74 74C66 104 72 132 92 150', 8) + en(92, 151, `<path d="M0-13L13 0L0 13Z" stroke="${N}" stroke-width="6" stroke-linejoin="round"/>`, 1, 42) + ln('M272 74C280 104 274 132 254 150', 8) + en(254, 151, `<path d="M0-13L13 0L0 13Z" stroke="${N}" stroke-width="6" stroke-linejoin="round"/>`, 1, 138),
  empujar: (e) => suelo(178) + en(30, 14, pie(e), 1.16) + br('M340 30C300 40 262 96 214 128', 22) + br('M340 96C300 104 262 132 222 134', 22) + `<circle cx="204" cy="132" r="19" fill="${B}" stroke="${N}" stroke-width="6"/>` + flecha('M184 116L154 92', 152, 90, -141, B),
  tabla: (e) => `<rect x="34" y="20" width="272" height="150" rx="10" fill="${B}" stroke="${N}" stroke-width="7"/>` + en(36, 18, lado(e), 0.94) + br('M-14 56H42', 17) + br('M-14 134H42', 17) + br('M354 56H298', 17) + br('M354 134H298', 17),
  cargarConejo: () => en(64, 24, sentado()) + br('M22 186C64 182 98 170 124 134', 21) + br('M330 178C286 186 244 184 206 168', 23) + br('M124 134L142 122', 17) + br('M206 168L182 168', 19),
  tarjeta: () => ln('M-20 178H360', 60) + ico('bug-beetle', 88, 56, 84, { g: -20 }) + ln('M168 146L174 122', 6) + ov(178, 116, 8, 11, 14) + `<g transform="translate(248 104) rotate(18)"><rect x="-54" y="-34" width="108" height="68" rx="9" fill="${B}" stroke="${N}" stroke-width="7"/><path d="M-54-10H54" stroke="${N}" stroke-width="13"/></g>` + flecha('M250 36H206', 204, 36, 180),
  // ---- calor y frío
  sombra: (e) => ico('umbrella', 206, 88, 178) + ico('sun', 66, 50, 82, { blanco: true }) + cara(e, 150, 142, 72),
  manguera: (e) => suelo(180) + en(98, 40, pie(e), 0.95) + `<g transform="translate(120 0) scale(-1 1)">${ico('shower', 66, 52, 100, { blanco: true })}</g>` + gota(146, 46, 27) + gota(186, 60, 27) + gota(222, 42, 27) + gota(258, 60, 27),
  ventilador: (e) => ico('fan', 88, 96, 132, { blanco: true }) + ln('M164 62C186 50 200 74 222 62M164 96C186 84 200 108 222 96M164 130C186 118 200 142 222 130', 8) + cara(e, 280, 96, 92),
  panos: (e) => suelo(178) + en(80, 28, pie(e), 1.03) + [[136, 78], [152, 116], [236, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="${B}" stroke="${N}" stroke-width="5"/>${ico('drop', x, y, 19)}`).join(''),
  pano: (e) => cara(e, 98, 98, 130) + ico('towel', 238, 104, 116, { blanco: true }) + ico('snowflake', 290, 46, 52),
  orejas: () => ico('rabbit', 170, 100, 176) + gota(98, 40, 34) + gota(118, 76, 26) + gota(242, 40, 34) + gota(222, 76, 26),
  // ---- calma y espacio
  despejar: (e) => cara(e, 170, 98, 96) + ico('chair', 52, 98, 80, { blanco: true }) + ico('lamp', 288, 98, 84, { blanco: true }) + flecha('M118 40H86', 84, 40, 180) + flecha('M222 40H254', 256, 40, 0),
  calma: (e) => toalla(20, 40, 262, 138) + en(26, 46, lado(e), 0.84) + ico('moon-stars', 296, 40, 74),
  lado: (e) => toalla() + en(34, 20, lado(e), 0.96),
  rcpChico: (e) => toalla() + en(34, 16, lado(e), 0.96) + br('M350 168C278 192 214 176 180 144', 27) + ['M144 66V104', 'M162 62V106', 'M180 62V108', 'M198 66V106'].map((d) => br(d, 11, 4)).join('') + br('M182 144C168 134 152 134 140 142', 15),
  rcpGrande: (e) => toalla(10, 26, 320, 158) + en(16, 30, lado(e), 1.04) + dosManos(166, 100) + flecha('M292 40V62', 292, 66, 90),
  soplar: (e) => ln('M210 128L330 152', 92) + ln('M222 112L150 104', 66) + ln('M152 106L104 106', 46) + (e === 'gato' ? `<path d="M206 86L216 40L244 84Z"/>` : ln('M232 92L266 138', 34, F) + ln('M232 92L264 134', 25)) + br('M124 190C124 158 128 138 140 116', 17) + br('M100 136H132', 13) + ico('wind', 52, 88, 92, { blanco: true }) + letras('x 2', 58, 164, 32),
  heno: () => ico('rabbit', 92, 96, 128) + ico('grains', 216, 78, 116) + ico('bowl-food', 262, 138, 78, { blanco: true }),
  // ---- cursos
  mirar: () => ln('M-20 170H360', 76) + ln('M126 146Q160 134 194 147', 6, B) + ico('magnifying-glass', 196, 92, 160, { blanco: true }),
  prohibido: (e, que = 'flask') => ico(que, 170, 95, 112, { blanco: true }) + prohibido(170, 95, 82),
  collar: (e) => `<path d="M170 150L64 26C120 2 220 2 276 26Z" fill="${B}" stroke="${N}" stroke-width="7" stroke-linejoin="round"/>` + cara(e, 170, 84, 112) + ln('M134 152H206', 13),
  foto: () => ico('camera', 114, 98, 148) + `<rect x="212" y="34" width="96" height="122" rx="10" fill="${B}" stroke="${N}" stroke-width="7"/>` + ln('M232 84Q260 74 288 86', 6) + `<circle cx="280" cy="126" r="14" fill="none" stroke="${N}" stroke-width="5"/>`,
  jadeo: (e) => cara(e, 144, 92, 156) + `<path d="M128 134V158C128 176 160 176 160 158V134Z" fill="${B}" stroke="${N}" stroke-width="6"/>` + ico('thermometer-hot', 270, 92, 108, { blanco: true }),
  mano: () => ico('sun', 66, 56, 88, { blanco: true }) + ico('hand-palm', 176, 92, 128) + ln('M88 170H318', 8) + letras('7 s', 278, 106, 42),
  carro: () => ico('car-profile', 178, 104, 158) + ico('sun', 50, 44, 72, { blanco: true }) + prohibido(178, 98, 80),
  senales: (e) => cara(e, 112, 98, 140) + gota(196, 58, 32) + gota(208, 104, 27) + ico('thermometer-hot', 276, 92, 112, { blanco: true }),
  llamar: (e) => cara(e, 106, 98, 128) + ico('phone-call', 238, 96, 122, { blanco: true }),
  lamer: (e) => cara(e, 130, 86, 142) + ico('paw-print', 246, 124, 84, { blanco: true, g: -24 }) + `<path d="M142 124C162 142 182 142 196 130" fill="none" stroke="${B}" stroke-width="12" stroke-linecap="round"/>`,
  pastillas: () => ico('pill', 120, 94, 104, { blanco: true }) + ico('prescription', 224, 94, 88, { blanco: true }) + prohibido(170, 95, 84),
  lirio: () => ico('flower-tulip', 170, 92, 128, { blanco: true }) + prohibido(170, 95, 84),
  pipeta: () => ico('dog', 72, 96, 98) + ico('eyedropper', 158, 92, 82, { blanco: true }) + ico('cat', 264, 96, 98) + prohibido(264, 96, 62),
  frascos: () => ico('spray-bottle', 88, 98, 124, { blanco: true }) + ico('jar-label', 178, 104, 108, { blanco: true }) + ico('flask', 266, 104, 108, { blanco: true }),
  plato: (e) => cara(e, 108, 88, 126) + ico('bowl-food', 236, 112, 118, { blanco: true }) + ico('pill', 238, 46, 42),
  nariz: () => ln('M196 214L182 146', 66) + ov(172, 122, 40, 35, -66) + ln('M160 108L138 74', 25) + ln('M186 108L190 78', 18) + `<path d="M196 100L246 96L214 142Z" stroke="${N}" stroke-width="5" stroke-linejoin="round"/>` + ln('M166 112L164 90', 9, B) + ico('pill', 176, 24, 42, { blanco: true }) + flecha('M168 46L166 60', 166, 62, 94) + br('M356 172C300 176 262 168 224 152', 22),
  jeringa: (e) => cara(e, 90, 98, 124) + ico('syringe', 232, 92, 118, { blanco: true, g: 0 }) + gota(166, 142, 30),
  esconde: (e) => ico('bed', 170, 78, 178, { blanco: true }) + cara(e, 172, 150, 66),
  salto: (e) => br('M220 52H330', 15) + br('M262 60V190', 9) + cara(e, 92, 132, 96) + `<path d="M124 82C146 34 184 24 216 34" fill="none" stroke="${N}" stroke-width="7" stroke-dasharray="3 15" stroke-linecap="round"/>` + ln('M236 10L262 34M262 10L236 34', 9, R),
  conejoBien: () => suelo(170) + en(20, 28, sentado()) + ico('grains', 258, 78, 104) + [[238, 160], [258, 156], [278, 161]].map(([x, y]) => ov(x, y, 9, 8)).join(''),
  bolitas: () => [[70, 118], [100, 132], [84, 92], [124, 108], [140, 140], [112, 78], [58, 144]].map(([x, y]) => ov(x, y, 14, 13)).join('') + ico('check-circle', 244, 98, 124, { blanco: true }),
  reloj8: () => tiempo(8),
  reloj12: () => tiempo(12, R),
  encogido: () => suelo(170) + ov(202, 118, 68, 51) + ov(268, 142, 12, 12) + ov(126, 134, 34, 29, 0, F) + ov(124, 134, 31, 27) + ln('M140 114L202 92', 23, F) + ln('M140 114L200 93', 14) + ln('M106 130L117 135', 5, F) + ln('M288 58L276 76M312 78L294 90M262 46L258 66', 8),
  orejasNo: () => ico('rabbit', 170, 116, 128) + br('M282 -16L204 44', 20) + br('M142 52H200', 15) + prohibido(170, 95, 84),
  agachado: () => ico('hand-heart', 96, 104, 126, { blanco: true }) + ico('rabbit', 232, 98, 124),
  gasa: () => ico('bandaids', 104, 96, 122, { blanco: true }) + ico('first-aid-kit', 236, 96, 124),
};

function tiempo(h, c = N) {
  const a = (h / 12) * 2 * Math.PI, x = 108 + 66 * Math.sin(a), y = 95 - 66 * Math.cos(a);
  return `<circle cx="108" cy="95" r="80" fill="${B}" stroke="${N}" stroke-width="9"/>` + (h === 12 ? `<circle cx="108" cy="95" r="66" fill="${c}"/>` : `<path d="M108 95V29A66 66 0 ${a > Math.PI ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)}Z" fill="${c}"/>`) + letras(`${h} h`, 262, 113, h > 9 ? 50 : 56);
}

/** El dibujo de un paso, para una especie. */
export function dibujo(nombre, especie) {
  if (!D[nombre]) throw new Error(`Falta el dibujo ${nombre}`);
  return crudo(`<svg viewBox="0 0 340 190" aria-hidden="true">${D[nombre](especie)}</svg>`);
}
export const DIBUJOS = Object.keys(D);
