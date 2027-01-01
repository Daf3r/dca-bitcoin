// Una entrada diferida para los ratos. Los diez ya se vistieron al montar
// la guardia. Aquí no se crea otro reparto, ni siquiera durante un relevo.
import { JUNTOS } from './con-ellos.js';
import { cita } from './horas-islas.js';
import { gesto, viaje } from './lancha-del-correo.js';
import { MIRAS } from './tres-lugares.js';
import { paso } from './util.js';
import { reglaDelMuelle } from './regla-del-muelle.js';
import { panDeTurno } from './pan-de-turno.js';
import { cuentoDeBruma } from './cuento-de-bruma.js';

const RATOS = { reglaDelMuelle, panDeTurno, cuentoDeBruma };
export { MOMENTO_MUNDO } from './horas-islas.js';
export const visten = () => {};
export const invitan = {};
export const ratoMundo = cita;

export function guiones(op) {
  return Object.fromEntries(Object.entries(RATOS).map(([k, f]) => [k, () => {
    // Se mantienen los vecinos que ya están trabajando y el mobiliario.
    const g = op.GUION[f.plaza]();
    f.pueblo?.(g, op);
    return g;
  }]));
}

export function encuentros(guardia, proa, { atiende, toca, coloca, cambio, panecillo, recuerdos, LIBRO }) {
  // MIRAS es la copia de las Islas. Las cámaras de visita llegan con
  // el reparto y tienen su propia clave. No sustituyen las de la familia.
  for (const [k, r] of Object.entries(RATOS)) MIRAS[k] = r.plano;
  const objetos = new Map();
  function objeto(nombre, fabrica) {
    if (!objetos.has(nombre)) {
      const o = fabrica();
      o.name = nombre;
      guardia.grupo.add(o);
      objetos.set(nombre, o);
      cambio();
    }
    const o = objetos.get(nombre);
    o.visible = true;
    return o;
  }

  let nombre, ficha, s, ahora, t, visita, fecha, compania;
  let entrada = 0, demora = 0;
  const oficio = () => atiende(s, t, proa ?? {}, ahora);
  return {
    reloj(segundo, dia) {
      t = segundo;
      s = null;
      const k = cita(dia);
      if (fecha !== dia.hoy || k !== nombre) {
        fecha = dia.hoy;
        compania = null;
        demora = 0;
      }
      nombre = k;
      ficha = RATOS[k];
      for (const o of objetos.values()) o.visible = false;
    },
    get demora() { return demora; },
    encuadre(lugar) {
      // relevos.ocupa restablece s.actual cada cuadro. La cámara se
      // consulta justo después, antes del nuevo paso de la familia.
      return s && visita === ficha && lugar === ficha.lugar ? nombre : '';
    },
    reserva(oso, datos) {
      if (!ficha || oso.quien !== ficha.quien) return false;
      s = oso;
      ahora = datos;
      return true;
    },
    juntos(familia, op, mueve) {
      // Al abrir a mitad de un rato la familia todavía no ha tomado el
      // relevo. El primer cuadro usa la misma cita que recibió del Libro.
      let r = s && familia.ratos[ficha.lugar];
      if (s && !r) {
        const tramo = ahora.ratos?.find(([l]) => l === ficha.lugar);
        if (tramo) r = { c0: tramo[1]*3600, dura: (tramo[2]-tramo[1])*3600 };
      }
      const c = r && ((op.s % 86400 + 86400) % 86400) - r.c0;
      const { compania: invitados, juegos } = familia.visitas;
      const [puppy, peque] = invitados?.todos ?? [];
      const listo = r && puppy && peque && juegos && !op.fiesta && !op.cede && !op.llueve && c >= 0 && c < r.dura;
      // Si el guion llegó el último, el visitante también sale a la vista.
      // La entrada pertenece a esta familia y esta fecha. Dos vistas pueden
      // compartir el plan de los hermanos y recibir los archivos a distinta hora.
      if (listo && compania !== invitados) {
        compania = invitados;
        entrada = op.deUna || globalThis.libroCielo?.horaPrestada?.() ? 0 : c;
        demora = entrada ? Infinity : 0;
      }
      const reparto = listo && { c: c-demora, t, puppy, peque, hermanos: familia.todos };
      const repone = listo && Number.isFinite(demora) && ficha.antes?.(reparto);
      try { mueve(t, op); }
      finally { if (repone) repone(); }
      visita = null;
      if (!s) return;
      const dia = JUNTOS.hoy;
      let par;
      if (listo && dia?.llegan) {
        const dura = dia.plan.ratos[ficha.lugar]?.dura ?? r.dura;
        if (ficha.turno) {
          demora = 0;
          reparto.c = c;
          par = ficha.turno(c, dia.L, Math.max(entrada, dia.desde - r.c0));
          if (par && par[1] > dura) par = null;
        } else {
          // Inicio, regreso y momento en que hacen falta los pequeños.
          // Si ya no alcanza el tiempo, tampoco los vecinos hacen el gesto.
          const [a, b, juntos = a] = ficha.horario;
          demora = Math.max(0, entrada - a, (dia.llegan[ficha.lugar] ?? Infinity) - juntos);
          if (b + demora > dura) demora = Infinity;
          reparto.c = c - demora;
          if (reparto.c >= a && reparto.c < b) par = ficha.horario;
        }
      }
      if (!par) oficio();
      else {
        const [a, b] = par, w = reparto.c - a, u = Math.min(w, b-a-w);
        visita = s.actual = ficha;
        const ctx = { ...reparto, s, proa, toca, ficha, objeto, panecillo, recuerdos, u, w, vuelve: w > b-a-w };
        viaje(ctx, LIBRO);
        if (u < .66) {
          const quita = gesto(s, paso(0, .66, u), ctx.gesto);
          try { oficio(); }
          finally { quita?.(); }
        } else ficha.accion(ctx);
      }
      coloca(op.ojo);
    },
  };
}
