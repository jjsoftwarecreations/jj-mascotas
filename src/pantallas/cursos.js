/** Cursos: tarjetas con dibujo y una pregunta al final. */
import { cabecera } from '../../nucleo/js/marco.js';
import { contar } from '../../nucleo/js/numeros.js';
import { a, actual, c, h, ic, marco, ok, puente } from '../comun.js';
import { ESPECIES, decir } from '../reglas/especies.js';
import { CURSOS, curso } from '../contenido/cursos/indice.js';
import { CON_GUIA } from '../contenido/guias/indice.js';
import { dibujo } from '../dibujos.js';
import { guardar } from '../datos.js';

const anillo = (p) => h`<svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="18" fill="none" stroke="#E0E0E0" stroke-width="7"/><circle cx="23" cy="23" r="18" fill="none" stroke="#000" stroke-width="7" stroke-dasharray="${113.1 * p} 113.1" transform="rotate(-90 23 23)"/></svg>`;
const nombre = (x) => ({ nombre: actual()?.especie === x.especie ? actual().nombre : { perro: 'Tu perro', gato: 'Tu gato', conejo: 'Tu conejo' }[x.especie], sexo: actual()?.especie === x.especie ? actual().sexo : 'macho' });

export const pantallasCursos = {
  cursos: {
    pinta(d) {
      const e = d.e ?? (CON_GUIA.includes(actual()?.especie) ? actual().especie : 'perro');
      return h`${cabecera('Cursos', { atras: false })}<div class="fila-chs">${CON_GUIA.map((x) => h`<button class="chp ${x === e && 'on'}" data-a="cursosDe|${x}"><span>${ic(ESPECIES[x].icono, 20)}${ESPECIES[x].nombre}</span></button>`)}</div>
        <div class="px">${CURSOS.filter((x) => x.especie === e).map((x) => { const v = c.avanceCurso(x.id), n = x.tarjetas.length; return h`<button class="fil" data-a="${a('leccion', { id: x.id })}"><span class="ani">${v?.terminado ? ok(22) : anillo((v?.tarjeta ?? 0) / (n + 1))}</span><span class="d"><b>${x.titulo}</b><small>${contar(n, 'tarjeta', 'tarjetas')}${v?.terminado ? ', terminado' : v?.tarjeta ? `, vas en la ${Math.min(v.tarjeta + 1, n)}` : ''}</small></span></button>`; })}
        <p class="gris chico">Cinco minutos cada uno. Se hacen antes de necesitarlos.</p></div>`;
    },
  },
  leccion: {
    sinBarra: true, clase: 'leccion',
    pinta(d) {
      const x = curso(d.id), n = x.tarjetas.length, v = c.avanceCurso(x.id), k = (d.k ??= v && !v.terminado ? Math.min(v.tarjeta, n) : 0), q = nombre(x), barra = h`<header class="cab"><button class="redondo" data-a="volver" aria-label="Volver">${ic('x:b', 24)}</button><div class="pasos" role="progressbar" aria-valuenow="${k + 1}" aria-valuemin="1" aria-valuemax="${n + 1}">${Array.from({ length: n + 1 }, (_, i) => h`<i class="${i <= k && 'on'}"></i>`)}</div></header>`;
      if (k < n) {
        const t = x.tarjetas[k];
        return h`${barra}<div class="px tarjeta"><div class="dibujo">${dibujo(t.dibujo, x.especie)}</div>${t.ritmo && h`<div class="rcp" data-ritmo="${t.ritmo}"><b>1</b></div>`}<h1>${decir(t.texto, q)}</h1><p>${decir(t.mas, q)}</p></div>
          <footer class="pie-leccion">${k > 0 && h`<button class="bt b" data-a="tarjeta|${k - 1}">Atrás</button>`}<button class="bt" data-a="tarjeta|${k + 1}">${k === n - 1 ? 'La pregunta' : 'Siguiente'}</button></footer>`;
      }
      const p = x.pregunta, r = d.r;
      return h`${barra}<div class="px tarjeta"><h1 class="caso">${decir(p.texto, q)}</h1><div class="opciones">${p.opciones.map(([t, bien], i) => h`<button class="${r !== undefined && (bien ? 'bien' : i === r ? 'mal' : 'otra')}" data-a="responder|${i}" ${r !== undefined && 'disabled'}>${decir(t, q)}${r !== undefined && (bien ? ic('check:b', 22) : i === r ? ic('x:b', 22) : '')}</button>`)}</div>
        ${r !== undefined && h`<p class="porque" role="status">${decir(p.opciones[r][1] ? p.bien : p.mal, q)}</p><button class="enlace" data-a="fuentes|${[...new Set(x.tarjetas.flatMap((t) => t.fuentes))].join(',')}">De dónde sale esto</button>`}</div>
        <footer class="pie-leccion">${r === undefined ? h`<button class="bt b" data-a="tarjeta|${n - 1}">Atrás</button>` : p.opciones[r][1] ? h`<button class="bt" data-a="volver">Terminar</button>` : h`<button class="bt b" data-a="tarjeta|0">Repasar</button><button class="bt" data-a="otraVez">Otra vez</button>`}</footer>`;
    },
    lista(m) {
      const e = m.querySelector('[data-ritmo]');
      if (!e) return undefined;
      let n = 0;
      const b = e.querySelector('b'), t = setInterval(() => { n = (n % 30) + 1; b.textContent = n; e.classList.remove('late'); void e.offsetWidth; e.classList.add('late'); }, 60_000 / Number(e.dataset.ritmo));
      return () => clearInterval(t);
    },
  },
};

const anotar = (id, campos) => guardar((tx) => { const x = tx.todos('cursos', (y) => y.curso === id)[0]; if (x) tx.cambiar('cursos', x.id, { ...campos, terminado: x.terminado || campos.terminado }); else tx.insertar('cursos', { curso: id, ...campos }); });
export const accionesCursos = {
  cursosDe: (e) => marco.cambiar({ e }),
  tarjeta(k) { const { d } = marco.actual(); anotar(d.id, { tarjeta: Number(k), terminado: false }); marco.actual().y = 0; marco.cambiar({ k: Number(k), r: undefined }); document.querySelector('#pantalla').scrollTop = 0; },
  responder(i) {
    const { d } = marco.actual(), x = curso(d.id), bien = !!x.pregunta.opciones[Number(i)][1];
    puente.vibrar(bien ? [0, 40] : [0, 120]);
    if (bien) anotar(d.id, { tarjeta: x.tarjetas.length, terminado: true });
    marco.cambiar({ r: Number(i) });
  },
  otraVez: () => marco.cambiar({ r: undefined }),
};
