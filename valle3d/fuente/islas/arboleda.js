// La copa de las Islas comparte el relieve de las hojas y la corteza del valle.
// Cada limbo se dobla por el nervio central.
import { copa } from '../arboleda.js';
import { Modelo, semilla } from './util.js';

export * from '../arboleda.js';

// En el modelo común cada hoja termina en punta y tiene dos lados unidos
// por el nervio. Acercamos el nacimiento al interior de su mata y los dos
// lados algo menos. Así el borde sigue plegado al mirar desde el suelo.
function arraiga(m, ramas) {
  const p = m.partes.at(-1).attributes.position;
  for (let i = 0; i < p.count; i += 4) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let d = Infinity, a, b, c;
    for (const [u, v, w, r] of ramas) {
      const distancia = Math.hypot(u - x, (v - y) / .84, w - z) / r;
      if (distancia < d) { d = distancia; a = u - x; b = v - y; c = w - z; }
    }
    // La cara más cercana al centro está a 0,88 × 0,795 del radio.
    const tira = Math.max(0, 1 - .68 / d);
    for (const j of [i, i + 2, i + 3]) {
      const t = j === i ? tira : tira * .16;
      p.setXYZ(j, p.getX(j) + a * t, p.getY(j) + b * t, p.getZ(j) + c * t);
    }
  }
}

export function redondo(semi) {
  const m=new Modelo(), az=semilla(semi);
  const ramas=semi%4===3
    ? [[-.48,1.78,.1,.73],[.16,2.4,-.06,.78],[.68,1.86,.16,.63]]
    : [[0,2.12,0,1],[.72,1.82,.26,.63],[-.64,1.78,-.3,.65]];
  m.tubo([[0,-.12,0],[.057,.55,.03],[-.05,1.1,0],[.02,1.7,.03]],
    t=>.17-.08*t+.1*(1-t)**6,'#7a5438',{n:6,tramos:5,tapas:false});
  for(const [x,y,z] of ramas) {
    if(Math.abs(x)<.2) continue;
    m.tubo([[0,1,0],[x*.86,y-.13,z*.86]],.066,'#7a5438',{n:4,tramos:1,tapas:false});
  }
  // El volumen interior da sombra y la punta clara sobresale del contorno.
  copa(m,ramas,az,{n:30,talla:.264,ancho:.268,abajo:-.57,
    tonos:['#718674','#c3d3bd','#ffffff']});
  arraiga(m, ramas);
  return m.geometria();
}
