// Campamento 73. Texturas dibujadas una vez por encuadre. El tren, el vapor,
// los reflejos y los planos del bosque se mueven sin repintar los lienzos.
import { pintarMacizo } from './macizo.js';
import { RUIDO, LUCES, malla, monteConLuz, hacesDeLuz, estirarHaces } from './relieve.js';

// El embalse y el reflejo comparten textura y pasada. Solo en la franja
// de agua se lee un segundo punto de la ribera, invertido y desplazado.
// El muestreo se mantiene dentro de su medio píxel, también con DPR alto.
// 437 · La misma pasada lleva la estela del sol o de la luna sobre el agua y la bruma que se levanta de la orilla.
function embalse(pixi, textura, ancho, alto, orilla, { sol, agua, cielo }) {
  const { luz, bruma, medidas, estela } = LUCES[cielo] || LUCES.dia;
  return malla(pixi, {
    nombre: 'agua-del-valle', ancho, alto, textura,
    recursos: { uRibera: textura.source },
    uniformes: {
      uTiempo: { value: 0, type: 'f32' },
      uOrilla: { value: orilla, type: 'f32' },
      uTam: { value: new Float32Array([ancho, alto]), type: 'vec2<f32>' },
      uMargen: { value: new Float32Array([0.5 / textura.width, 0.5 / textura.height]), type: 'vec2<f32>' },
      uAstro: { value: new Float32Array([sol, agua, estela, medidas[2]]), type: 'vec4<f32>' },
      uLuz: { value: new Float32Array(luz), type: 'vec3<f32>' },
      uBruma: { value: new Float32Array(bruma), type: 'vec3<f32>' },
    },
    fragment: `
      in vec2 vUV;
      out vec4 finalColor;
      uniform sampler2D uRibera;
      uniform vec2 uTam;
      uniform float uTiempo;
      uniform float uOrilla;
      uniform vec2 uMargen;
      uniform vec4 uAstro;
      uniform vec3 uLuz;
      uniform vec3 uBruma;
      ${RUIDO}
      void main() {
        vec4 base = texture(uRibera, vUV);
        vec2 p = vUV * uTam - vec2(0.0, uOrilla);
        float alto = uOrilla * 0.65;
        if (p.y >= 0.0 && p.y <= alto) {
          float lejos = p.y / alto;
          float a = sin(p.y * 1.24 + p.x * 0.043 + uTiempo * 2.1);
          float b = sin(p.y * 0.58 - p.x * 0.024 - uTiempo * 1.3);
          vec2 deriva = vec2(3.6 * a + 2.2 * b, 1.7 * b + a);
          vec2 q = p + deriva * smoothstep(0.0, 0.26, lejos);
          vec2 uv = vec2(q.x, uOrilla - q.y / 0.65) / uTam;
          vec2 limite = vec2(1.0, uOrilla / uTam.y);
          vec4 reflejo = texture(uRibera, clamp(uv, uMargen, limite - uMargen))
                       * (1.0 - smoothstep(0.04, 0.98, lejos)) * (0.7 + 0.12 * a);
          base = reflejo + base * (1.0 - reflejo.a);
        }
        if (p.y > 0.0) {
          // La estela: destellos finos y juntos en el horizonte, anchos y sueltos cerca.
          float cerca = clamp(p.y / uAstro.y, 0.0, 1.0);
          float d = (p.x - uAstro.x) / (uTam.x * mix(0.016, 0.062, cerca) + 14.0);
          float senda = exp(-d * d);
          float fila = pow(cerca, 0.62) * 26.0;
          float ola = ruido(vec2(p.x * mix(0.11, 0.035, cerca) + sin(floor(fila) * 2.7) * 9.0, fila * 1.7 - uTiempo * 1.15));
          float chispa = smoothstep(0.7 - 0.34 * senda, 0.86 - 0.2 * senda, ola);
          float fuerza = uAstro.z * senda * (0.2 + chispa * 0.8) * smoothstep(0.0, 0.03, cerca);
          base.rgb = mix(base.rgb, uLuz * base.a, clamp(fuerza * 0.92, 0.0, 0.94));
        }
        // La bruma se levanta de la orilla y se deshace sobre el agua.
        float v = p.y / uOrilla;
        float faja = smoothstep(-0.95, -0.08, v) * (1.0 - smoothstep(0.05, 0.62, v));
        float nube = smoothstep(0.3, 0.8, jirones(vec2(p.x * 0.0034 + uTiempo * 0.013, p.y * 0.021)));
        base.rgb = mix(base.rgb, uBruma * base.a, faja * (0.16 + nube * 0.84) * uAstro.w * 1.25);
        finalColor = base;
      }`,
  });
}

const pinturas = {
  // cumbres lejanas, bruma, agua, luz, bosque, sombra, pinos, cara al sol
  dia: ['#568b91', '#c1e1cc', '#36a6a5', '#fff4bf', '#348378', '#154554', '#103c42', '#62b576'],
  amanecer: ['#b07d81', '#ffd8a3', '#a08086', '#ffe6ac', '#74627a', '#413d5e', '#23324c', '#c58863'],
  atardecer: ['#744c72', '#f59f83', '#995878', '#ffde94', '#503f63', '#2d254f', '#191d39', '#ad6364'],
  noche: ['#283055', '#595885', '#283661', '#b6d7ff', '#172c50', '#0d1a35', '#091328', '#34517a'],
};

function semilla(n) {
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
function curva(ctx, color, puntos) {
  ctx.beginPath();
  for (const [x, y] of puntos) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
function circulo(ctx, color, x, y, r) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fill();
}
function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function degradado(ctx, a, b, arriba, abajo) {
  const g = ctx.createLinearGradient(0, a, 0, b);
  g.addColorStop(0, arriba);
  g.addColorStop(1, abajo);
  return g;
}

function abeto(ctx, x, y, h, sombra, luz, rnd) {
  const ancho = h * (0.18 + rnd() * 0.11);
  rect(ctx, sombra, x - h * 0.024, y - h * 0.48, h * 0.048, h * 0.49);
  for (let i = 0; i < 5; i++) {
    const r = ancho * (0.38 + i * 0.16);
    const punta = y - h * (1 - i * 0.135), base = punta + h * (0.28 + i * 0.015);
    curva(ctx, sombra, [[x, punta], [x - r, base], [x - r * 0.39, base - r * 0.2], [x, base + 1], [x + r, base]]);
    curva(ctx, luz, [[x, punta], [x + r, base], [x + r * 0.35, base - r * 0.23], [x + r * 0.46, base], [x + r * 0.09, base - h * 0.06]]);
  }
}

function puente(ctx, ancho, via, k, p) {
  const radio = 18 * k;
  // Un arco por tramo. El agua se ve en los vanos.
  for (let x = -radio; x < ancho + radio; x += radio * 2) {
    const y = via + 7 * k;
    ctx.beginPath();
    ctx.rect(x - radio, y, 2 * radio + 1, radio * 4);
    ctx.moveTo(x - radio * 0.83, y + radio * 4);
    ctx.arc(x, y + radio, radio * 0.83, Math.PI, 2 * Math.PI);
    ctx.lineTo(x + radio * 0.83, y + radio * 4);
    ctx.fillStyle = p[5];
    ctx.fill('evenodd');
    rect(ctx, p[0], x - radio, y, radio * 0.19, radio * 4);
    rect(ctx, p[4], x - radio * 1.22, y + radio, radio * 0.44, k * 2);
    ctx.strokeStyle = p[0];
    ctx.lineWidth = k * 1.5;
    ctx.beginPath();
    ctx.arc(x, y + radio, radio * 0.91, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, p[5], 0, via, ancho, 7.5 * k);
  rect(ctx, p[0], 0, via + 2 * k, ancho, 3 * k);
  rect(ctx, p[3], 0, via + k, ancho, 0.65 * k);
  for (let x = 0; x < ancho; x += 5 * k) rect(ctx, p[6], x, via, k * 2, k);
}

function ferrocarril(ctx, noche, navidad) {
  const hierro = '#172737', oro = '#ffbe51', rojo = noche ? '#a94037' : '#dd5032';
  for (let i = 0; i < 3; i++) {
    const x = i * 39;
    rect(ctx, hierro, x, 18, 40, 3);
    for (const u of [7, 29]) {
      circulo(ctx, hierro, x + u, 21, 4);
      circulo(ctx, oro, x + u, 21, 1.35);
    }
    rect(ctx, i === 1 ? '#197577' : rojo, x + 1, 6, 35, 13);
    rect(ctx, hierro, x, 5, 37, 3);
    rect(ctx, oro, x + 1, 17, 35, 1);
    for (let j = 0; j < 4; j++) {
      const u = x + 4 + j * 8;
      rect(ctx, noche ? '#ffe1a1' : '#253e51', u, 9, 5.6, 5.8);
      if ((j + i) % 3 === 0) {
        circulo(ctx, '#fff0cf', u + 2.8, 12.8, 2.1);
        for (const dx of [1, 4.6]) circulo(ctx, '#fff0cf', u + dx, 11.2, 0.85);
        circulo(ctx, hierro, u + 3, 13.4, 0.64);
      }
      if (navidad) circulo(ctx, ['#ff6b53', '#ffdb5e', '#90ffdb'][j % 3], u, 6.7, 1);
    }
  }
  rect(ctx, rojo, 117, 5, 15, 15);
  rect(ctx, hierro, 115, 3, 19, 3);
  rect(ctx, '#ffe197', 120, 7, 8, 7);
  rect(ctx, hierro, 132, 10, 23, 10);
  rect(ctx, hierro, 146, 3, 5, 8);
  rect(ctx, hierro, 144, 1, 9, 4);
  rect(ctx, oro, 134, 10, 2, 8);
  rect(ctx, rojo, 116, 18, 42, 3);
  circulo(ctx, '#ffffc3', 155, 13, 2);
  rect(ctx, oro, 116, 17, 39, 1);
  for (const x of [125, 137, 149]) {
    circulo(ctx, hierro, x, 20, 5);
    circulo(ctx, '#c64b31', x, 20, 3.3);
    circulo(ctx, oro, x, 20, 1.3);
  }
}

// La misma fracción de viaje para los dos motores. Tres quintos del
// ciclo en el puente, el resto dentro de la sierra. En las medidas
// de la locomotora, la vía empieza en 0 y la boca está en ancho + 12.
export const CRUCE = .6;
export function horarioTren({ tunel, k }) {
  const ancho = tunel / k;
  const distancia = ancho + 178; // cola en -160 al salir y en +18 tras el portal
  const duracion = distancia / (30 * CRUCE);
  const fase = (ancho * .29 + 46) / 30 / duracion;
  return { ancho, distancia, duracion, fase };
}

// Reloj local del ferrocarril. La luz, el viento y el agua no se
// adelantan con la señal de salida. Al cambiar la vista basta con
// trasladar la fase, incluso cuando el convoy ya no está a la vista.
export function viajeTren(trazado, faseAnterior) {
  const horario = horarioTren(trazado);
  let fase = faseAnterior ?? horario.fase;
  let ultimo, enAnden = false, salidaPendiente = false;
  return {
    fase: () => fase,
    avance: () => Math.min(1, fase / CRUCE),
    salida() { salidaPendiente = true; },
    mover(t, enPlaza, silencio) {
      const delta = Math.max(0,t - (ultimo ?? t));
      ultimo = t;
      if (enAnden && !enPlaza) fase = CRUCE + .001 / horario.duracion;
      else if (!enPlaza && !silencio) fase = (fase + delta / horario.duracion) % 1;
      if (salidaPendiente && !enPlaza && !silencio && fase >= CRUCE) fase = 0;
      salidaPendiente = false;
      enAnden = enPlaza;
      return (Math.min(1, fase / CRUCE) * horario.distancia - 160) * trazado.k;
    },
  };
}

// Altura de la vía según el espacio entre el horizonte y la falda que
// oculta el pueblo. La boca del túnel queda junto al perfil real de la roca.
export function trazado(W, H, horizonte, izq, techoTexto, canton, tope = Infinity) {
  const k = Math.min(1.6, Math.max(0.5, Math.min(W / 1100, H / 700)));
  const alto = H - horizonte;
  const fraccion = W >= 1100 ? 0.51 : W >= 700 ? 0.31 : 0.16;
  const limite = Math.min(H - 32 * k, techoTexto + k * 56 + 6);
  const altura = horizonte + Math.max(40 * k, alto * fraccion);
  const via = Math.min(tope, Math.max(limite, horizonte + 12 * k, Math.min(canton - 30 * k - H * .023, altura)));
  const i = Math.max(1, izq.findIndex(([, y]) => y <= via));
  const [x0, y0] = izq[i - 1], [x1, y1] = izq[i];
  const roca = x0 + (x1 - x0) * (via - y0) / (y1 - y0);
  return { via, k, tunel: Math.max(46 * k, roca - 36 * k), orilla: (via - horizonte) * 0.61 };
}

// La vía y el arco usan el mismo origen. La boca queda al fondo del
// tren hasta x=12. La roca de la derecha oculta la salida del recorte.
// Los dos motores comparten cada piedra, también las que enmarcan la luz.
const boca = {
  roca: 'M-9 68V-9L-5-23 9-34 29-39 51-55 64-49 94-16 85 89Z',
  cara: 'M-5-23 9-34 29-39 51-55 34-33 26-30 33-16 24-5ZM-10 2H10V6H-10Z',
  hueco: 'M-8 0V-13A16 16 0 0 1 24-13V0Z',
  fondo: 'M12 0V-13Q12-24 4-27Q21-28 23-13V0Z',
  arco: 'M-10-13A18 18 0 0 1 26-13V1H22V-13A14 14 0 0 0-6-13ZM-10-15H-5V-12H-10ZM21-15H28V-12H21ZM20-3H29V2H20Z',
  luz: 'M4-32H12L10-26H6ZM-6-24L-3-27 0-23-2-21ZM19-27L22-24 18-21 16-23ZM-10-16L-9-20-5-18-6-15ZM25-20L26-16 22-15 21-18Z',
  farol: 'M5-37H11V-32H5Z',
};
function portal(ctx, p, noche, k) {
  ctx.scale(k,k);
  ctx.translate(12,64);
  const pintar = (d,color) => {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(d));
  };
  pintar(boca.roca,p[5]);
  pintar(boca.cara,p[4]);
  pintar(boca.hueco,p[6]);
  pintar(boca.fondo,'#081420');
  pintar(boca.arco,p[0]);
  pintar(boca.luz,noche?'#be8a61':'#f4c079');
  if (noche) {
    const halo = ctx.createRadialGradient(8, -34, 0, 8, -34, 13);
    halo.addColorStop(0, '#ffd362');
    halo.addColorStop(1, '#ff853600');
    circulo(ctx, halo, 8, -34, 13);
  }
  pintar(boca.farol,noche?'#ffef9e':'#ffbe51');
}

// Los dos posaderos pertenecen al mismo macizo. Diez segundos en cada
// rama y cuatro de viaje. La tangente horizontal se anula al aterrizar.
export function vuelo(t, a, b, alto) {
  const fase = t % 28, ida = fase < 14, tiempo = fase % 14;
  const origen = ida ? a : b, fin = ida ? b : a;
  const u = Math.max(0, (tiempo - 10) / 4), arco = Math.sin(Math.PI * u);
  const s = u * u * (3 - 2 * u);
  return {
    x: origen.x + (fin.x - origen.x) * s,
    y: origen.y + (fin.y - origen.y) * s - arco * arco * alto,
    sentido: ida ? 1 : -1, aire: arco,
  };
}

// Torogoz de perfil. Ceja turquesa, antifaz, pecho canela y las dos
// raquetas azules al final de las plumas centrales de la cola.
function torogoz(ctx) {
  for (const dy of [0, 3.3]) {
    curva(ctx, '#182938', [[21, 12], [14, 18 + dy], [3, 23 + dy], [2, 22 + dy]]);
    curva(ctx, '#152332', [[8, 20 + dy], [6, 23 + dy], [0, 24 + dy], [1, 21 + dy]]);
    curva(ctx, '#29c5dd', [[8, 20 + dy], [4, 22.3 + dy], [1, 21 + dy]]);
  }
  curva(ctx, '#163341', [[18, 13], [25, 14], [19, 17], [12, 19]]);
  circulo(ctx, '#392636', 23, 10.5, 7);
  circulo(ctx, '#ed9435', 23.5, 10.4, 6.3);
  curva(ctx, '#122533', [[25, 9], [28, 10], [26.8, 13], [25, 12]]);
  circulo(ctx, '#104644', 26.2, 6, 5.9);
  curva(ctx, '#192737', [[21, 5], [29, 2.7], [32, 5], [37, 7.8], [30, 7.1], [22, 9]]);
  curva(ctx, '#37eef4', [[17, 5], [24, 1], [30, 1.7], [31, 3.2], [25, 3]]);
  curva(ctx, '#a4edf8', [[23, 8], [29, 6.6], [30, 8.6], [24, 9.4]]);
  circulo(ctx, '#fff9cd', 28.3, 4.65, 0.87);
}

function habitantes({ pixi, ramas, pieza, raiz, k, noche, flor }) {
  if (!ramas.length) return () => {};
  const sitios = [...ramas].sort((a, b) => a.x - b.x);
  const n = sitios.length, a = sitios[Math.floor(n * 0.12)], b = sitios[Math.floor(n * 0.88)];
  const luz = noche ? '#ffea83' : flor ? '#ffbc46' : '#a8ebf3';
  const muestra = pieza(16, 16, (ctx) => {
    if (noche) {
      const halo = ctx.createRadialGradient(8, 8, 0.5, 8, 8, 8);
      halo.addColorStop(0, '#ffe967f2');
      halo.addColorStop(1, '#ffb50000');
      circulo(ctx, halo, 8, 8, 8);
      circulo(ctx, '#fffbb7', 8, 8, 1.25);
    } else {
      for (const signo of [-1, 1]) {
        ctx.save();
        ctx.translate(8, 8);
        ctx.scale(signo, 1);
        curva(ctx, '#152537', [[0, 0], [2, -5], [7, -6], [6, 0], [4, 1], [5, 3], [2, 5], [0, 3]]);
        curva(ctx, luz, [[0, 1], [3, -4], [6, -5], [5, -0.5]]);
        circulo(ctx, '#ffdf78', 2.5, 2, 1.55);
        ctx.restore();
      }
    }
  }, 2, raiz);
  const puntos = Array.from({ length: Math.min(n, noche ? 5 : 2) }, (_, j) => {
    const figura = j ? raiz.addChild(new pixi.Sprite(muestra.texture)) : muestra;
    figura.anchor.set(0.5);
    return { figura, rama: sitios[Math.floor(n * ((j * 0.37 + 0.28) % 1))] };
  });
  const tam = Math.max(0.55, k * 0.71);
  let pajaro, ala;
  if (!noche && b.x - a.x > 55 * k) {
    pajaro = pieza(38, 28, torogoz, 2, raiz);
    pajaro.pivot.set(46, 34);
    ala = pieza(21, 13, (ctx) => {
      curva(ctx, '#093741', [[1, 9], [14, 1], [19, 2], [21, 6], [14, 11], [6, 12]]);
      curva(ctx, '#108671', [[2, 9], [14, 1], [18, 3], [11, 8]]);
      curva(ctx, '#31bcb2', [[8, 6], [15, 1.7], [17, 2.4], [12, 5]]);
      curva(ctx, '#357fe3', [[1, 9], [13, 7], [9, 9], [3, 10]]);
    }, 2, raiz);
    ala.pivot.set(38, 10);
  }
  return (t) => {
    if (pajaro) {
      const q = vuelo(t, a, b, Math.min(54 * k, (b.x - a.x) * 0.27));
      pajaro.position.set(q.x, q.y);
      pajaro.scale.set(q.sentido * tam / 2, tam / 2);
      pajaro.rotation = q.sentido * (0.045 * Math.sin(t * 3) + 0.19 * q.aire);
      ala.position.set(q.x - q.sentido * 1.4 * tam, q.y - 7.2 * tam);
      ala.scale.set(q.sentido * tam / 2, tam / 2);
      ala.rotation = pajaro.rotation + q.sentido * q.aire * (0.75 + Math.sin(t * 26) * 0.82);
    }
    puntos.forEach(({ figura, rama }, j) => {
      const u = t + j * 2.48;
      figura.x = rama.x + k * (Math.sin(u * 1.6) * 15 + Math.cos(u * 2.5) * 5);
      figura.y = rama.y - k * (10 + Math.sin(u * 1.14) * 8 + Math.cos(u * 4.1) * 3.6);
      figura.rotation = Math.cos(u * 2.4) * 0.48;
      figura.alpha = noche ? 0.48 + Math.sin(u * 2.2) * 0.44 : 1;
      figura.scale.set(noche ? tam * 0.65 : tam * (0.4 + Math.sin(u * 16) * 0.25), tam * 0.6);
    });
  };
}

// 306 · Leer el reloj que ya usa la animación. Una pausa, un tirón
// aislado o la carga inicial no describen la cadencia de la pantalla.
// Cambiar de escala solo al sostenerla, con margen distinto al volver.
export function costeDelLienzo() {
  let escala=1, previo, muestras=0, favor=0, lapso=0;
  return ahora=>{
    const delta=ahora-previo;
    previo=ahora;
    if (!(delta>0) || delta>150) {
      muestras=favor=lapso=0;
      return escala;
    }
    muestras++;
    lapso+=delta;
    if (escala===1 ? delta>=27 : delta<=21) favor++;
    if (lapso>=3200 && muestras>=48) {
      if (favor>=muestras*.8) escala=escala===1 ? .8 : 1;
      muestras=favor=lapso=0;
    }
    return escala;
  };
}

export function pintarSierra(pixi, { geo, techo, escala, cielo, epoca, flor, navidad, faseTren, ligero }) {
  const { W, H, horizonte } = geo;
  const raiz = new pixi.Container();
  raiz.y = -techo;
  const sierra = raiz.addChild(new pixi.Container());
  sierra.scale.set(1.05);
  sierra.pivot.set(W / 2, H / 2);
  sierra.position.set(W / 2, H / 2);
  const p = pinturas[cielo] || pinturas.dia;
  const noche = cielo === 'noche' || cielo === 'atardecer';
  const { via, k, tunel, orilla } = geo.trazado;
  // La primera loma cubre por completo el agua desde vía + (35 + 20) k.
  // El margen deja sitio al viento y al redondeo de las coordenadas.
  const alto = Math.min(H - horizonte, Math.ceil(via - horizonte + 64 * k));
  const ancho = tunel + 13 * k;
  const rnd = semilla(732);
  // El humo y las aves comparten láminas. Cada Canvas tiene un único
  // dueño durante este encuadre y no necesita la caché global de Pixi.
  const laminas=new Map();
  function textura(w, h, crear, res = escala) {
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.max(1, Math.ceil(w * res));
    lienzo.height = Math.max(1, Math.ceil(h * res));
    const ctx = lienzo.getContext('2d', { willReadFrequently: true });
    ctx.scale(lienzo.width / w, lienzo.height / h);
    crear(ctx);
    const tex=pixi.Texture.from(lienzo,true);
    laminas.set(tex,lienzo);
    return tex;
  }
  function pieza(w, h, crear, res = escala, capa = sierra) {
    const sprite = new pixi.Sprite(textura(w, h, crear, res));
    sprite.width = w;
    sprite.height = h;
    capa.addChild(sprite);
    return sprite;
  }

  // La lámina del embalse separa las montañas azules del primer pinar.
  const profundidad = orilla / 0.31;
  const ribera = textura(W, alto, (ctx) => {
    for (let j = 0; j < 3; j++) {
      const borde = [];
      for (let x = 0; x <= W + 6; x += 6) {
        const y = profundidad * (0.125 + j * 0.067 + Math.sin(x * 9 / W + j * 2) * 0.045
          + Math.cos(x * 26 / W + j) * 0.021 + rnd() * 0.009);
        borde.push([x, y]);
      }
      curva(ctx, degradado(ctx, profundidad * (0.07 + 0.074 * j), orilla, j === 2 ? p[4] : p[0], p[1]), [...borde, [W, alto], [0, alto]]);
      if (j === 2) for (const [x, y] of borde) {
        for (let i = 0; i < 3; i++) {
          const u = x + 2 * i;
          curva(ctx, p[4], [[u - 2, y + 2], [u, y - rnd() * 6 * k], [u + 2, y + 2]]);
        }
        if (noche && rnd() < 0.1) rect(ctx, '#ffd78d', x, y + 3, k, k);
      }
    }
    rect(ctx, degradado(ctx, orilla, profundidad * 0.56, p[1], p[2]), 0, orilla, W, alto);
    for (let i = 0; i < W / 2; i++) {
      ctx.globalAlpha = rnd() * 0.45;
      rect(ctx, i % 3 ? p[3] : p[0], rnd() * W, orilla + rnd() * profundidad * 0.21, 1 + rnd() * 18 * k, k * 0.8);
    }
  });
  const fondo = sierra.addChild(embalse(pixi, ribera, W, alto, orilla, { sol: geo.sol[0], agua: Math.max(24, alto - orilla), cielo }));
  fondo.y = horizonte;
  const reflejos = pieza(W, profundidad * 0.22, (ctx) => {
    for (let i = 0; i < W / 6; i++) rect(ctx, p[3], rnd() * W, rnd() * profundidad * 0.21, rnd() * 11 * k, k);
  });
  reflejos.y = horizonte + orilla;
  // Los haces van delante del agua y detrás del puente, con la silueta del monte ya calculada (se rellena más abajo).
  const luz = sierra.addChild(new pixi.Container());
  const viaducto = pieza(ancho, k * 84, (ctx) => puente(ctx, ancho, 0, k, p));
  viaducto.y = via;
  const entrada = pieza(112 * k, 156 * k, (ctx) => portal(ctx, p, noche, k));
  entrada.position.set(tunel - 12 * k, via - 64 * k);
  const vagones = textura(160, 26, (ctx) => ferrocarril(ctx, noche, navidad), 2);
  vagones.noFrame = false;
  vagones.dynamic = true;
  const tren = sierra.addChild(new pixi.Sprite(vagones));
  tren.scale.set(k / 2);
  tren.y = via - 25 * k;

  const vapor = textura(20, 20, (ctx) => {
    const g = ctx.createRadialGradient(10, 10, 0, 10, 10, 10);
    g.addColorStop(0, '#fff5dd');
    g.addColorStop(1, '#fff5dd00');
    rect(ctx, g, 0, 0, 20, 20);
  }, 1);
  const humo = Array.from({ length: 7 }, () => sierra.addChild(new pixi.Sprite(vapor)));
  for (const nube of humo) nube.anchor.set(0.5);

  // Dos lomas delante del puente. Las ramas y las flores son deterministas.
  const pinares = [];
  for (let j = 0; j < 2; j++) {
    // Reservar hasta la punta del abeto más alto de cada plano.
    const ancla = via + k * (j ? 77 : 35);
    const y0 = Math.floor(ancla - (20 + (j ? 54 : 29) + 2) * k);
    const loma = pieza(W, H - y0, (ctx) => {
      const bosque = j ? p[6] : p[5];
      const cara = j ? p[4] : p[7];
      const altura = (x) => ancla - y0 + Math.sin(x * 15 / W + j * 3.1) * k * 20;
      const perfil = [];
      for (let x = 0; x < W + 8; x += 8) perfil.push([x, altura(x)]);
      curva(ctx, degradado(ctx, via - y0 + 6 * k, via - y0 + 86 * k, bosque, p[6]), [...perfil, [W, H], [0, H]]);
      for (let x = 0; x < W; x += k * (2 + rnd() * 7)) {
        const y = altura(x) + rnd() * 9 * k;
        const h = k * (8 + rnd() * (j ? 46 : 21));
        // La copa del primer plano no debe entrar por debajo de las ruedas.
        const libre = geo.hayVia && x < ancho + 18*k ? y - (via - y0) - 3*k : h;
        abeto(ctx, x, y, Math.min(h,libre), bosque, cara, rnd);
        if (rnd() < 0.22) {
          const color = flor === 'maquilishuat' ? '#f296bd' : flor === 'fuego' ? '#fa682a' : epoca === 'seca' ? '#d89d3d' : '#88bb54';
          ctx.globalAlpha = noche ? 0.24 : 0.8;
          for (let n = 0; n < 5; n++) circulo(ctx, color, x + rnd() * 11 * k, y - 6 * k - rnd() * 6 * k, (2 + rnd() * 4) * k);
          ctx.globalAlpha = 1;
        }
      }
    });
    loma.pivot.set(0, (ancla - y0) / loma.scale.y);
    loma.y = ancla;
    pinares.push(loma);
  }
  let ramas, monte, haces;
  const altura = H - techo;
  if (ligero) {
    monte = pieza(W, altura, (ctx) => {
      ctx.translate(0, -techo);
      ramas = pintarMacizo(ctx, geo, cielo, epoca, flor);
    }, escala, raiz);
  } else {
    let color;
    const forma = textura(W, altura, (n) => {
      n.translate(0, -techo);
      color = textura(W, altura, (ctx) => {
        ctx.translate(0, -techo);
        ramas = pintarMacizo(ctx, geo, cielo, epoca, flor, n);
      });
    });
    const sol = [geo.sol[0], geo.sol[1] - techo], h = H - geo.sy;
    monte = raiz.addChild(monteConLuz(pixi, { color, forma, ancho: W, alto: altura, sol, banda: [geo.sy - techo + h * 0.3, h * 0.5], cielo }));
    const sombra = textura(W, altura, (ctx) => estirarHaces(ctx, laminas.get(color), W, altura, sol), 0.25);
    haces = luz.addChild(hacesDeLuz(pixi, { sombra, ancho: W, alto: altura, sol, radio: Math.max(W * 0.62, H * 0.7), cielo }));
    haces.y = techo;
  }
  monte.y = techo;
  const fauna = raiz.addChild(new pixi.Container());
  const animarBosque = habitantes({ pixi, ramas, pieza, raiz: fauna, k, noche, flor });

  const viaje = viajeTren(geo.trazado, faseTren);
  let raton = 0, antes;
  function mover(t, deriva, { lluvia, silencio, viento: aire, enPlaza = false }) {
    // Cambiar el turno o la lluvia solo afecta a estas visitas. El fondo,
    // el macizo y su atlas se conservan hasta que cambie la luz o el encuadre.
    fauna.visible = !silencio && (!lluvia || cielo === 'noche');
    if (fauna.visible) animarBosque(t);
    sierra.x = W / 2 + Math.min(1, W / 600) * deriva;
    fondo.shader.resources.valores.uniforms.uTiempo = t;
    if (haces) {
      // La luz sigue al ratón con calma: llega en un tercio de segundo y vuelve sola a su sitio.
      raton += (-deriva / 12 - raton) * (1 - Math.exp(-Math.max(0, t - (antes ?? t)) * 5));
      antes = t;
      haces.x = deriva * 1.5; // con el sol, que se mueve en la capa del cielo (parallax.js)
      const u = monte.shader.resources.valores.uniforms;
      u.uTiempo = haces.shader.resources.valores.uniforms.uTiempo = t;
      u.uRaton[0] = raton + Math.sin(t * 0.21) * 0.12;
      u.uRaton[1] = Math.sin(t * 0.17 + 1) * 0.12;
      u.uViento = aire === 'fuerte' ? 1.7 : aire === 'calma' ? 0.6 : 1;
    }
    const viento = (Math.sin(t * 0.72) * 0.012 + Math.sin(t * 1.57) * 0.006)
      * (aire === 'fuerte' ? 1.75 : aire === 'calma' ? .58 : 1);
    pinares[0].skew.x = viento;
    pinares[1].skew.x = viento * 1.6;
    tren.x = viaje.mover(t, enPlaza, silencio);
    // Recortar en la propia textura. Así el tren no necesita una pared opaca
    // de su longitud que asomaría detrás del macizo en teléfonos pequeños.
    const anchoVisible = Math.min(320, Math.round((tunel + 12 * k - tren.x) * 2 / k));
    tren.visible = geo.hayVia && !silencio && !enPlaza && anchoVisible > 0;
    if (tren.visible && vagones.frame.width !== anchoVisible) {
      vagones.frame.width = anchoVisible;
      vagones.update();
    }
    reflejos.x = Math.sin(t * 0.84) * 7;
    reflejos.alpha = 0.32 + Math.sin(t * 1.5) * 0.25;
    // El último penacho sale antes de entrar. Las nubes emitidas
    // terminan de subir sobre el puente aunque ya no se vea la chimenea.
    if (!tren.visible) {
      for (const nube of humo) nube.visible = false;
      return;
    }
    humo.forEach((nube, i) => {
      const edad = (t * .46 + i / humo.length) % 1;
      const origen = tren.x + (148 - 30 * edad / .46) * k;
      nube.visible = origen < tunel - 3*k;
      if (!nube.visible) return;
      nube.x = origen + (Math.sin(edad * 10) * 2 - 6 * edad) * k;
      nube.y = tren.y - k * (1 + 25 * Math.sqrt(edad));
      nube.scale.set(k * (0.44 + edad * 1.3));
      nube.alpha = (1 - edad) * (noche ? 0.48 : 0.9);
    });
  }
  function destruir() {
    const mallas = haces ? [fondo, monte, haces] : [fondo];
    const geometrias = mallas.map((m) => m.geometry);
    // Soltar los programas antes de liberar las texturas que leen.
    for (const m of mallas) m.shader.destroy();
    raiz.destroy({children:true});
    for (const g of geometrias) g.destroy(true);
    for (const [tex,lienzo] of laminas) {
      tex.destroy(true);
      // Safari puede conservar los búferes de píxeles de un lienzo
      // desconectado hasta el próximo pase del recolector.
      lienzo.width=0;
      lienzo.height=0;
    }
    laminas.clear();
  }
  return { raiz, mover, destruir, hayVia:geo.hayVia, avance:viaje.avance, fase:viaje.fase, salida:viaje.salida };
}

// La misma vía en el respaldo SVG. El recorte se queda en la pared del
// túnel mientras el tren se mueve. Los vagones se agrupan por pigmento.
export function trenDeLaSierra({ tunel, k, via }, alto) {
  const x = Number((tunel/k).toFixed(3));
  const fondo = Math.max(65, Math.ceil((alto - via) / k) + 6);
  let vanos = '', dovelas = '', pilotes = '', ventanillas = '', ruedas = '', pasajeros = '', focos = '';
  const punto = (u, v, r) => `M${u-r} ${v}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 -${2*r} 0Z`;
  for (let u = -18; u < x + 18; u += 36) {
    vanos += `M${u} 5h36v55h-3V24a15 15 0 0 0-30 0v36h-3Z`;
    dovelas += `M${u+2} 24a16 16 0 0 1 32 0`;
    pilotes += `M${u-2} 5h3v55h-3ZM${u-5} 24h10v3h-10Z`;
  }
  for (let u=0; u<x; u+=6) dovelas += `M${u} 1h3`;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 4; j++) {
      const u = i * 39 + j * 8 + 6;
      ventanillas += `M${u-3} -15h6v6h-6Z`;
      if ((i + j) % 3 === 0) pasajeros += punto(u, -11, 2.3) + punto(u-2, -13, 1) + punto(u+2, -13, 1);
      focos += punto(u, -18, 1.25);
    }
    for (const u of [7, 29]) ruedas += punto(i*39+u, -4, 4);
  }
  for (const u of [125, 137, 149]) ruedas += punto(u, -5, 5);
  return `<g class="via-ferrea" transform="translate(0 ${via.toFixed(1)}) scale(${k.toFixed(4)})" aria-hidden="true">
    <clipPath id="m-entrada"><path d="M-80-66H${x-29}L${x-6}-24H${x+12}V1H-80Z"/></clipPath>
    <path class="via-rio" d="M-60 19Q${x/2} 10 ${x+30} 16V90H-60Z"/>
    <path class="via-destello" d="M13 27h26l-15 1ZM31 35h40l-21 1ZM60 21h43l-30 1ZM120 24h62l-23 1Z"/>
    <path class="via-puente" d="M-30 0H${x+20}v6H-30Z${vanos}"/>
    <path class="via-filo" d="M-30 2H${x+21}v2H-30Z${pilotes}"/>
    <path class="via-arco" fill="none" stroke-width="1.7" d="${dovelas}"/>
    <g class="via-portal" transform="translate(${x} 0)">
      <path class="via-puente" d="${boca.roca}"/>
      <path class="via-hierro" d="${boca.hueco}"/>
      <path fill="#081420" d="${boca.fondo}"/>
      <path class="via-filo" d="${boca.cara}${boca.arco}"/>
      <path class="via-llave" d="${boca.luz}"/>
      <path class="via-farol" d="${boca.farol}"/>
    </g>
    <g clip-path="url(#m-entrada)"><g class="via-convoy">
      <path class="via-vapor" d="M145-24Q145-29 140-29C135-27 132-29 132-32C128-31 126-34 128-37C131-41 137-39 138-36C145-38 147-34 146-31L151-24ZM117-34C111-31 106-36 108-40C106-45 114-48 118-44C123-46 127-41 124-38Q124-33 117-34ZM93-42C87-42 87-49 92-49C96-53 103-48 100-45Q99-40 93-42Z"/>
      <path class="via-hierro" d="M0-7H158V-4H0ZM0-19H37V-16H0ZM39-19H76V-16H39ZM78-19H115V-16H78ZM115-22H134V-18H115ZM129-15H155V-6H129ZM146-16V-22H144V-24H154V-22H152V-16Z${ruedas}"/>
      <path class="via-rojo" d="M1-16H36V-6H1ZM79-16H114V-6H79ZM117-19H132V-7H158V-5H117Z${[125,137,149].map(u=>punto(u,-5,3.3)).join('')}"/>
      <path fill="#177e82" d="M40-16H75V-6H40Z"/>
      <path class="via-ventana" d="${ventanillas}M120-16H128V-10H120Z"/>
      <path class="via-pasajeros" d="${pasajeros}"/>
      <path fill="#f9bd54" d="M0-8H155V-7H0ZM135-15H137V-7H135Z${[7,29,46,68,85,107,125,137,149].map((u)=>punto(u,u<115?-4:-5,1.6)).join('')}"/>
      <path fill="#fff6b0" d="${punto(155,-12,2.2)}"/>
      <path class="v-navidad via-adornos" d="${focos}"/>
    </g></g>
    <path class="via-corte" d="M-64-50L-4-21L8-19L17-7L21 22Q${x*.3} 48 ${x*.57} 44T${x+12} 25L${x+54} 2V${fondo}H-64Z"/>
    <path class="via-filo" d="M-36-33L8-19L17-7L-11-14Z"/>
  </g>`;
}
