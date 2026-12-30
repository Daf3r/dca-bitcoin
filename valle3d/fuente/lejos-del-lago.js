// El relieve entre el bosque de la otra orilla y la sierra. Se modela en
// unidades del encuadre, una vez, y la cámara puede rodearlo como al faro.
import * as T from 'three';
import { F, rayo } from './encuadre.js';
import { mate, RUIDO, U } from './materiales.js';
import { perfil } from './perfil-del-lago.js';
import { masLigeroEnElAgua, Modelo, semilla } from './util.js';

const { cos, sin, PI } = Math;
/** Cómo se ve el agua que baja. Un mundo puede traer la suya en su perfil (`agua`). */
const AGUA = `float agua=ruido(P*vec2(.25,.55)+uTiempo*vec2(.08,1.44));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.99,1.),.48*smoothstep(.58,.89,agua));
        diffuseColor.rgb*=.74+.43*b+.27*agua;`;
export function lejosDelLago() {
  const m = new Modelo(),
    az = semilla(791),
    { x, y, d, nombre, arma } = perfil;
  // El atributo escalar de Modelo permite mover los bloques rígidos por separado.
  // Cada uno mantiene sus propios reflejos y luces en una sola malla.
  let bloque = 0;
  function parte(id, f) {
    const anterior = bloque,
      marca = m.hueso;
    bloque = id;
    m.hueso = 32 * id + (marca % 32);
    f();
    bloque = anterior;
    m.hueso = marca;
  }
  function luz(tipo, f) {
    const marca = m.hueso;
    m.hueso = 4 * Math.floor(marca / 4) + tipo;
    f();
    m.hueso = marca;
  }
  // El acabado cambia dentro de la misma malla. Cada detalle conserva
  // su luz propia y el balanceo de la isla a la que está sujeto.
  function piel(acabado, f) {
    const marca = m.hueso;
    m.hueso = 32 * bloque + 4 * acabado + (marca % 4);
    const hecho = f();
    m.hueso = marca;
    return hecho;
  }
  // Las secciones comparten aristas. Cada cota lleva su color y su radio.
  // Se cierran ambos extremos, también debajo de las islas suspendidas.
  function roca(filas, n = 20, grano = 0.12) {
    const pos = [],
      cols = [],
      tono = new T.Color();
    const anillos = filas.map(([h, r, , dx = 0], j) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i * 2 * PI) / n,
          c = cos(a),
          s = sin(a),
          u = (az() - 0.5) * grano;
        const k = r * (1 + u + grano * (0.48 * cos(a * 3) + 0.32 * sin(a * 7 + 0.18 * j)));
        return [dx + k * c, h + u * Math.min(21, r), k * s];
      })
    );
    function cara(a, b, c, color) {
      pos.push(...a, ...b, ...c);
      tono.set(color).multiplyScalar(0.77 + az() * 0.23);
      for (let i = 0; i < 3; i++) tono.toArray(cols, cols.length);
    }
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      for (let j = 1; j < filas.length; j++) {
        const a = anillos[j - 1],
          b = anillos[j],
          color = filas[j][2];
        cara(a[i], b[i], b[k], color);
        cara(a[i], b[k], a[k], color);
      }
      for (const j of [0, filas.length - 1]) {
        const [h, , color, cx] = filas[j],
          a = anillos[j];
        cara([cx || 0, h, 0], a[j ? k : i], a[j ? i : k], color);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    m.pon(g, new Float32Array(cols));
  }
  // Cuatro pisos de ramas con el mismo perfil quebrado de los pinos
  // cercanos. Se reutilizan tanto en el valle como en los dos reinos.
  function ramas(n) {
    // La cara inferior termina en los mismos dientes que la superior.
    // Se duplican solo sus normales, para marcar el pliegue en el borde.
    const g = new T.BufferGeometry(),
      p = [],
      ix = [];
    for (let j = 0; j < n; j++) {
      const a = (2 * PI * j) / n,
        r = j % 2 ? 0.85 : 1.09;
      p.push(sin(a) * r, j % 2 ? 0.086 : -0.048, cos(a) * r);
    }
    p.push(...p, 0, 0.09, 0);
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      ix.push(p.length / 3, j, k, 2 * n, n + k, n + j);
      p.push(0, 1, 0);
    }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return g;
  }
  const copa = ramas(8);
  function cipres(x, y, z, alto, base, tono) {
    const a = az() * 6.28;
    m.en({ x, y, z, ry: a, s: alto }, () => {
      m.cil(0.061, 0.037, 0.68, '#543d30', { n: 5, y: 0.135 });
      for (let j = 0; j < 4; j++) {
        const r = 0.275 - 0.042 * j,
          h = 0.17 + 0.182 * j;
        m.pon(copa, [base, tono], { y: h, sx: r, sy: 0.42 - 0.044 * j, sz: r, ry: j * 0.73 });
      }
    });
  }
  const centro = rayo(x, y, d),
    tam = (d / F) * (perfil.amplitud ?? 1);
  m.en({ ...centro, s: tam }, () => arma({ m, rocas: roca, cipres, az, parte, luz, piel }));
  const g = m.geometria(perfil.espejo ?? 0);
  g.setAttribute('tramo', g.getAttribute('hueso'));
  g.deleteAttribute('hueso');
  // El vuelo, la tela y los fragmentos usan las mismas unidades que
  // el modelo. El reloj de la escena se detiene con movimiento reducido.
  const origen = centro
    .toArray()
    .map(n => n.toFixed(6))
    .join(',');
  const escala = tam.toFixed(8);
  // Está delante de la sierra lejana. Entre los dos planos queda un
  // claro de aire. Si llega niebla baja, cubre los dos por igual.
  const bruma = {
    get value() {
      const capa = Math.min(1, U.uNeblina.value + U.uMar.value);
      return U.uNieblaD.value * (0.64 + 0.36 * capa);
    },
  };
  const o = new T.Mesh(
    g,
    mate(
      { uniforms: { uNieblaD: bruma } },
      {
        seco: true,
        cabezaV: 'attribute float tramo; varying float vLuz, vPiel; varying vec3 vLocal;',
        vertice: `float bloque = floor(tramo/32.);
      vPiel = floor(mod(tramo,32.)*.25);
      vec3 p0 = vec3(${origen});
      vLocal = (transformed - p0) / ${escala};
      vLuz = mod(tramo,4.);
      if (bloque > .5) {
        vec3 q = vLocal;
        ${perfil.movimiento}
        transformed = q * ${escala} + p0;
      }`,
        cabeza: `${RUIDO}
      varying float vPiel, vLuz;
      varying vec3 vLocal;`,
        color: `if(vPiel>.5) {
      // El grano se mide sobre la roca y el muro, nunca sobre la pantalla.
      // Al alejarse, el filtro deja la mancha grande y funde la veta fina.
      vec3 N=abs(nm);
      vec2 P=N.y>.68 ? vLocal.xz : vec2(N.x>N.z?vLocal.z:vLocal.x,vLocal.y);
      float s=1.-smoothstep(1.,6.,max(fwidth(P.x),fwidth(P.y)));
      float b=ruido(P*.09);
      float f=s*(ruido(P*.47+b*.42)-.5);
      if(vPiel<1.5){
        float veta = ruido(vec2(P.x*.10,P.y*.27+b));
        diffuseColor.rgb *= .69+.38*b+.28*veta+.39*f;
        diffuseColor.rgb += vec3(.029,.021,.016)*smoothstep(.71,.82,veta);
      } else if(vPiel<2.5){
        vec2 p=P*vec2(.135,.238);
        p.x+=.5*mod(floor(p.y),2.);
        vec2 d=abs(fract(p)-.5);
        float sombra = smoothstep(.39,.5,max(d.x,d.y))*s;
        diffuseColor.rgb *= .77+.31*azar1(floor(p))+.17*b+.39*f-.32*sombra;
      } else if(vPiel<3.5){
        ${perfil.agua ?? AGUA}
      } else if(vPiel<4.5) {
        vec3 V=normalize(cameraPosition-vMundo);
        float canto=pow(1.-max(0.,dot(V,nm)),3.);
        diffuseColor.rgb *= .7+.5*b+.26*f;
        diffuseColor.rgb += (.34*canto+.14*pow(b,5.))*vec3(.7,.95,1.);
      } else {
        float avance = N.y>.68?-1.:1.;
        float rescoldo = ruido(P*vec2(.41,.24)+vec2(b*.5,uTiempo*.77*avance));
        diffuseColor.rgb *= .87+.24*rescoldo-.64*s*smoothstep(.69,.9,rescoldo);
        diffuseColor.g *= .43+.7*rescoldo;
      }
    }`,
        brillo: `if (vLuz > .5) {
      float r = vLuz < 1.5 ? uFaroles : vLuz < 2.5 ?
        .23 + .64*pow(.5+.5*sin(vMundo.y*1.75+uTiempo*3.4+vMundo.x*.48),5.) :
        .54+.31*sin(vMundo.y*.2-uTiempo*1.5);
      outgoingLight += diffuseColor.rgb*r*(.8+1.35*uNoche);
    }`,
      }
    )
  );
  o.name = nombre;
  if (g.userData.grandes) masLigeroEnElAgua(o, [0, g.userData.grandes]);
  // El agua y la roca comparten el perfil. Si se simplifican por separado,
  // los rápidos se hunden en la pared incluso desde la plaza.
  o.userData.entera = true;
  g.computeBoundingSphere();
  g.boundingSphere.radius += perfil.margen * tam;
  return o;
}
