// Campamentos 74 y 75. Una pintura para cada encuadre, sin muestrear el saldo.
// Las coordenadas de la roca, el filo y el arroyo proceden de montana.js.
// Las mismas semillas conservan el paisaje al cambiar de estación o de luz.
const paletas = {
  // nieve, hielo, roca al sol, roca en sombra, grieta, prado, monte, hoja, tronco
  dia:       ['#fff6e4', '#a6ccdc', '#77a8ad', '#375975', '#1a3853', '#93bd69', '#347b65', '#226250', '#0c3b40'],
  amanecer:  ['#ffe5ae', '#d7bdd5', '#c68578', '#604e70', '#362e52', '#c58f5e', '#63566d', '#4c485e', '#272b44'],
  atardecer: ['#ffe4b6', '#ce92af', '#be6578', '#54365c', '#2d244c', '#be7957', '#564467', '#323653', '#171e37'],
  noche:     ['#d8eaff', '#92a8d3', '#34517b', '#1a2c4d', '#0c162e', '#315777', '#1d3f58', '#16334e', '#08162e'],
};

function semilla(n) {
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
const mezclar = (a, b, t) => a + (b - a) * t;
// 437 · La lámina de la forma. Rojo y verde dicen hacia dónde mira la cara (derecha y arriba, de −1 a 1); el azul, cuánto se mece.
const mira = (x, y, copa = 0) => `rgb(${Math.round(x * 127.5 + 127.5)},${Math.round(y * 127.5 + 127.5)},${Math.round(copa * 255)})`;
function cara(n, puntos, x, y, fuerza = 1) {
  if (!n) return;
  n.globalAlpha = fuerza;
  plano(n, mira(x, y), puntos);
}
function plano(c, color, puntos) {
  c.beginPath();
  for (const [x, y] of puntos) c.lineTo(x, y);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function fondo(c, y, alto, paradas) {
  const g = c.createLinearGradient(0, y, 0, y + alto);
  for (const [t, color] of paradas) g.addColorStop(t, color);
  return g;
}
function perfil(puntos, y) {
  for (let i = 1; i < puntos.length; i++) {
    const [x0, y0] = puntos[i - 1], [x1, y1] = puntos[i];
    if (y <= y1) return mezclar(x0, x1, Math.max(0, (y - y0) / Math.max(1, y1 - y0)));
  }
  return puntos.at(-1)[0];
}

// Aristas quebradas por erosión. Subdividir solo a lo largo de la cresta
// mantiene juntos la sombra, la nieve atrapada y el lado que mira al sol.
function erosion(pts, rnd, amplitud, pasos = 3) {
  let resultado = pts;
  for (let i = 0; i < pasos; i++) {
    const lista = [resultado[0]];
    for (let j = 1; j < resultado.length; j++) {
      const [x, y] = resultado[j - 1], [u, v] = resultado[j];
      const t = 0.36 + rnd() * 0.28;
      const d = Math.hypot(x - u, y - v) * amplitud;
      lista.push([mezclar(x, u, t) + (rnd() - 0.5) * d, mezclar(y, v, t) + (rnd() - 0.5) * d], resultado[j]);
    }
    resultado = lista;
  }
  return resultado;
}

// Dos estribaciones más allá del sendero. Los neveros nacen de su cresta.
function estribacion(c, x, y, w, h, lado, p, rnd, n) {
  const punto = (u, v) => [x + u * w * lado, y + v * h];
  const cima = erosion([[0, 0], [0.09, 0.14], [0.18, 0.17], [0.31, 0.32], [0.46, 0.36], [0.51, 0.34], [0.7, 0.55], [1, 0.76], [1.29, 1]].map(([u, v]) => punto(u, v)), rnd, 0.14);
  const ladera = erosion([punto(0, 0), punto(-0.25, 0.32), punto(-0.53, 0.44), punto(-0.87, 0.83), punto(-1.16, 1)], rnd, 0.12);
  c.save();
  c.globalAlpha = 0.85;
  const cuerpo = [...ladera.reverse(), ...cima];
  plano(c, fondo(c, y, h, [[0, p[3]], [0.55, p[2]], [1, p[2] + '00']]), cuerpo);
  c.clip();
  cara(n, cuerpo, 0.3, 0.3);
  const glacial = fondo(c, y, h, [[0, p[0]], [0.35, p[1]], [0.52, p[1] + '00']]);
  const grieta = fondo(c, y, h, [[0, p[4]], [0.75, p[4] + '00']]);
  for (let j = 0; j < cima.length - 5; j += 4) {
    const a = cima[j], b = cima[j + 4], q = -w * lado * (0.12 + rnd() * 0.29);
    c.globalAlpha = 0.52;
    const hueco = [a, [a[0] + q * 0.22, a[1] + h * 0.21], [a[0] + q, a[1] + h * 0.58], b];
    plano(c, grieta, hueco);
    cara(n, hueco, -0.62, -0.05, 0.9);
    c.globalAlpha = 0.84;
    plano(c, glacial, [...cima.slice(j, j + 5), [a[0] + q * 0.32, a[1] + h * (0.12 + 0.23 * rnd())], [a[0], a[1] + h * 0.05], [a[0] + q * 0.5, a[1] + h * 0.19]]);
  }
  c.restore();
}

// Atlas dibujado localmente. Dos abetos, un ciprés, un latifoliado y tres
// matas. La silueta se mantiene de noche y al cambiar el color de las hojas.
function vivero(p, flor, seco, noche) {
  const rnd = semilla(752);
  const atlas = document.createElement('canvas');
  const w = 80, h = 120;
  atlas.width = w * 7; atlas.height = h;
  const c = atlas.getContext('2d');
  for (let tipo = 0; tipo < 7; tipo++) {
    c.save();
    c.translate(w * tipo + w / 2, h);
    c.fillStyle = p[8];
    c.fillRect(-2, -90, 4, 90);
    if (tipo < 3) {
      const pisos = tipo === 2 ? 11 : 7;
      for (let j = 0; j < pisos; j++) {
        const t = j / (pisos - 1), y = -h + t * 78;
        const a = tipo === 2 ? 5 + 9 * Math.sin(t * 2.5) : 10 + t * (tipo ? 27 : 20);
        for (const lado of [-1, 1]) {
          const b = a * lado * (0.78 + rnd() * 0.22), v = 22 + rnd() * 12;
          plano(c, lado < 0 ? p[8] : p[7], [[0, y], [b * 0.52, y + v * 0.5], [b * 0.42, y + v * 0.51], [b, y + v], [b * 0.48, y + v * 0.85], [b * 0.55, y + v * 0.97], [0, y + v * 0.86]]);
          if (lado > 0) plano(c, p[6], [[0, y], [b, y + v], [b * 0.51, y + v * 0.7]]);
        }
      }
    } else {
      const tinta = noche ? p[6] : flor === 'maquilishuat' ? '#f3adc6' : flor === 'fuego' ? '#ef704a' : seco ? '#edb654' : p[5];
      for (let i = 0; i < 20; i++) {
        const x = (rnd() - 0.5) * 46, y = -45 - i * 2.7 + Math.abs(x) * 0.7;
        const r = 10 + rnd() * 7;
        c.fillStyle = i < 5 ? p[8] : p[7];
        c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
        c.fillStyle = tipo > 4 ? tinta : p[6];
        c.beginPath(); c.arc(x + r * 0.27, y - r * 0.3, r * 0.72, 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  }
  // La misma silueta con la forma de una copa redonda: la izquierda mira a la izquierda, la punta mira arriba y se mece más que el tronco.
  const copas = document.createElement('canvas');
  copas.width = atlas.width; copas.height = h;
  const f = copas.getContext('2d');
  for (let tipo = 0; tipo < 7; tipo++) {
    const g = f.createLinearGradient(w * tipo + 6, 0, w * tipo + w - 6, 0);
    g.addColorStop(0, 'rgb(20,0,0)'); g.addColorStop(1, 'rgb(236,0,0)');
    f.fillStyle = g;
    f.fillRect(w * tipo, 0, w, h);
  }
  f.globalCompositeOperation = 'lighter';
  f.fillStyle = fondo(f, 0, h, [[0, 'rgb(0,226,255)'], [0.62, 'rgb(0,150,92)'], [1, 'rgb(0,96,0)']]);
  f.fillRect(0, 0, copas.width, h);
  f.globalCompositeOperation = 'destination-in';
  f.drawImage(atlas, 0, 0);
  return (ctx, tipo, x, y, tam, forma) => {
    const ancho = tam * (tipo > 3 ? 1.2 : 0.66);
    ctx.drawImage(atlas, w * tipo, 0, w, h, x - ancho * 0.5, y - tam, ancho, tam);
    if (!forma) return;
    forma.globalAlpha = 1;
    forma.drawImage(copas, w * tipo, 0, w, h, x - ancho * 0.5, y - tam, ancho, tam);
  };
}

// La quebrada se hunde en la ladera. Rocas y vegetación junto al agua
// comparten su trazado con el SVG que dibuja el caudal de cada época.
function barranco(c, { pts, k, saltos }, p, seco, foresta, n) {
  const rnd = semilla(761);
  for (let j = 1; j < pts.length; j++) {
    const [x, y] = pts[j - 1], [u, v] = pts[j];
    const t = j / pts.length;
    const r = (4 + 8 * t) * k;
    for (const lado of [-1, 1]) {
      const a = lado * r * (1.2 + rnd());
      c.globalAlpha = 0.56;
      const orilla = [[x, y], [x + a, y - r * 0.6], [u + a * 0.5, v], [u, v]];
      plano(c, lado === 1 ? p[4] : p[2], orilla);
      cara(n, orilla, lado * -0.6, 0.1, 0.7);
      c.globalAlpha = 0.48;
      plano(c, p[8], [[x, y], [x + a * 0.53, y + r * 0.5], [u + a * 0.5, v], [u, v]]);
      if (t > .43) {
        const x0 = x + lado*r*.48;
        c.globalAlpha = .76;
        for (let brote=0; brote<5; brote++) {
          const dx = (brote-2)*r*.23, alto = r*(.25+.13*((brote+j)%4));
          plano(c, brote%2 ? p[6] : p[7], [[x0,y],[x0+dx,y-alto],[x0+dx*.36+r*.13,y-alto*.44],[x0+r*.12,y]]);
        }
      }
      if (t > 0.51 && rnd() > 0.54) {
        c.globalAlpha = 0.92;
        foresta(c, rnd() > 0.42 ? 0 : 3, x + a, y, r * (0.63 + rnd()), n);
      }
    }
  }
  for (const { x, y, h, r } of saltos) {
    c.save();
    c.translate(x, y);
    c.scale(r, h);
    c.globalAlpha = 0.9;
    plano(c, p[4], [[-6, 0.8], [-5, 0.34], [-3, 0.21], [-2.7, -0.02], [2.6, 0], [4.8, 0.26], [6, 0.86], [3.7, 1.04], [-4.8, 1]]);
    plano(c, p[3], [[-5, 0.34], [-3, 0.21], [-2.7, -0.02], [-1.5, 0.05], [-2.6, 0.67], [-5, 0.94]]);
    plano(c, p[2], [[-4.9, 0.33], [-3.5, 0.28], [-2.7, -0.02], [-2.2, 0.03], [-3.1, 0.49], [-4.3, 0.45]]);
    plano(c, p[3], [[1.6, 0.05], [2.6, 0], [4.8, 0.26], [3.3, 0.62], [3.6, 0.42], [2.7, 0.65]]);
    plano(c, p[7], [[1, 0], [2.7, -0.12], [5, 0.1], [4.7, 0.27], [3.2, 0.12]]);
    c.fillStyle = p[8];
    c.beginPath(); c.ellipse(0, 1, 5.9, 0.13, 0, 0, 2 * Math.PI); c.fill();
    c.fillStyle = p[2];
    c.beginPath(); c.ellipse(0, 1, seco ? 3.4 : 5, 0.09, 0, 0, 2 * Math.PI); c.fill();
    c.restore();
  }
}

function laderas(c, geo, p, seco, flor, noche, n) {
  const { sx, sy, izq, der, H, quiebre, silueta } = geo;
  const h = H - sy, k = Math.max(0.6, Math.min(1.8, h / 570));
  const rnd = semilla(742);
  const izquierda = [...izq].reverse(), derecha = [[sx, sy], ...der], eje = [[sx, sy], ...quiebre];
  const en = (u, v) => {
    const y = sy + v * h;
    return [mezclar(perfil(eje, y), perfil(u < 0 ? izquierda : derecha, y), Math.abs(u)), y];
  };
  const luz = fondo(c, sy, h, [[0, p[1]], [0.35, p[2]], [0.75, p[6]]]);
  const sombra = fondo(c, sy, h, [[0, p[3]], [0.45, p[4]], [1, p[8]]]);
  const nieve = fondo(c, sy, h, [[0, p[0]], [0.25, p[1]], [0.43, p[1] + '00']]);
  c.save();
  c.clip(new Path2D(silueta));
  c.fillStyle = fondo(c, sy, h, [[0, p[2]], [0.28, p[3]], [0.6, p[4]], [1, p[6]]]);
  c.fillRect(0, 0, geo.W, H);
  plano(c, luz, [[sx, 0], ...eje, [geo.W, H], [geo.W, 0]]);
  // El bulto entero: un abanico de franjas, de la que mira a la izquierda a la que mira a la derecha. Su azar es aparte.
  const quiebro = semilla(771);
  if (n) {
    n.save();
    n.clip(new Path2D(silueta));
    const caida = Array.from({ length: 13 }, (_, i) => i / 11);
    for (let u = -1.04; u < 1.04; u += 0.08) cara(n, [...caida.map((v) => en(u, v)), ...caida.map((v) => en(u + 0.09, v)).reverse()], (u + 0.04) * 0.5 + (u < 0 ? -0.22 : 0.22), 0.16);
  }

  // Los planos de cada costilla comparten su filo. Las grietas secundarias
  // se abren en abanico, en lugar de cruzarse como triángulos sueltos.
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const u = (1 - i * 0.16) * lado;
      const inicio = 0.03 + rnd() * 0.1;
      const base = 0.55 + rnd() * 0.27;
      const serie = [];
      for (let j = 0; j <= 7; j++) {
        const f = j / 7;
        serie.push(en(u + lado * ((rnd() - 0.55) * 0.15 + f * 0.15), mezclar(inicio, base, f)));
      }
      const filo = erosion(serie, rnd, 0.19);
      const falda = filo.map(([x, y], j) => [x - (0.02 + j * 0.0009) * h * (1.2 + rnd() * 0.45), y + h * 0.052]);
      c.globalAlpha = lado < 0 ? 0.82 : 0.48;
      const umbria = [...filo, ...falda.reverse()];
      plano(c, sombra, umbria);
      cara(n, umbria, (lado < 0 ? -0.6 : -0.42) - quiebro() * 0.22, -0.12, 0.9);
      for (let j = 0; j < filo.length - 5; j += 4) {
        const [x, y] = filo[j], f = j / filo.length;
        const a = h * (0.012 + f * 0.056) * (0.45 + rnd());
        const b = h * (0.03 + rnd() * 0.1);
        c.globalAlpha = 0.16 + rnd() * (lado > 0 ? 0.48 : 0.29);
        const solana = [...filo.slice(j, j + 6), [x + a * 0.7, y + b], [x + a * 0.46, y + b * 0.58], [x + a, y + b * 0.78]];
        plano(c, luz, solana);
        cara(n, solana, (lado < 0 ? -0.08 : 0.3) + quiebro() * 0.44, 0.06 + quiebro() * 0.42, 0.85);
        // Un filo roto separa luz rasante, hielo y la cara opuesta.
        if (f < .59 && j%8 === 0) {
          const [u,v] = filo[j+3];
          c.globalAlpha = lado>0 ? .68 : .36;
          plano(c,p[f<.28?0:1],[[x,y],[u,v],[u+a*.21,v+b*.23],[u+a*.08,v]]);
          c.globalAlpha = .5;
          plano(c,p[4],[[x,y],[u,v],[u-a*.27,v+b*.17],[u-a*.14,v]]);
          cara(n,[[x,y],[u,v],[u-a*.27,v+b*.17],[u-a*.14,v]],-.74,-.2);
        }
        if (f < 0.4 && rnd() < 0.68) {
          c.globalAlpha = 0.52 + rnd() * 0.46;
          plano(c, nieve, [...filo.slice(j, j + 4), [x + a * 0.6, y + b * 1.6], [x + a * 0.23, y + b * 0.35], [x + a, y + b]]);
        }
      }
    }
  }
  c.globalAlpha = noche ? .15 : .18;
  c.fillStyle = p[0];
  if (geo.vetas) c.fill(new Path2D(geo.vetas));
  c.globalAlpha = 1;
  const hierba = seco && !noche ? '#d7ae62' : p[5];
  const foresta = vivero(p, flor, seco, noche);
  const arboles = [];
  // Bancales que recogen el sol. La cota de los pinos desciende en los barrancos.
  for (let j = 0; j < 6; j++) {
    const cima = (u) => 0.44 + 0.09 * j + Math.sin(u * 4.8 + j * 2.1) * 0.069 + Math.sin(u * 11 + j) * 0.026 + (u < 0 ? 0.05 : 0);
    const borde = Array.from({ length: 81 }, (_, i) => {
      const u = (i / 40 - 1) * 1.1;
      return en(u, cima(u) + (rnd() - 0.5) * 0.013);
    });
    const dominante = j % 2 ? p[7] : p[6];
    c.globalAlpha = 0.76;
    plano(c, fondo(c, sy + h * (0.37 + j * 0.09), h * 0.2, [[0, j % 2 ? p[2] : hierba], [0.43, dominante], [1, p[8]]]), [...borde, [geo.W, H], [0, H]]);
    if (n) {
      n.globalAlpha = 0.6;
      plano(n, fondo(n, sy + h * (0.37 + j * 0.09), h * 0.22, [[0, mira(0.12, 0.72)], [0.5, mira(0, 0.24)], [1, mira(-0.12, -0.06)]]), [...borde, [geo.W, H], [0, H]]);
    }
    c.globalAlpha = 0.36;
    for (let i = 0; i < borde.length - 6; i += 4) {
      const [x, y] = borde[i];
      const bancal = [...borde.slice(i, i + 5), [x - 0.05 * h, y + h * 0.058]];
      plano(c, i % 12 === 0 ? hierba : p[8], bancal);
      cara(n, bancal, i % 12 === 0 ? 0.5 : -0.5, i % 12 === 0 ? 0.4 : 0.05, 0.5);
    }
    for (let i = 0; i < 125; i++) {
      const u = rnd() * 2 - 1;
      const densidad = 0.52 + Math.sin(u * 16 + j) * 0.3 + Math.cos(u * 23 - j) * 0.22;
      if (rnd() > densidad) continue;
      const v = cima(u) + rnd() * 0.095;
      const [x, y] = en(u, v);
      const tam = (8 + j * 4.1) * k * (0.6 + rnd());
      const tipo = j > 1 && rnd() < 0.23 ? 3 + Math.floor(rnd() * 4) : Math.floor(rnd() * 3);
      arboles.push({ x, y, tam, tipo });
    }
  }
  // Velo de distancia entre las lomas y pequeñas sombras proyectadas.
  c.globalAlpha = 0.53;
  c.fillStyle = fondo(c, sy, h, [[0.38, p[1] + '00'], [0.51, p[2]], [0.81, p[2] + '00']]);
  c.fillRect(0, 0, geo.W, H);
  arboles.sort((a, b) => a.y - b.y);
  for (const { x, y, tam, tipo } of arboles) {
    c.globalAlpha = 0.3;
    plano(c, p[4], [[x, y], [x - tam * 0.73, y + tam * 0.08], [x - tam * 0.32, y - tam * 0.05]]);
    c.globalAlpha = Math.min(1, (y - sy) / h + 0.23);
    foresta(c, tipo, x, y, tam, n);
  }
  if (geo.quebrada) barranco(c, geo.quebrada, p, seco, foresta, n);
  c.restore();
  n?.restore();
  // Solo las copas anchas del centro del bosque sirven de posadero.
  // La fauna reutiliza estas coordenadas en lugar de volver a medir el SVG.
  return arboles.filter(({ tipo, x, y, tam }) => tipo >= 5 && tam > k * 19
    && x > 0.08 * geo.W && x < 0.92 * geo.W && y > sy + 0.56 * h && y < sy + 0.84 * h)
    .map(({ x, y, tam }) => ({ x, y: y - 0.8 * tam }));
}

// La textura usa el mismo sistema de coordenadas que el SVG. La nieve que
// depende de la altura, el sendero y las terrazas originales quedan por encima.
// Con `n` (437) deja también la lámina de la forma, para la luz de `relieve.js`.
export function pintarMacizo(c, geo, cielo, epoca, flor, n) {
  const { sx, sy, W, H } = geo;
  const p = paletas[cielo] || paletas.dia;
  const rnd = semilla(741);
  const h = H - sy, w = Math.min(h, W * 0.46);
  estribacion(c, sx - w * 0.34, sy + h * 0.25, w * 0.28, h * 0.29, -1, p, rnd, n);
  estribacion(c, sx + w * 0.35, sy + h * 0.23, w * 0.32, h * 0.35, 1, p, rnd, n);
  return laderas(c, geo, p, epoca === 'seca', flor, cielo === 'noche' || cielo === 'atardecer', n);
}
