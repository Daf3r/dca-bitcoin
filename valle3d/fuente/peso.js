// El peso de los ositos (641): el pie que apoya se queda donde pisó, la cabeza voltea antes que el cuerpo, el cuerpo carga al arrancar y se
// asienta al parar, y las orejas, la falda y lo que cuelga llegan un instante después. Todo va encima de lo que pide cada guion (gestos.js) y se mide de
// lo que el oso de verdad avanza, así que sirve igual andando, bailando o de lado. En una foto, con el reloj parado, queda el paso de siempre.
import { sientaFalda } from './huesos-de-mas.js';
import { paso, tope } from './util.js';

const { PI, abs, atan2, ceil, cos, hypot, max, min, round, sin } = Math;
/** Dónde está la cadera y el tobillo de pie, y de dónde a dónde pisa la suela, contado desde el tobillo. */
const CADERA = 19, TOBILLO = 6, PIERNA = CADERA - TOBILLO, PUNTA = 16, TALON = -7.6;
/** Lo que se aparta un pie de debajo del cuerpo, hacia delante o hacia atrás; y lo que avanza en una vuelta de paso quien va a su ritmo. */
const ABRE = 13.5, CON_FALDA = 12, VUELTA = 56;
const corto = (a) => a - 2 * PI * round(a / (2 * PI));
/** Un muelle: va hacia `meta` con su inercia. `w`, lo rápido; `z`, lo que se amortigua (menos de 1, se pasa un poco y vuelve). */
function muelle(m, meta, w, z, dt) {
  const n = ceil(dt / 0.012), h = dt / n;
  for (let i = 0; i < n; i++) { m.v += (w * w * (meta - m.x) - 2 * z * w * m.v) * h; m.x += m.v * h; }
  return m.x;
}
const nuevo = () => ({ x: 0, v: 0 });

/** @param {any[]} b los huesos de un oso */
export function peso(b, base, pisada) {
  const invPierna = b[5].quaternion.clone();
  const [raiz, , , , , pi, pd] = b, fi = b[13], fd = b[14], fa = b[17];
  const M = Object.fromEntries(['vuelta', 'carga', 'ladea', 'hunde', 'oreja', 'orejaL', 'orejaA', 'cuelga', 'cuelgaL', 'falda', 'faldaL', 'faldaG'].map((k) => [k, nuevo()]));
  let velocidad = 0, x0 = 0, y0 = 0, z0 = 0, g0 = 0, vx = 0, vy = 0, vz = 0, vg = 0, ax = 0, ay = 0, az = 0, zanca0 = 0, fase = 0, ritmo = 0, K = 0, Zx = 0, Zz = VUELTA, Wx = 0, Wz = 0, sabe = false, vivo = false, esquinas = [];
  // Lo que se mueve la cabeza, para las orejas: [baja, gira, ladea, alto] y a qué velocidad.
  const ca = { r: [0, 0, 0, 0], v: [0, 0, 0, 0] };

  /** Mira cuánto se movió desde el cuadro anterior. Devuelve el paso que toca: `w`, la vuelta, sin saltos; y `anda`, cuánto, sin escalones. */
  function mide(dt, anda, zanco, cambia, zancada) {
    if (dt === 0 && vivo) return { w: (zanco - fase) * PI * 2, anda: K }; // el mismo instante otra vez (el modo foto): se queda como iba
    const o = raiz.parent, p = o.position, e = o.scale.x || 1, g = o.rotation.y, dx = (p.x - x0) / e, dy = (p.y - y0) / e, dz = (p.z - z0) / e, dg = corto(g - g0), da = zanco - zanca0;
    const arranca = !vivo;
    const pasoReal = dt > 0 && dt < 0.2 ? hypot(dx, dz) : Infinity;
    vivo = pasoReal < 45 && abs(dy) < 45;
    velocidad = vivo ? pasoReal / dt : 0;
    x0 = p.x; y0 = p.y; z0 = p.z; g0 = g; zanca0 = zanco;
    if (!vivo) {
      for (const m of Object.values(M)) m.x = m.v = 0;
      raiz.rotation.y = 0; // a otra hora de un salto, de frente: si no, se quedaba girado como iba
      vx = vy = vz = vg = ax = ay = az = 0; fase = ritmo = 0; K = anda; Zx = 0; Zz = zancada ? (anda > 0.5 ? zancada : 0) : VUELTA; Wx = Zz * sin(g); Wz = Zz * cos(g); sabe = false;
      return { w: zanco * PI * 2, anda };
    }
    // Lo que avanza, visto desde el cuerpo: hacia el lado y hacia el frente, en sus medidas por segundo.
    const h = g + raiz.rotation.y, C = cos(h), S = sin(h), lx = dx * C - dz * S, lz = dx * S + dz * C, k = 1 - Math.exp(-dt / 0.07), ux = lx / dt, uy = dy / dt, uz = lz / dt, ug = dg / dt;
    // Si la primera imagen ya era de una carrera, la velocidad inicial no es cero.
    if (arranca && hypot(ux, uz) > 100 && K > 0.5 && anda > 0.5 && abs(da / dt) < 3) {
      vx = ux; vy = uy; vz = uz; vg = ug; ritmo = da / dt;
      if (abs(da) > 1e-4 && hypot(dx, dz) < 90 * abs(da)) { Wx = dx / da; Wz = dz / da; sabe = true; }
    }
    ax = (ux - vx) / 0.07; ay = (uy - vy) / 0.07; az = (uz - vz) / 0.07;
    const ag = (ug - vg) / 0.05;
    vx += (ux - vx) * k; vy += (uy - vy) * k; vz += (uz - vz) * k; vg += (ug - vg) * (1 - Math.exp(-dt / 0.05));
    // El cuerpo tarda en empezar a voltear, y al final se pasa un poquito.
    raiz.rotation.y = tope(muelle(M.vuelta, 0, 6.5, 0.75, dt), -0.55, 0.55);
    M.vuelta.v -= ag * dt * (ag * ug < 0 ? 0.25 : 1);
    const firme1 = 0.2 + 0.8 * min(1, K * 1.5); // a brincos, por el aire, no carga el cuerpo
    muelle(M.carga, tope(az * 0.0011, -0.13, 0.13) * firme1, 10.5, 0.42, dt);
    muelle(M.ladea, tope(-(ax + vz * vg) * 0.0009, -0.09, 0.09) * firme1, 9, 0.5, dt);
    muelle(M.hunde, min(2.4, abs(az) * 0.016 + abs(ag) * 0.03), 13, 0.42, dt);
    // El paso: si el guion cambia de pie de golpe, se sigue con el que iba y se pone al suyo sin prisa, andando; parado, se vuelve a empezar.
    const pide = abs(da / dt) < 5 ? da / dt : ritmo;
    ritmo += tope(pide - ritmo, -10 * dt, 10 * dt);
    const pasa = ritmo * dt;
    fase += da - pasa;
    if (K > 0.3 && abs(da) > 1e-4) fase += tope(round(fase) - fase, -0.22 * dt, 0.22 * dt);
    K += tope(anda - K, -dt / 0.34, dt / 0.16);
    if (K < 0.004) fase = ritmo = 0;
    // Lo que avanza en una vuelta de paso. Si pisa sin moverse, nada; si acaba de arrancar, lo de la última vez.
    if (abs(pasa) > 1e-4) {
      // Para doblar hacia otro rato, deja algo más de tiempo al pie de apoyo.
      const q = sabe ? 1 - Math.exp(-abs(pasa) / (cambia ? 0.28 : 0.21)) : K < 0.1 ? 1 : 0.1, tx = dx / pasa, tz = dz / pasa, l = hypot(tx, tz), c = l > 90 ? 90 / l : 1;
      Wx += (tx * c - Wx) * q; Wz += (tz * c - Wz) * q; sabe = true;
    } else if (K < 0.004) sabe = false;
    // Se guarda en el suelo y no en el cuerpo: así, aunque el oso voltee, el pie que pisa no se va con él.
    { const v2 = g + raiz.rotation.y, C2 = cos(v2), S2 = sin(v2); Zx = Wx * C2 - Wz * S2; Zz = Wx * S2 + Wz * C2; }
    return { w: (zanco - fase) * PI * 2, anda: K };
  }

  /** Pone las dos patas: plantada la que apoya, por el aire la otra. `w`, la vuelta de paso; `anda`, cuánto. */
  function pisa(w, anda, cambia, bota, apoyoCorto = false, zancada = 0) {
    // Las botas de los pequeños conocen su zancada incluso al arrancar.
    // El apoyo dura lo mismo mientras la velocidad medida cobra ritmo.
    apoyoCorto ||= zancada > 0;
    const Z = hypot(Zx, Zz), tela = fa?.userData.tela, nx = Z > 0.5 ? Zx / Z : 0, nz = Z > 0.5 ? Zz / Z : 1, q = zancada ? 18 / zancada : tope((2 * (tela ? CON_FALDA : apoyoCorto ? 9.5 : ABRE)) / max(Z, 1), tela ? 0.32 : apoyoCorto ? 0.2 : 0.34, cambia ? 0.55 : 0.6), A = (q * Z) / 2, frente = max(0, nz) * min(1, Z / 40), k = paso(0, 0.55, anda), alza = min(1, anda * 2.2), corre = 1 - paso(0.34, 0.50, q), medio = w / PI - 0.5, vuela = corre * max(0, 1 - ((medio - round(medio)) / max(0.02, 0.5 - q)) ** 2) * 1.7;
    // Al girar sobre la plaza puede seguir habiendo inercia. La velocidad
    // del cuadro distingue esa vuelta quieta de la curva de la carrera.
    const rapidez = apoyoCorto ? hypot(vx, vz) : 0;
    const carrera = apoyoCorto ? k * (zancada ? paso(69, 110, rapidez) : paso(90, 145, rapidez)) : 0;
    const desdeSuelo = apoyoCorto ? paso(1, 35, velocidad) : 1;
    const giro = apoyoCorto ? paso(0.3, 2.4, abs(vg)) * (1 - paso(4, 40, velocidad)) : 0;
    esquinas = [];
    [[pi, fi, 0, 5], [pd, fd, 0.5, 6]].forEach(([p, pie, mitad, i]) => {
      const f = w / (2 * PI) + mitad, u = f - round(f);
      let a, sube = 0, rueda; // dónde va el pie a lo largo del camino, cuánto se levanta y cuánto se inclina la suela
      if (abs(u) <= q / 2) {
        const s = u / (q / 2);
        a = -s * A;
        rueda = s < 0 ? -0.3 * paso(0.35, 1, -s) : 0.55 * paso(0.25, 1, s);
      } else {
        // Por el aire sale y llega con la velocidad del suelo, para no arrastrarse.
        const s = ((u > 0 ? u : u + 1) - q / 2) / (1 - q), m = (tela && !zancada ? -0.54 : -0.8) * Z * (1 - q), s2 = s * s, s3 = s2 * s;
        a = A * (6 * s2 - 4 * s3 - 1) + m * (2 * s3 - 3 * s2 + s);
        // (645) Al correr hay un momento con las dos patas en el aire: se despegan de una vez, para que no parezca que patina.
        sube = sin(PI * s ** (1 - 0.15 * (1 - corre))) ** (2 - 0.95 * corre);
        rueda = 0.55 * (1 - paso(0, 0.45, s)) - 0.3 * paso(0.4, 0.95, s);
      }
      rueda *= frente * k * (tela ? 0.6 : 1);
      // La punta nueva abarca más del doble del pie antiguo. El tobillo
      // recorre el mismo arco con menos giro y la suela no cruza la losa.
      // Las botas entran casi planas para recoger el canto de la rampa.
      if (zancada) rueda *= rueda > 0 ? 0.7 : 0.3;
      if (pisada) rueda *= rueda > 0 ? 0.44 : 0.53;
      // (781) El rey y el martillo siguen el compás sin enterrar el talón.
      if (i === 6 && bota && pisada) rueda -= 0.6 * bota;
      // El pie gira sobre la punta al irse y sobre el talón al llegar.
      const apoya = pisada ? (rueda > 0 ? pisada.punta ?? PUNTA : pisada.talon ?? TALON) : (rueda > 0 ? 7 : -4);
      const C = cos(rueda), S = sin(rueda), az2 = apoya * (1 - C) + TOBILLO * S;
      // La planta sin bota es redonda. El punto de apoyo se desplaza entre
      // la palma y el dedo central según la inclinación (las elipses de osos.js).
      // En la suela de felpa apoyan dos perfiles de vértices, el plano
      // de la base y el de la primera hilera redondeada (peluche-ropa.js).
      const ay2 = apoyoCorto && !zancada ? max(6 * C + (S > 0 ? 9.016 : -2.678) * S, 5.8495 * C + (S > 0 ? 10.685 : -4.348) * S) : pisada === 'pata'
        ? max(1.6 * C + 3.4 * S + hypot(5.6 * C, 10.4 * S), 2.5 * C + 12.4 * S + hypot(3.1 * C, 3.6 * S))
        : apoya * S + TOBILLO * C;
      const cierra = desdeSuelo * 4 * k * (1 - k) * min(1, abs(a) / 8) * 2.4;
      let x = a * nx * k, z = a * nz * k + az2, rumbo = 0;
      if (apoyoCorto) {
        sube *= desdeSuelo + (1 - desdeSuelo) * paso(0.25, 0.39, abs(u));
        // La cuerda del arco apunta a mitad del giro. Cada tobillo recorre
        // su propio radio y la planta conserva el rumbo al apoyar.
        const arco = a * vg / max(rapidez, 1), medio = arco * 0.5 - raiz.rotation.y;
        rumbo = (arco - raiz.rotation.y) * carrera;
        x += carrera * (a * sin(medio) + base[i].x * (cos(rumbo) - 1) + az2 * sin(rumbo) - x);
        z += carrera * (a * cos(medio) - base[i].x * sin(rumbo) + az2 * cos(rumbo) - z);
        if (giro) {
          // En parado da tres pasos por media vuelta. Alterna el apoyo y
          // recoge el talón libre sin despegar las dos plantas a la vez.
          const avance = (g0 + raiz.rotation.y + 0.12) * 1.5 / PI + mitad, zanca = avance - Math.floor(avance);
          const t = zancada ? paso(0.22, 0.78, zanca) : paso(0.25, 0.75, zanca), angulo = (t - zanca) * PI / 1.5;
          rumbo = giro * angulo;
          x += giro * (base[i].x * (cos(angulo) - 1) - x);
          z += giro * (-base[i].x * sin(angulo) - z);
          sube = sube * (1 - paso(0, 0.5, giro)) + paso(0.5, 1, giro) * t * (1 - t) * 2;
        }
      }
      const y = ay2 + sube * (3.2 + 2.2 * min(1, Z / VUELTA)) * alza * (tela ? 0.75 : 1) + cierra + vuela * alza * desdeSuelo;
      if (tela) { const l = i === 5 ? -1 : 1, u0 = 9.6 * l + x, v0 = max(0, y - TOBILLO); esquinas.push([u0 + 6.8 * l, z + 12.4, v0], [u0 + 1.5 * l, z + 15.4, v0], [u0 + 5.8 * l, z - 5.8, v0]); }
      const cae = CADERA - y, gx = tope(atan2(-z, cae), -0.86, 0.86), gz = tope(atan2(x, cae), -0.3, 0.3);
      p.rotation.set(gx, 0, gz);
      // Lo que la pata no alcanza lo pone la cadera, que va dentro del cuerpo.
      p.position.set(base[i].x + tope(x - PIERNA * sin(gz), -3, 3), base[i].y + tope(PIERNA * cos(gx) * cos(gz) - cae, -5, 4), base[i].z + tope(z + PIERNA * sin(gx), -5, 5));
      if (pisada) {
        // Quitar también la inclinación lateral de la pierna al doblar.
        if (rumbo) { pie.rotation.set(0, rumbo, 0); pie.rotateX(rueda); }
        else pie.rotation.set(rueda, 0, 0);
        pie.quaternion.premultiply(invPierna.copy(p.quaternion).invert());
      } else pie.rotation.set(rueda - gx, 0, -gz);
    });
    return { corre, firme: q };
  }

  /** Las orejas y la falda, después de que la cabeza y el cuerpo ya se movieron. `alto`: lo que sube el cuerpo. */
  /** La falda: cuelga a plomo aunque el cuerpo se incline, se mece desde la cintura y se abre lo que piden los pies, que nunca la atraviesan. */
  function cuelgaTela(cuerpo) {
    if (!fa?.userData.tela) return;
    const cae = tope(M.falda.x, -0.12, 0.12) - 0.7 * cuerpo.x, C = cos(cuerpo.y), S = sin(cuerpo.y);
    let k = 1;
    for (const [x, z, y] of esquinas) k = max(k, (hypot(x * C - z * S, (x * S + z * C + 24 * cae) / 0.9) + 3.5 + 0.4 * y) / (fa.userData.tela - 1));
    k = min(k, 1.3);
    fa.scale.set(k, 1, k);
    fa.rotation.set(cae, tope(M.faldaG.x, -0.3, 0.3), tope(M.faldaL.x, -0.14, 0.14) - 0.5 * cuerpo.z);
    if (fa.userData.sienta !== undefined) sientaFalda(fa, b[18], fa.userData.sienta);
  }
  function despues(dt, cabeza, cuerpo, alto) {
    if (dt === 0 && vivo) return;
    if (!vivo) { cuelgaTela(cuerpo); ca.r = [cabeza.x, cabeza.y, cabeza.z, alto]; ca.v = [0, 0, 0, 0]; return; }
    const r = [cabeza.x + cuerpo.x, cabeza.y + cuerpo.y, cabeza.z + cuerpo.z, alto], k = 1 - Math.exp(-dt / 0.035), a = r.map((v, i) => { const u = (v - ca.r[i]) / dt, c = (u - ca.v[i]) / 0.035; ca.v[i] += (u - ca.v[i]) * k; return c; });
    ca.r = r;
    const sube = ay + a[3];
    M.oreja.v -= (a[0] * 0.5 + az * 0.3) * dt;
    M.orejaL.v -= (a[2] * 0.6 - ax * 0.2) * dt;
    M.orejaA.v += sube * 0.22 * dt;
    muelle(M.oreja, tope(-vz * 0.0011, -0.12, 0.12), 19, 0.3, dt);
    muelle(M.orejaL, 0, 19, 0.3, dt);
    muelle(M.orejaA, 0, 21, 0.32, dt);
    muelle(M.cuelga, tope(vz * 0.0035, -0.3, 0.3), 5.2, 0.32, dt);
    muelle(M.cuelgaL, tope(vx * 0.0035, -0.3, 0.3), 5.2, 0.32, dt);
    M.cuelga.v += az * 0.004 * dt;
    M.cuelgaL.v += ax * 0.004 * dt;
    M.falda.v += (az * 0.09 - a[0] * 0.2) * dt;
    M.faldaL.v -= (ax * 0.09 + a[2] * 0.3) * dt;
    M.faldaG.v -= a[1] * 0.35 * dt;
    muelle(M.falda, tope(vz * 0.0012, -0.12, 0.12), 13, 0.3, dt);
    muelle(M.faldaL, 0, 13, 0.3, dt);
    muelle(M.faldaG, 0, 12, 0.32, dt);
    cuelgaTela(cuerpo);
  }
  return {
    mide, pisa, despues,
    /** Lo que la cara va por delante del cuerpo, y mira hacia donde voltea. */
    get mira() { return tope(vg * 0.055, -0.24, 0.24) - M.vuelta.x; }, get carga() { return M.carga.x; }, get ladea() { return M.ladea.x; }, get hunde() { return M.hunde.x; },
    /** [hacia atrás, de lado, abiertas] */
    get orejas() { return [tope(M.oreja.x, -0.42, 0.42), tope(M.orejaL.x, -0.3, 0.3), tope(M.orejaA.x, -0.34, 0.34)]; },
    /** Lo que se queda atrás de lo que cuelga o flota: [en el camino, de lado]. */
    get cuelga() { return [M.cuelga.x, M.cuelgaL.x]; },
  };
}
