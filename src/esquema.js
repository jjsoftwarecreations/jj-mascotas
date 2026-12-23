/** Qué guarda la app y qué no deja pasar. */
import { t } from '../nucleo/js/base.js';
import { reloj } from '../nucleo/js/reloj.js';
import { conMiniaturas } from '../nucleo/js/nombres.js';
import { ESPECIES } from './reglas/especies.js';
import { TIPOS } from './reglas/documentos.js';

const archivos = () => t.lista(t.texto(80, 1)).op();
const noFutura = (campo) => (f) => f[campo] && f[campo] > reloj.hoy() && 'La fecha todavía no llega';
export const ROLES = [['cabecera', 'De cabecera', 'stethoscope'], ['urgencias', 'De 24 horas', 'hospital'], ['cuidador', 'Quien la cuida', 'user'], ['familia', 'Familia', 'house'], ['otro', 'Otro', 'phone']];

export const ESQUEMA = {
  version: 1,
  migraciones: {},
  tablas: {
    ajustes: { campos: { clave: t.texto(40, 1), valor: t.texto(4000).op() }, unicos: [['clave']] },
    cambios: { campos: { tabla: t.texto(40, 1), fila: t.texto(40, 1), antes: t.objeto(), despues: t.objeto() } },
    mascotas: {
      historial: true,
      campos: {
        nombre: t.texto(30, 1), especie: t.uno(Object.keys(ESPECIES)), otraEspecie: t.texto(30).op(), sexo: t.uno(['hembra', 'macho']).op(), raza: t.texto(40).op(),
        nacimiento: t.fecha().op(), aproximada: t.siNo().op(), esterilizada: t.siNo().op(), microchip: t.texto(30).op(), senas: t.texto(200).op(),
        alergias: t.texto(300).op(), cuidado: t.texto(600).op(), foto: t.texto(80).op(),
      },
      reglas: [noFutura('nacimiento'), (m) => m.especie === 'otra' && !m.otraEspecie && 'Escribe qué animal es'],
    },
    pesos: { campos: { mascota: t.ref('mascotas'), fecha: t.fecha(), gramos: t.entero(1, 1_000_000) }, unicos: [['mascota', 'fecha']], reglas: [noFutura('fecha')] },
    contactos: { historial: true, campos: { nombre: t.texto(50, 1), rol: t.uno(ROLES.map(([r]) => r)), numero: t.texto(24, 3), detalle: t.texto(80).op(), mascotas: t.refs('mascotas').op() } },
    documentos: {
      historial: true,
      campos: {
        mascota: t.ref('mascotas'), tipo: t.uno(TIPOS.map(([x]) => x)), titulo: t.texto(60, 1), puesto: t.fecha().op(), vence: t.fecha().op(), numero: t.texto(40).op(), lote: t.texto(40).op(),
        contacto: t.ref('contactos').op(), nota: t.texto(1000).op(), archivos: archivos(), renovado: t.ref('documentos').op(),
      },
      reglas: [(d) => d.puesto && d.vence && d.vence < d.puesto && 'No puede vencer antes de la fecha en que se puso'],
    },
    visitas: {
      historial: true,
      campos: { mascota: t.ref('mascotas'), fecha: t.fecha(), motivo: t.texto(120, 1), contacto: t.ref('contactos').op(), donde: t.texto(80).op(), nota: t.texto(3000).op(), control: t.fecha().op(), archivos: archivos() },
      reglas: [(v) => v.control && v.control < v.fecha && 'El control va después de la visita'],
    },
    tratamientos: {
      historial: true,
      campos: {
        mascota: t.ref('mascotas'), nombre: t.texto(60, 1), modo: t.uno(['peso', 'fija']), ugKg: t.entero(1, 1_000_000_000).op(), ugMl: t.entero(1, 1_000_000_000).op(), fija: t.texto(60).op(),
        cadaHoras: t.entero(1, 24 * 60), dias: t.entero(1, 365).op(), inicio: t.instante(), indicacion: t.texto(200).op(), quien: t.texto(60).op(), contacto: t.ref('contactos').op(), recetada: t.fecha().op(),
        archivos: archivos(), sinAlarma: t.siNo().op(), suspendida: t.instante().op(), motivo: t.texto(200).op(),
      },
      reglas: [(r) => r.modo === 'fija' && !r.fija && 'Escribe cuánto se le da', (r) => !r.contacto && !r.quien && 'Escribe quién la recetó'],
    },
    tomas: {
      historial: true,
      campos: { receta: t.ref('tratamientos'), n: t.entero(0, 100_000), estado: t.uno(['dada', 'omitida']), cuando: t.instante(), motivo: t.texto(120).op(), cantidad: t.texto(60).op() },
      unicos: [['receta', 'n']],
      reglas: [(x) => x.estado === 'omitida' && !x.motivo && 'Falta el motivo'],
    },
    heridas: { historial: true, campos: { mascota: t.ref('mascotas'), titulo: t.texto(60, 1), desde: t.fecha(), estado: t.uno(['abierta', 'vigilada', 'sanada']), dias: t.lista(t.entero(1, 365)).op(), nota: t.texto(1000).op() }, reglas: [noFutura('desde')] },
    fotosHerida: { campos: { herida: t.ref('heridas'), fecha: t.fecha(), archivo: t.texto(80, 1), senales: t.objeto().op(), nota: t.texto(500).op() } },
    recuerdos: { campos: { mascotas: t.refs('mascotas'), fecha: t.fecha(), texto: t.texto(3000).op(), fotos: archivos() }, reglas: [(r) => !r.mascotas.length && 'Elige de quién es', (r) => !r.texto && !r.fotos?.length && 'Falta una foto o unas palabras'] },
    cursos: { campos: { curso: t.texto(40, 1), tarjeta: t.entero(0, 50), terminado: t.siNo() }, unicos: [['curso']] },
  },
};

/** Los archivos que una fila necesita: para el respaldo y para borrar lo que ya nadie usa. */
export const archivosDe = (f) => conMiniaturas([f.foto, f.archivo, ...(f.archivos ?? []), ...(f.fotos ?? [])]);
