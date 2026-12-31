// Cuatro visitantes entre los meses en que ya llegan los de la estación.
// El calendario es civil. No se persiste una visita ni se traslada a la
// noche cuando la plaza se cede a otra función.
import * as T from 'three';
import { semanaDelCirco } from '../../../app/static/en-el-pueblo.js';
import { fechaEspecial } from '../../../app/static/fechas-3d.js';
import { enCapa } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { enTierra } from './lecciones.js';
import { oso } from './osos.js';
import { PUESTOS } from './puestos.js';
import { capas, entre } from './tres-lugares.js';

const GENTE = {
  coral: ['Coral', 'jiro', 'guia', 'martillo'],
  simon: ['Simón', 'marina', 'peque', 'martillo'],
  dalia: ['Dalia', 'runa', 'camisita', 'lámina'],
  nilo: ['Nilo', 'bruno', 'peluche', 'duela'],
};
const MESES = { 2: 'coral', 8: 'coral', 3: 'simon', 9: 'simon', 4: 'dalia', 10: 'dalia', 6: 'nilo', 12: 'nilo' };
const DIA = 864e5;
function libre(f, C) {
  const md = f.slice(5), fiesta = fechaEspecial(f, 11) || fechaEspecial(f, 15);
  if ((fiesta && fiesta !== 'cafe') || semanaDelCirco(f) || C?.fiestaDelAnio?.(f)) return false;
  if ((md >= '08-01' && md <= '08-06') || (md >= '09-07' && md <= '09-15') || md >= '12-20') return false;
  const pascua = C?.pascua?.(Number(f.slice(0, 4)));
  const dias = (Date.parse(pascua) - Date.parse(f)) / DIA;
  return !pascua || dias > 7 || dias < 0;
}

/** Fecha local ISO. Sábado a las diez, despedida el domingo a las cuatro. */
export function visitaDelMes(f, C = globalThis.libroCielo) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f)) return;
  const mes = Number(f.slice(5, 7)), q = MESES[mes];
  if (!q) return;
  const primero = new Date(f.slice(0, 7) + '-01T12:00:00Z');
  const iso = k => new Date(+primero + k * DIA).toISOString().slice(0, 10);
  for (let sab = 6 - primero.getUTCDay(); sab < 31; sab += 7) {
    const a = iso(sab), b = iso(sab + 1);
    if (b.slice(5, 7) !== f.slice(5, 7)) return;
    if (libre(a, C) && libre(b, C)) return { q, a, b };
  }
}

function visita(q) {
  const [nombre, amigo, pupilo, sitio] = GENTE[q], puesto = PUESTOS.find(p => p.mano === sitio);
  const s = oso(q, { alto: Math.min(puesto.talla, 2.85), fase: 3.4 });
  s.obj.name = nombre;
  enCapa(s.obj);
  return Object.assign(s, { nombre, amigo, pupilo, puesto, k: 0, cara: new T.Vector3() });
}

function espera(s, t, seg) {
  const p = s.puesto, c = seg % 19;
  const hola = Math.max(entre(0, .36, 1.5, 2.31, t - (s.toque ?? -99)), entre(8, 9, 12.1, 12.9, c));
  const ve = entre(1, 2, 6, 7, c) * (1 - hola), cuenta = entre(13.8, 14.7, 17.3, 18.3, c) * (1 - hola);
  const lee = s.quien === 'dalia', toca = s.quien === 'nilo', abre = .25 + .2 * Math.sin(seg * 8);
  s.obj.position.set(p.x, p.y + (lee ? .035 : 0), p.z);
  s.obj.rotation.set(0, p.ry, 0);
  s.obj.scale.setScalar(s.k * s.alto / 100);
  s.anima(t, {
    asienta: +lee, patalea: .21 * ve, gira: .14 * Math.sin(t * .7) - .4 * ve,
    baja: (lee ? .32 : .19) * ve, cielo: .15 * hola, mece: (toca ? .44 : .19) * Math.sin(t * (toca ? 3.6 : .8)),
    saluda: hola, brazo: 1,
    manos: [0, 1].map(() => capas([V.panza, .78 * ve], [toca ? [V.junta, V.abre, abre] : V.caja, cuenta])),
  });
}

export function reciben(grupo) {
  const gente = [];
  let hoy, cita;
  return {
    gente,
    deDia(t, dia, ahora, cambio) {
      const { h, seg } = ahora;
      if (hoy !== dia.hoy) { hoy = dia.hoy; cita = visitaDelMes(hoy); }
      for (const s of gente) { s.obj.visible = false; s.k = 0; }
      if (!cita || h < 6 || h >= 21 || dia.circense || dia.santo) return;
      if (!(hoy === cita.a && h >= 10) && !(hoy === cita.b && h < 16)) return;
      let s = gente.find(o => o.quien === cita.q);
      if (!s) {
        s = visita(cita.q);
        gente.push(s);
        grupo.add(s.obj);
        cambio();
      }
      if (enTierra(s, ahora)) return s;
      s.k = ahora.entra(2);
      s.obj.visible = s.k > 0;
      espera(s, t, seg);
      return s;
    },
  };
}
