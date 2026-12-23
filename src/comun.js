/** Piezas que se repiten en varias pantallas. */
import { h, ic, crudo } from '../nucleo/js/html.js';
import { marco, a } from '../nucleo/js/marco.js';
import { puente } from '../nucleo/js/puente.js';
import { edad, fechaCorta, fechaLarga, fechaSinAnio, hace } from '../nucleo/js/fechas.js';
import { peso } from '../nucleo/js/numeros.js';
import { bonito, enlaceWhatsApp, paraLlamar, paraWhatsApp } from '../nucleo/js/telefono.js';
import { ESPECIES, especieDe } from './reglas/especies.js';
import { ajustar, c, url, urlChica } from './datos.js';
import { ROLES } from './esquema.js';

/** La mascota elegida arriba en «Hoy». Toda la app es de ella. */
export function actual() {
  const l = c.mascotas();
  return l.find((m) => m.id === c.ajuste('actual')) ?? l[0];
}
export const elegir = (id) => ajustar('actual', id);

export const fondo = (nombre, grande) => crudo(`style="background-image:url('${grande ? url(nombre) : urlChica(nombre)}')"`);
export const cara = (m, d = 44, clase = '') => h`<i class="cara ${clase}" style="width:${d}px;height:${d}px;${m.foto ? crudo(`background-image:url('${urlChica(m.foto)}')`) : ''}">${!m.foto && ic(ESPECIES[m.especie].icono, Math.round(d * 0.56))}</i>`;

export const resumen = (m) => { const p = c.peso(m.id); return [especieDe(m), m.nacimiento && `${m.aproximada ? 'unos ' : ''}${edad(m.nacimiento, c.hoy())}`, p && peso(p.gramos)].filter(Boolean).join(', '); };

export const ok = (t = 20) => h`<span class="ok">${ic('check:b', t)}</span>`;
export const fila = (accion, icono, titulo, detalle, derecha = ic('caret-right:b', 19)) => h`<button class="fil" data-a="${accion}"><span class="ico">${ic(icono, 25)}</span><span class="d"><b>${titulo}</b>${detalle && h`<small>${detalle}</small>`}</span>${derecha}</button>`;
/** «la Dra. Vera», «el Dr. Paz», «Clínica del Sol». */
export const conArticulo = (n) => (/^(dra\.?|doctora)\s/i.test(n) ? `la ${n}` : /^(dr\.?|doctor)\s/i.test(n) ? `el ${n}` : n);
export const mayuscula = (t) => t[0].toUpperCase() + t.slice(1);
/** Sin el año si es este mismo. */
export const fechaClara = (f) => (f.slice(0, 4) === c.hoy().slice(0, 4) ? fechaSinAnio(f) : fechaLarga(f));
export const cuando = (f) => `${hace(f, c.hoy())}, ${fechaCorta(f)}`;
export { fechaLarga, a, h, ic };

// ---- a quién llamar

export const rolDe = (x) => ROLES.find(([r]) => r === x.rol);

export async function elegirContacto(lista, titulo) {
  if (lista.length < 2) return lista[0];
  const id = await marco.elegir(titulo, lista.map((x) => [x.id, rolDe(x)[2], x.nombre, `${rolDe(x)[1]}, ${bonito(x.numero)}`]));
  return lista.find((x) => x.id === id);
}

function sinNumero() {
  marco.confirmar({ titulo: 'Todavía no hay un número', texto: 'Agrega el de tu veterinario y el de uno que atienda de madrugada.', si: 'Agregar número' }).then((si) => si && marco.ir('contacto', { nuevo: true }));
}

/** Llamar: directo si hay un solo veterinario; si hay más, se elige. */
export async function llamar(m) {
  const vets = c.veterinarios(m?.id), lista = vets.length ? vets : c.contactos(m?.id);
  if (!lista.length) return sinNumero();
  const x = await elegirContacto(lista, '¿A quién llamas?');
  if (x) puente.llamar(paraLlamar(x.numero));
}

/** WhatsApp con el mensaje ya escrito. `texto(contacto)` lo arma para quien se eligió. */
export async function escribir(m, texto) {
  const todos = c.veterinarios(m?.id), con = todos.filter((x) => paraWhatsApp(x.numero));
  if (!todos.length) return sinNumero();
  if (!con.length) return marco.avisar('Ese número es fijo y no tiene WhatsApp', { boton: 'Llamar', hacer: () => llamar(m) });
  const x = await elegirContacto(con, '¿A quién le escribes?');
  if (x && !puente.abrirEnlace(enlaceWhatsApp(x.numero, texto(x)))) marco.avisar('No se pudo abrir WhatsApp');
}

export { puente, marco, c };
