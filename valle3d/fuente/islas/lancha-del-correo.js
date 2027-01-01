// La misma lancha de correo lleva a uno por vez. Debajo de las tablas
// crece la nube que la levanta. Se repliega al dejar al pasajero en tierra.
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { entre, pisoAbajo } from './tres-lugares.js';
import { arranca, mezcla, Modelo, paso, tope } from './util.js';
import { sombras } from './vida.js';
import { TOMA as V } from './gestos.js';

const sombra = new T.Matrix4();
const { atan2, sin, cos, PI, hypot } = Math;
export const pieza = m => enCapa(arma(m));
export function lancha() {
  const m = new Modelo();
  for (let j = -1; j <= 1; j++) {
    m.bloque(2.31 - .27 * j*j, .13, .46, j ? '#d59451' : '#f2bc70', { z: .48*j, de: 'tabla', y: -.065, r: .044 });
    for (const i of [-1, 1]) {
      const x = .85*i;
      m.cil(.048, .048, .024, '#ffda64', { x, z: .48*j, n: 8, de: 'laton' });
      m.esfera(.44, ['#aacae7', '#ffffff'], { x: x + .14*j, y: -.41, z: .35*j, n: 9, sy: .72, de: 'algodon' });
    }
  }
  m.esfera(.78, ['#94bee4', '#ffffff'], { y: -.44, sx: 1.3, sy: .7, n: 11, de: 'algodon' });
  m.bloque(1.52, .23, 1.25, '#138397', { y: -.235, de: 'pintura', r: .06 });
  return pieza(m);
}

export const angulo = (a, b, k) => a + atan2(sin(b-a), cos(b-a)) * k;
export const PONE = { en: [33, 41, 32], dedos: [.23, .15, 1], palma: [0, 1, -.14], polo: [44, 22, 2] };
const JUNTO = { ...V.vaso, en: [13,49,18], polo: [25,24,0] };
const PLATO = { ...PONE, en: [26,33,23], polo: [27,19,1] };

// Un paso completo recorre el mismo tramo que en tres.js. Al invertir
// el camino también se invierten el sentido de la marcha y la zancada.
export function tramo(a, b, d, alto, vuelve) {
  const u = tope(a / b), k = arranca(u, .22, .22);
  return { k, anda: entre(0, .22, .78, 1, u), zanco: (vuelve ? 1-k : k) * d / (.577*alto) };
}

// Una sola variable de ida y vuelta. Sin relojes privados ni cambios de
// visibilidad del tripulante. El despegue y el atraque frenan por separado.
export function viaje(ctx, libro) {
  const { s, t, u, vuelve, ficha, objeto } = ctx, { puesto: p, obj: o } = s;
  const [x, y, z, a, b, px, pz, frente] = ficha.ruta;
  const barco = objeto('Lancha de correo', lancha);
  const lee = s.quien === 'runa', cocina = s.quien === 'santi';
  const sube = paso(.86, 3.44, u), va = arranca(tope((u - 4.62) / 13.88), .23, .23);
  const pie = pisoAbajo(a, b), enSuelo = paso(18.8, 19.9, u);
  const paso1 = tramo(u - 20.25, 3.85, hypot(px-a, pz-b), s.alto, vuelve);
  const { k, anda, zanco } = paso1;
  const mira = atan2(px-a, pz-b) + (vuelve ? PI : 0);
  const hacia = atan2(a-x,b-z) + (vuelve ? PI : 0);
  // Primero salir por el lado libre del puesto, luego virar al pueblo.
  // Runa libera el atril y pasa de frente. Queda otra vez al alcance
  // del sillón cuando se va y gira antes de que vuelva a sentarse.
  if (lee && ctx.proa?.atril) ctx.proa.atril.rotation.y = 1.74*entre(.38,.95,2.8,3.42,u);
  const pieDeBorda = lee ? -.13 : -1.56;
  const sale = angulo(p.ry, pieDeBorda, paso(.66, 1.85, u));
  const gira = angulo(angulo(sale, hacia, paso(3.13, 4.8, u)), mira, paso(16, 20, u));
  const alza = (lee || cocina ? 7 : 1.7)*paso(3.6,6.51,u);
  const altura = mezcla(y+alza, pie+.3, va) + ficha.arco * sin(PI * va);
  const base = p.y + (p.postura === 'sentado' ? .045 : 0);
  const dx = mezcla(x,a,va), dz = mezcla(z,b,va);
  const salta = 4*sube*(1-sube);
  const X = mezcla(mezcla(p.x, dx, sube) - (lee ? .242*salta*paso(.17,.395,sube) : 0), px, k);
  // Al girar con la bandeja, Santi se aparta medio paso del mostrador.
  // Lo hace una vez liberada la mano y antes de franquear el umbral.
  const retiro = cocina ? .36*entre(.66,1.12,1.36,1.8,u) : 0;
  const Z = mezcla(mezcla(p.z-retiro, dz, cocina ? paso(.695,.987,sube) : sube), pz, k);
  const sal = lee ? paso(.57,1,sube) : cocina ? paso(.782,.99,sube) : sube;
  let brinco = 1.13*salta;
  if (lee) {
    // Sacar los pies de debajo del libro antes de erguir el cuerpo.
    brinco = .456*entre(0,.16,.32,.53,sube) + .084*entre(.85,1.09,1.18,1.37,u) - .27*entre(.42,.53,.62,.84,sube);
  } else if (cocina) {
    // Primero franquear el antepecho. Ya fuera del alero hay sitio para
    // subir por encima de la roca que sobresale bajo la plataforma.
    brinco = (.774+.462*paso(.46,.70,sube))*paso(0,.26,sube)*(1-sal);
  }
  const Y = mezcla(mezcla(base, altura, sal) + brinco, pisoAbajo(X,Z), enSuelo);
  barco.position.set(dx, u < 3.44 ? Math.min(altura,Y) : altura - enSuelo*.3, dz);
  barco.scale.setScalar(entre(cocina || lee ? 2.83 : 1.83, 3.49, 20, 21.4, u));
  barco.visible = barco.scale.x > .001;
  o.position.set(X, Y, Z);
  if (enSuelo > 0) {
    const S = objeto('Sombra del visitante', () => sombras(1)), r = enSuelo*s.alto*.78;
    S.setMatrixAt(0, sombra.makeScale(r,1,.92*r).setPosition(X,pisoAbajo(X,Z)+.045,Z+.04*s.alto));
    S.instanceMatrix.needsUpdate = true;
  }
  o.rotation.set(0, angulo(gira, frente, paso(23.9, 25.15, u)), 0);
  s.suelta(lee ? paso(3.27, 4.08, u) : 1);
  // La tapa viaja horizontal a la altura del chaleco. Solo abre el
  // brazo una vez en el aire, cuando ya ha dejado atrás el alero.
  const baja = paso(2.26,3.5,u);
  const manos = ficha.manos ?? [[JUNTO, lee ? libro : V.reposa, baja],
    cocina ? [PLATO,PONE,paso(4.27,5.4,u)] : [JUNTO,V.reposa,baja]];
  const gesto = { manos, anda, zanco, asienta: lee ? 1 - paso(.24,.47,sube) : 0, prepara: (cocina ? 1.31 : lee ? 1.04 : .7)*salta,
    gira: .16*sin(t*.8), baja: .24*salta, cielo: .14*sin(va*PI) };
  Object.assign(ctx, { k: paso(24, 25.4, u), gesto });
}

// Al tocar una pieza se usa el agarre del oso de verdad. El objeto viaja
// con el hueso de la mano aunque cambien el tamaño o el giro del torso.
const manos = new WeakMap();
export function palma(s, i, destino) {
  let par = manos.get(s);
  if (!par) manos.set(s, par = []);
  const a = par[i] ??= s.da(i, new T.Object3D(), PONE);
  return a.getWorldPosition(destino);
}

// Un gesto invitado se mezcla antes del único paso de la articulación.
// La vuelta al papel habitual conserva el ritmo de la respiración.
export function gesto(s, k, h) {
  if (!s || !k) return;
  const anima = s.anima;
  s.anima = Object.assign((t, base) => {
    const q = { ...base };
    for (const [n, v] of Object.entries(h)) {
      if (n === 'manos') q.manos = v.map((m,i) => {
        // lleva() interpola cada capa desde la anterior. Atenuar también
        // la primera haría bajar el antebrazo de Ferran hasta la borda.
        const mano = base.manos?.[i];
        return { capas: [...(mano?.capas ?? (mano ? [[mano, 1]] : [])), [m,k]] };
      });
      else q[n] = mezcla(base[n] ?? 0, v, k);
    }
    anima(t,q);
  }, anima, { retira: k });
  return () => { s.anima = anima; };
}
