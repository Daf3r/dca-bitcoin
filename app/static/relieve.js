// Campamento 437. La luz del valle. `macizo.js` pinta, además del color, una lámina con la forma: hacia dónde mira cada cara de la
// roca (rojo y verde) y cuánto se dobla cada copa con el viento (azul). Aquí la tarjeta gráfica junta las dos con el sitio del sol o de
// la luna. El dibujo, la silueta y las semillas son los de siempre: solo cambia cómo recibe la luz.
const VERTICE = `
  in vec2 aPosition;
  in vec2 aUV;
  out vec2 vUV;
  uniform mat3 uProjectionMatrix;
  uniform mat3 uWorldTransformMatrix;
  uniform mat3 uTransformMatrix;
  void main() {
    mat3 m = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
    gl_Position = vec4((m * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
    vUV = aUV;
  }`;
/** Ruido suave en dos dimensiones y su suma en tres tamaños, para la bruma y los destellos. */
export const RUIDO = `
  float azar(vec2 p) {
    p = fract(p * vec2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return fract(p.x * p.y);
  }
  float ruido(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(azar(i), azar(i + vec2(1.0, 0.0)), f.x), mix(azar(i + vec2(0.0, 1.0)), azar(i + 1.0), f.x), f.y);
  }
  float jirones(vec2 p) {
    return ruido(p) * 0.55 + ruido(p * 2.1 + 7.3) * 0.3 + ruido(p * 4.3 + 1.7) * 0.15;
  }`;

/**
 * Cómo ilumina cada hora: color de la luz, tinte de la sombra, color de la bruma y cuatro medidas (relieve, contraluz, bruma y brillo de
 * la roca). Los haces solo se ven con el sol bajo o con la luna.
 */
export const LUCES = {
  dia: { luz: [1, 0.95, 0.8], sombra: [0.16, 0.33, 0.45], bruma: [0.86, 0.96, 0.93], medidas: [0.6, 0.34, 0.24, 0.14], haces: 0.14, estela: 0.62 },
  amanecer: { luz: [1, 0.8, 0.53], sombra: [0.3, 0.23, 0.42], bruma: [1, 0.87, 0.76], medidas: [0.85, 0.7, 0.42, 0.26], haces: 0.4, estela: 0.85 },
  atardecer: { luz: [1, 0.68, 0.42], sombra: [0.24, 0.14, 0.38], bruma: [0.98, 0.66, 0.62], medidas: [0.95, 0.85, 0.28, 0.28], haces: 0.44, estela: 1 },
  noche: { luz: [0.62, 0.78, 1], sombra: [0.04, 0.08, 0.2], bruma: [0.4, 0.52, 0.76], medidas: [0.95, 0.6, 0.26, 0.3], haces: 0.2, estela: 0.75 },
};

const lista = (v) => new Float32Array(v);
export function malla(pixi, { nombre, fragment, recursos, uniformes, ancho, alto, textura }) {
  const shader = new pixi.Shader({
    glProgram: pixi.GlProgram.from({ name: nombre, preferredFragmentPrecision: 'highp', vertex: VERTICE, fragment }),
    resources: { ...recursos, valores: uniformes },
  });
  const m = new pixi.Mesh({ geometry: new pixi.MeshGeometry(), shader, texture: textura });
  m.scale.set(ancho, alto);
  return m;
}

/** La montaña con volumen. `color` y `forma` son las dos láminas de `pintarMacizo`, del mismo tamaño. */
export function monteConLuz(pixi, { color, forma, ancho, alto, sol, banda, cielo }) {
  const { luz, sombra, bruma, medidas } = LUCES[cielo] || LUCES.dia;
  return malla(pixi, {
    nombre: 'luz-del-macizo', ancho, alto, textura: color,
    recursos: { uPintura: color.source, uForma: forma.source },
    uniformes: {
      uTam: { value: lista([ancho, alto]), type: 'vec2<f32>' },
      uSol: { value: lista(sol), type: 'vec2<f32>' },
      uBanda: { value: lista(banda), type: 'vec2<f32>' },
      uRaton: { value: lista([0, 0]), type: 'vec2<f32>' },
      uLuz: { value: lista(luz), type: 'vec3<f32>' },
      uSombra: { value: lista(sombra), type: 'vec3<f32>' },
      uBruma: { value: lista(bruma), type: 'vec3<f32>' },
      uMedidas: { value: lista(medidas), type: 'vec4<f32>' },
      uTiempo: { value: 0, type: 'f32' },
      uViento: { value: 1, type: 'f32' },
    },
    fragment: `
      in vec2 vUV;
      out vec4 finalColor;
      uniform sampler2D uPintura;
      uniform sampler2D uForma;
      uniform vec2 uTam;
      uniform vec2 uSol;
      uniform vec2 uBanda;
      uniform vec2 uRaton;
      uniform vec3 uLuz;
      uniform vec3 uSombra;
      uniform vec3 uBruma;
      uniform vec4 uMedidas;
      uniform float uTiempo;
      uniform float uViento;
      ${RUIDO}
      float tono(vec2 uv) { return dot(texture(uPintura, uv).rgb, vec3(0.3, 0.59, 0.11)); }
      void main() {
        vec2 px = 1.0 / uTam;
        vec2 p = vUV * uTam;
        // Las copas se mecen: cada una lee su color un poco más allá, más cuanto más alta la rama.
        float copa = texture(uForma, vUV).b;
        float aire = sin(uTiempo * 1.1 + p.x * 0.016) + 0.6 * sin(uTiempo * 2.3 + p.x * 0.047 + p.y * 0.02);
        vec2 uv = vUV + vec2(aire * copa * copa * 1.5 * uViento, 0.0) * px;
        vec4 c = texture(uPintura, uv);
        if (c.a < 0.004) { finalColor = vec4(0.0); return; }
        vec4 f = texture(uForma, uv);
        vec2 cara = f.a > 0.02 ? f.rg / f.a * 2.0 - 1.0 : vec2(0.0);
        // El grano de la pintura también tiene relieve: las aristas claras sobresalen.
        cara += vec2(tono(uv - vec2(px.x, 0.0)) - tono(uv + vec2(px.x, 0.0)), tono(uv + vec2(0.0, px.y)) - tono(uv - vec2(0.0, px.y))) * 0.9;
        vec3 n = normalize(vec3(cara, 0.72));
        vec2 haciaElSol = (uSol - p) / uTam.y * vec2(1.0, -1.0);
        vec3 l = normalize(vec3(haciaElSol * 1.1 + uRaton * vec2(0.9, 0.6), 0.8));
        float gana = dot(n, l) - l.z;
        float claro = max(gana, 0.0), oscuro = max(-gana, 0.0);
        float t = dot(c.rgb, vec3(0.3, 0.59, 0.11));
        vec3 pintura = c.rgb * (1.0 + claro * uMedidas.x * 1.25);
        pintura += uLuz * c.a * claro * uMedidas.x * (0.1 + t * 0.34);
        pintura = mix(pintura, uSombra * c.a * (0.35 + t), clamp(oscuro * uMedidas.x * 0.8, 0.0, 0.62));
        // Un destello corto en las caras que miran justo entre la luz y quien mira.
        float brillo = pow(max(dot(n, normalize(l + vec3(0.0, 0.0, 1.0))), 0.0), 26.0) * (1.0 - copa);
        pintura += uLuz * c.a * brillo * uMedidas.w * t;
        // Lo más claro se comprime en vez de quemarse: la nieve conserva sus planos.
        pintura -= max(vec3(0.0), pintura - 0.72 * c.a) * 0.55;
        // Contraluz: el filo que da al astro se enciende.
        vec2 rumbo = normalize(uSol - p) * px;
        float filo = (1.0 - texture(uPintura, vUV + rumbo * 1.6).a) * 0.75 + (1.0 - texture(uPintura, vUV + rumbo * 5.0).a) * 0.35;
        pintura += uLuz * c.a * filo * uMedidas.y * (1.0 - 0.7 * smoothstep(0.45, 0.95, vUV.y));
        // Jirones de bruma entre la roca y el bosque.
        float v = (p.y - uBanda.x) / uBanda.y;
        float faja = smoothstep(0.0, 0.34, v) * (1.0 - smoothstep(0.5, 1.0, v));
        float nube = smoothstep(0.42, 0.86, jirones(vec2(p.x * 0.0042 - uTiempo * 0.021, p.y * 0.0125 + uTiempo * 0.006)));
        pintura = mix(pintura, uBruma * c.a, faja * nube * uMedidas.z);
        pintura += (azar(p) - 0.5) * 0.008 * c.a;
        finalColor = vec4(clamp(pintura, 0.0, c.a), c.a);
      }`,
  });
}

/**
 * Los haces que rodean la montaña. `sombra` es la silueta del monte ya estirada desde el sol (`estirarHaces`): donde la roca lo tapa, no
 * llega luz. Va sobre el cielo y el lago, detrás del monte.
 */
export function hacesDeLuz(pixi, { sombra, ancho, alto, sol, radio, cielo }) {
  const { luz, haces } = LUCES[cielo] || LUCES.dia;
  const m = malla(pixi, {
    nombre: 'haces-del-sol', ancho, alto, textura: sombra,
    recursos: { uSombra: sombra.source },
    uniformes: {
      uTam: { value: lista([ancho, alto]), type: 'vec2<f32>' },
      uSol: { value: lista(sol), type: 'vec2<f32>' },
      uLuz: { value: lista(luz), type: 'vec3<f32>' },
      uFuerza: { value: lista([haces, radio]), type: 'vec2<f32>' },
      uTiempo: { value: 0, type: 'f32' },
    },
    fragment: `
      in vec2 vUV;
      out vec4 finalColor;
      uniform sampler2D uSombra;
      uniform vec2 uTam;
      uniform vec2 uSol;
      uniform vec3 uLuz;
      uniform vec2 uFuerza;
      uniform float uTiempo;
      ${RUIDO}
      void main() {
        vec2 d = vUV * uTam - uSol;
        float lejos = length(d) / uFuerza.y;
        float giro = atan(d.y, d.x);
        float vetas = 0.62 + 0.38 * ruido(vec2(giro * 9.0 + 40.0, uTiempo * 0.09)) + 0.22 * ruido(vec2(giro * 23.0 + 90.0, uTiempo * 0.13));
        float paso = 1.0 - texture(uSombra, vUV).a;
        float a = uFuerza.x * vetas * paso * pow(max(0.0, 1.0 - lejos), 1.7) * smoothstep(0.02, 0.17, lejos) * smoothstep(0.0, 0.24, vUV.y);
        a += (azar(vUV * uTam) - 0.5) * 0.006;
        a = clamp(a, 0.0, 1.0);
        finalColor = vec4(uLuz * a, a);
      }`,
  });
  return m;
}

/** La silueta del monte, alargada desde el sol: seis copias cada vez mayores bastan, porque el resultado va borroso y a un cuarto de tamaño. */
export function estirarHaces(ctx, monte, ancho, alto, [x, y]) {
  ctx.drawImage(monte, 0, 0, ancho, alto);
  const paso = document.createElement('canvas');
  paso.width = ctx.canvas.width;
  paso.height = ctx.canvas.height;
  const c = paso.getContext('2d');
  for (let i = 0; i < 6; i++) {
    c.clearRect(0, 0, paso.width, paso.height);
    c.drawImage(ctx.canvas, 0, 0);
    const k = 1 + 0.018 * 1.75 ** i;
    ctx.globalAlpha = 0.55;
    ctx.drawImage(paso, x - x * k, y - y * k, ancho * k, alto * k);
  }
  ctx.globalAlpha = 1;
  paso.width = paso.height = 0;
}
