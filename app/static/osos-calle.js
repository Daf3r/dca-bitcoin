// Los osos de la calle, con el dibujo nuevo (campamento 435). Recibe a los mismos vecinos que `calle-viva.js` ya colocaba y les pone
// cuerpo: elige al oso de cada papel, lo arma una vez (`muneco.js`) y le da la postura del momento. Hay dos maneras de pintarlos:
// `pintar`, en el lienzo 2D de siempre (los juegos, el taller, el cuento), y `escenario`, con Pixi, para la calle.
import { armar, enlazar, gesto, manoDeMuneco, pintarMuneco } from './muneco.js';
import { conoce as deLaCalle, figura, repartir } from './vestuario-oso.js';
import { deLaFamilia, enLaPlaza } from './arte-cumbre.js';
import { accionDe, postura, vista } from './postura-oso.js';
import { apagar, encender, hayMotor } from './motor.js';
import { COSAS, E, SIN_PIE, cajaVecino } from './arte-vecinos.js';
import { elenco, PASO } from './vestuario-vecinos.js';
import { saludaSolo, turnoDeCharla, turnoDeSaludo, vidaQuieta } from './vida-quieta.js';
import { atender, escuchar } from './puntero-osos.js';

/** Unidades de calle por unidad del dibujo: un oso adulto mide 9.4, como los de antes. */
const ALTO = 0.094;
/** (436) También la familia de la montaña cuando baja a jugar, con la talla que le toca a cada uno. */
const conoce = (tipo) => deLaCalle(tipo) || deLaFamilia(tipo);
const FAMILIA = { guia: 0.98, grande: 0.98, mameluco: 0.93, chico: 0.9 };
/** Uno de la familia: la mano derecha va delante, quieta, porque el juego dibuja ahí lo que lleva. */
function familiar(tipo, v, { luz, navidad, mojado }) {
  const { traje = '' } = document.querySelector('#m-yo .oso-tu')?.dataset ?? {};
  return { svg: enLaPlaza(tipo, { v, luz, frio: navidad, traje, capote: mojado && tipo === 'guia' }), talla: FAMILIA[tipo], carga: false };
}
const luzDe = (p) => (p.noche ? 'noche' : p.mojado ? 'lluvia' : p.claro ? 'dia' : 'tarde');
/** Los papeles menores iban encogidos para parecer niños; ahora los niños son otros osos y a los demás se les devuelve talla. */
const talla = (k) => k * 0.35 + 0.6;

/** `densidad`: píxeles por píxel CSS de la pantalla. */
export function vestuario(obra, densidad) {
  const { u } = obra.calle, { programa } = obra, luz = luzDe(programa), quien = repartir(), armados = new Map();
  for (const a of [...obra.actores].sort((a, b) => a.rol - b.rol)) quien(a);
  let buffer;
  function muneco(actor) {
    const accion = accionDe(actor), v = actor.tipo === 'gato' ? 'perfil' : vista(accion), sentado = accion === 'descanso';
    const clave = [actor.tipo, actor.rol, v, sentado ? 'sentado' : '', actor.sinGorra ? 'sin' : ''].join('/');
    let m = armados.get(clave);
    if (!m) {
      const f = deLaFamilia(actor.tipo) ? familiar(actor.tipo, v, { luz, navidad: programa.navidad, mojado: programa.mojado }) : figura(actor, quien(actor), v, { luz, navidad: programa.navidad, mojado: programa.mojado, sentado, sinGorra: actor.sinGorra });
      // Media vez más de detalle: así las piezas no pierden nitidez al girar.
      m = enlazar(armar(f.svg, Math.min(3, Math.max(0.5, u * ALTO * f.talla * densidad * 1.5))));
      Object.assign(m, { talla: f.talla, carga: f.carga, clave });
      if (deLaFamilia(actor.tipo)) m.manos.d = true;
      armados.set(clave, m);
    }
    return m;
  }
  const escalaDe = (actor, m) => u * talla(actor.k) * ALTO * m.talla;
  /** Uno solo, en el lienzo 2D. Devuelve `false` si ese papel no es de los nuevos (la familia de la cumbre). */
  function pintar(ctx, actor) {
    if (!conoce(actor.tipo)) return false;
    const m = muneco(actor), k = escalaDe(actor, m), q = postura(actor, performance.now() / 1000, m);
    ctx.save();
    ctx.translate(actor.x, actor.y);
    ctx.globalAlpha *= actor.luz;
    ctx.fillStyle = '#18203255';
    ctx.beginPath(); ctx.ellipse(0, 0, 28 * k, 5 * k, 0, 0, Math.PI * 2); ctx.fill();
    let destino = ctx;
    if (actor.luz < 1) { // se funde entero, no pieza a pieza
      buffer ??= document.createElement('canvas');
      const lado = Math.ceil(300 * k * densidad);
      if (buffer.width !== lado) buffer.width = buffer.height = lado;
      destino = buffer.getContext('2d');
      destino.setTransform(1, 0, 0, 1, 0, 0);
      destino.clearRect(0, 0, lado, lado);
      destino.setTransform(densidad, 0, 0, densidad, lado / 2, lado * 0.8);
    } else destino.save();
    colocar(destino, actor, q, k, u);
    pintarMuneco(destino, m, q);
    if (destino === ctx) ctx.restore();
    else ctx.drawImage(buffer, -150 * k, -240 * k, 300 * k, 300 * k);
    ctx.restore();
    return true;
  }
  /** Dónde tiene en la calle lo que lleva en la mano: [x, y, tamaño de una unidad del dibujo]. */
  function mano(actor) {
    if (!conoce(actor.tipo)) return null;
    const m = muneco(actor), q = postura(actor, performance.now() / 1000, m), p = manoDeMuneco(m, q), k = escalaDe(actor, m);
    return p && [actor.x + p[0] * k * actor.lado, actor.y + (p[1] + q.y) * k, k];
  }
  const ambiente = { luz, navidad: Boolean(programa.navidad), fiesta: document.documentElement.dataset.fiesta ?? '' };
  return { muneco, pintar, mano, escalaDe, obra, ambiente, liberar() { for (const m of armados.values()) m.lamina.width = m.lamina.height = 1; armados.clear(); if (buffer) buffer.width = buffer.height = 1; } };
}
function colocar(ctx, actor, q, k, u) {
  ctx.scale(actor.lado * k, k);
  ctx.translate(0, q.y - (actor.salto ?? 0) * u * actor.k / k);
  if (actor.inclina || actor.abrazo || q.lean) ctx.rotate((actor.inclina ?? 0) + 0.06 * (actor.abrazo ?? 0) + (q.lean ?? 0) * Math.PI / 180);
  ctx.scale(q.sx, q.sy);
}

// ------------------------------------------------------------------------------------------------ con el motor
const RAD = Math.PI / 180, GIRO = 0.2, CUADRO = 1000 / 60;
/**
 * El escenario de Pixi de la calle: un lienzo que va justo encima del de siempre. `null` si aquí no hay aceleración.
 * `ajenos()`: true si la calle ya no lo quiere (se cambió de preferencia mientras se cargaba).
 */
let unico = null, adios = 0;
/** El escenario que quedó de la calle anterior (al girar o al cambiar el saldo se vuelve a montar), si sigue vivo. */
export function escenarioListo() {
  if (!unico?.vivo || !hayMotor()) return null;
  clearTimeout(adios);
  return unico;
}
export async function escenario(ajenos) {
  if (!hayMotor()) return null;
  if (escenarioListo()) return unico;
  const lienzo = await encender('v-osos', () => hayMotor() && !ajenos());
  if (!lienzo) return null;
  const { canvas, renderer, pixi: P } = lienzo;
  const raiz = new P.Container(), cuerpos = new Map(), texturas = [];
  let ropero = null, marco = null, plaza = null, hoyo = null, pila = 0, borrador = null, cuadro = 0, previo = 0, perdido = false, escala = 1;
  canvas.addEventListener('webglcontextlost', () => { perdido = true; parar(); canvas.remove(); }, { once: true });

  const textura = (hoja, lista = texturas) => { const t = P.Texture.from(hoja); lista.push(t); return t; };
  function dibujo(w, h, pinta, lista) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    pinta(c.getContext('2d'));
    return textura(c, lista);
  }
  const sombra = dibujo(64, 16, (g) => { g.fillStyle = '#182032'; g.beginPath(); g.ellipse(32, 8, 30, 7, 0, 0, Math.PI * 2); g.fill(); }, []);
  /** Los contenedores de un muñeco: una capa con la línea y otra con el color. */
  function cuerpo(m, lista = texturas) {
    const hoja = textura(m.lamina, lista), mueve = [], todo = new P.Container();
    for (const capa of ['linea', 'color']) {
      todo.addChild((function ir(n) {
        const fuera = new P.Container(), [a, b, c, d, e, f] = n.m;
        fuera.position.set(e, f);
        fuera.rotation = Math.atan2(b, a);
        fuera.scale.set(Math.hypot(a, b), (a * d - b * c) / Math.hypot(a, b));
        let dentro = fuera;
        if (n.art && n.art !== 'hueco') {
          dentro = new P.Container();
          dentro.pivot.set(n.px, n.py);
          dentro.position.set(n.px, n.py);
          fuera.addChild(dentro);
          mueve.push([dentro, n]);
        }
        for (const h of n.hijos) {
          if (!h.pieza) { dentro.addChild(ir(h)); continue; }
          const p = h.pieza, z = p[capa];
          if (!z) continue;
          const t = new P.Texture({ source: hoja.source, frame: { x: z.sx, y: z.sy, width: p.ancho, height: p.alto } });
          const s = new P.Sprite(t);
          s.position.set(p.x, p.y);
          s.scale.set(1 / m.escala);
          dentro.addChild(s);
        }
        return fuera;
      })(m.raiz));
    }
    const pie = new P.Sprite(sombra);
    pie.anchor.set(0.5);
    return { todo, pie, mueve };
  }
  function vestir(nuevo, m, fuente) {
    parar();
    for (const q of puestos.values()) q.caja.removeFromParent(); // los quietos siguen: se cambian cuando estén los nuevos
    for (const c of raiz.removeChildren()) c.destroy({ children: true });
    for (const t of texturas.splice(0)) t.destroy(true);
    cuerpos.clear();
    ropero = nuevo; plaza = m;
    borrador = dibujo(4, 4, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 4, 4); });
    hoyo = null;
    if (fuente) { // los osos pasan por detrás de la pila: se borra su silueta
      const [cx, cy, k] = fuente, e = 4;
      pila = cy;
      hoyo = new P.Sprite(dibujo(Math.ceil(18 * k * e), Math.ceil(5.2 * k * e), (g) => {
        g.scale(e, e); g.translate(9 * k, 3.5 * k); g.fillStyle = '#fff';
        g.beginPath(); g.moveTo(-8.92 * k, -k); g.ellipse(0, -k, 8.92 * k, 2.4 * k, 0, Math.PI, Math.PI * 2);
        g.lineTo(8.92 * k, 1.6 * k); g.lineTo(-8.92 * k, 1.6 * k); g.fill();
      }));
      hoyo.scale.set(1 / e);
      hoyo.position.set(cx - 9 * k, cy - 3.5 * k);
      hoyo.blendMode = 'erase';
    }
    encuadrar();
  }
  /** El lienzo abarca la plaza y a todos los que están quietos. */
  function encuadrar() {
    let [x0, y0, x1, y1] = [plaza.x, plaza.y, plaza.x + plaza.w, plaza.y + plaza.h];
    for (const { v } of [...puestos.values(), ...(pedido?.nuevos.values() ?? [])]) {
      const c = cajaVecino(v), m = 2.5 * v.k;
      x0 = Math.min(x0, c.x0 - m); x1 = Math.max(x1, c.x1 + m); y0 = Math.min(y0, c.y0 - m); y1 = Math.max(y1, c.y1 + m);
    }
    const { W, H } = ropero.obra.calle, x = Math.max(0, Math.floor(x0)), y = Math.max(0, Math.floor(y0));
    const w = Math.min(W, Math.ceil(x1)) - x, h = Math.min(H, Math.ceil(y1)) - y;
    if (marco && marco.x === x && marco.y === y && marco.w === w && marco.h === h && marco.d === devicePixelRatio) return;
    marco = { x, y, w, h, d: devicePixelRatio };
    escala = Math.min(devicePixelRatio || 1, 3, Math.sqrt(1.6e6 / (w * h)));
    renderer.resize(w, h, escala);
    Object.assign(canvas.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
    raiz.position.set(-x, -y);
  }

  // ---------------------------------------------------------------------------------------------- los que están quietos
  // Se preparan de uno en uno (unos milisegundos cada uno, uno por fotograma) y entran todos a la vez, fundiéndose.
  const puestos = new Map();
  let pedido = null, vista = null, ambienteVisto = null, avisar = null, alterno = false;
  const FUNDE = 0.35;
  /** `lista`: los del turno (`arte-vecinos.js: reparto`). `alEntrar`: se llama una vez, cuando ya se ven aquí. */
  function quietos(lista, alEntrar) {
    if (lista === vista && ropero.ambiente === ambienteVisto) return;
    vista = lista; ambienteVisto = ropero.ambiente;
    if (alEntrar) avisar = alEntrar;
    const nuevos = new Map();
    for (const v of lista) if (!v.animal) nuevos.set(JSON.stringify([v.t, v.x, v.y, v.k, v.r, v.f, v.s, v.disfraz, v.actor, v.ronda, v.quien, ambienteVisto, escala]), { v });
    soltar(pedido?.nuevos);
    pedido = { nuevos, faltan: [...nuevos.keys()].filter((c) => !puestos.has(c)) };
  }
  function soltar(grupo) {
    for (const q of grupo?.values() ?? []) { q.caja?.destroy({ children: true }); for (const t of q.texturas ?? []) t.destroy(true); }
  }
  function montar(q, n) {
    const { v } = q, kk = v.k * (v.s ?? 1) * E * PASO;
    q.caja = new P.Container(); q.texturas = []; q.partes = [];
    q.caja.position.set(v.x, v.y);
    for (const parte of elenco(v, ambienteVisto)) {
      const s = parte.s ?? 1, m = enlazar(armar(parte.svg, Math.min(3, Math.max(0.4, kk * s * escala * 1.35)), { mas: Math.max(0, 1.15 / (kk * s) - 3.2), linea: parte.linea ?? true }));
      const oso = cuerpo(m, q.texturas);
      m.lleno = parte.lleno;
      if (!parte.quieta && !parte.rueda && !parte.dy && !SIN_PIE.has(v.t) && !COSAS.has(v.t)) {
        oso.pie.position.set((parte.dx ?? 0) / PASO, 0); oso.pie.width = 58 * s; oso.pie.height = 11 * s; oso.pie.alpha = 0.34;
        q.caja.addChild(oso.pie);
      } else oso.pie.destroy();
      q.caja.addChild(oso.todo);
      q.partes.push({ ...parte, svg: '', m, oso, n: n * 3 + q.partes.length });
    }
    q.listo = true;
  }
  function prepararQuietos(t) {
    if (!pedido) return;
    const clave = pedido.faltan.shift();
    if (clave) { montar(pedido.nuevos.get(clave), pedido.faltan.length); return; }
    for (const [c, q] of puestos) if (!pedido.nuevos.has(c)) q.sale ??= t;
    for (const [c, q] of pedido.nuevos) if (q.listo) { q.entra = t; puestos.set(c, q); }
    canvas.dataset.quietos = String(pedido.nuevos.size);
    canvas.dataset.relevo = String(Number(canvas.dataset.relevo ?? 0) + 1);
    pedido = null;
    emparejar();
    if (canvas.parentElement) escuchar(canvas.parentElement);
    encuadrar();
  }
  /** (437) Quién tiene a alguien al lado para platicar. */
  let parejas = [];
  function emparejar() {
    const libres = [];
    for (const q of puestos.values()) if (q.sale === undefined && !q.v.actor && !q.v.ronda) for (const p of q.partes) {
      if (!p.quieta && !p.rueda && !p.gesto && p.vista === 'tres' && !p.dy) libres.push({ p, x: q.v.x + (p.dx ?? 0) * (q.v.f ?? 1) * q.v.k * E, y: q.v.y, k: q.v.k });
    }
    libres.sort((a, b) => a.x - b.x);
    parejas = [];
    for (let i = 1; i < libres.length; i++) {
      const [a, b] = [libres[i - 1], libres[i]];
      if (b.x - a.x < 8 * a.k && Math.abs(a.y - b.y) < 3 * a.k && parejas.at(-1)?.[1] !== a.p) parejas.push([a.p, b.p]);
    }
  }
  function moverQuietos(t) {
    prepararQuietos(t);
    const { mueve = '', ambiente = '' } = document.documentElement.dataset, saludan = [];
    for (const [c, q] of puestos) {
      if (q.sale !== undefined && t - q.sale > FUNDE) { puestos.delete(c); soltar([q]); continue; }
      q.caja.alpha = q.sale !== undefined ? 1 - (t - q.sale) / FUNDE : Math.min(1, (t - q.entra) / FUNDE);
      for (const p of q.partes) if (saludaSolo(q.v, p, p.m)) saludan.push(p);
    }
    if (avisar && puestos.size && [...puestos.values()].every((q) => q.caja.alpha >= 1)) { avisar(); avisar = null; }
    // Respirar no pide 60 cuadros por segundo: sus articulaciones se mueven en uno de cada dos.
    alterno = !alterno;
    if (alterno && !pedido) return;
    const [toca, fuerza] = turnoDeSaludo(saludan.length, t), [par, habla, gana] = turnoDeCharla(parejas.length, t);
    for (const { v, caja, partes } of puestos.values()) {
      const kk = v.k * (v.s ?? 1) * E * PASO;
      for (const p of partes) {
        const s = p.s ?? 1, f = p.f ?? 1, espejo = Math.sign((v.anda?.f ?? v.f ?? 1) * f), cual = parejas[par]?.indexOf(p) ?? -1;
        const { q, caja: z } = vidaQuieta(v, p, p.m, p.n, t, { mueve, ambiente, saludo: p === saludan[toca] ? fuerza : 0, charla: cual < 0 ? null : { lado: (cual ? -1 : 1) * espejo, habla: cual === habla, fuerza: gana } });
        if (q.faz && !p.quieta) q.faz = atender(p, q.faz, v.x + (p.dx ?? 0) * espejo * kk / PASO, v.y + ((p.dy ?? 0) / PASO - 70 * s) * kk, espejo, t);
        if (p.rueda || p.gesto === 'pedalea') caja.position.x = v.x + z.x;
        const lado = (v.anda?.f ?? v.f ?? 1) * (z.vuelta ? -1 : 1);
        caja.scale.set(lado * kk, kk);
        const enX = (p.dx ?? 0) + (p.rueda || p.gesto === 'pedalea' ? 0 : z.x), giro = z.giro * RAD, alto = z.pivote / PASO;
        p.oso.todo.position.set(enX / PASO + Math.sin(giro) * alto, ((p.dy ?? 0) + z.y) / PASO + alto - Math.cos(giro) * alto + (p.quieta ? 0 : q.y * s));
        p.oso.todo.rotation = giro;
        p.oso.todo.alpha = z.alfa;
        p.oso.todo.scale.set(f * s * (p.quieta ? 1 : q.sx), s * (p.quieta ? 1 : q.sy));
        for (const [d, n] of p.oso.mueve) {
          const g = gesto(n, q, n.hueco);
          d.visible = Boolean(g);
          if (!g) continue;
          let r = g.r ?? 0;
          if (n.art === 'cosa') r = (q.cosa ?? 0) - (n.padre.ahora ?? n.padre.r) - (n.codo.ahora ?? n.codo.r);
          else if (n.art === 'bz' || n.art === 'co') { { const suelto = n.r + (n.art === 'bz' ? q.vaiven?.[n.l] ?? 0 : 0); r = q.peso && q.bz?.[n.l] ? suelto + (r - suelto) * q.peso : suelto; } n.ahora = r; if (n.hueco) n.par.ahora = r; }
          d.rotation = r * RAD;
          d.scale.set(g.sx ?? 1, g.sy ?? 1);
          if (g.x !== undefined) d.position.set(n.px + g.x, n.py + (g.y ?? 0));
        }
      }
    }
  }
  /** Un fotograma con esta lista de vecinos (ya ordenada de atrás a delante). */
  function pintar(lista, t) {
    const orden = [];
    for (const actor of lista) {
      if (!conoce(actor.tipo) || !(actor.luz > 0.01)) continue;
      const id = `${actor.tipo}-${actor.rol}`, m = ropero.muneco(actor), accion = accionDe(actor);
      let c = cuerpos.get(id);
      if (!c) { c = { modelos: new Map(), lado: actor.lado, m, accion, cambio: -1, gira: -1 }; cuerpos.set(id, c); }
      if (c.accion !== accion) { c.cambio = t; c.accion = accion; }
      if (c.lado !== actor.lado || c.m !== m) { c.gira = t; c.antes = c.m; c.ladoAntes = c.lado; c.m = m; c.lado = actor.lado; }
      // Una vuelta corta sobre sí mismo cuando cambia de lado o de perfil a tres cuartos.
      const g = c.gira < 0 ? 1 : (t - c.gira) / GIRO, atras = g < 0.5, ve = atras ? c.antes : c.m, lado = atras ? c.ladoAntes : c.lado;
      const angosto = g >= 1 ? 1 : 0.34 + 0.66 * Math.abs(1 - 2 * g);
      let oso = c.modelos.get(ve);
      if (!oso) { oso = cuerpo(ve); c.modelos.set(ve, oso); raiz.addChild(oso.pie, oso.todo); }
      for (const [otro, o] of c.modelos) o.todo.visible = o.pie.visible = otro === ve;
      const q = postura(atras && ve !== c.m ? { ...actor, trato: undefined, gesto: undefined, marcha: false, abrazo: 0 } : actor, t, ve), k = ropero.escalaDe(actor, ve);
      if (!actor.marcha && !actor.sueno) q.faz = atender(c, q.faz ?? [0, 0], actor.x, actor.y - 70 * k, lado, t);
      const mezcla = c.cambio < 0 ? 1 : Math.min(1, (t - c.cambio) / 0.28), e = mezcla * mezcla * (3 - 2 * mezcla);
      oso.pie.position.set(actor.x, actor.y);
      oso.pie.width = 58 * k; oso.pie.height = 11 * k; oso.pie.alpha = 0.34 * actor.luz;
      oso.todo.position.set(actor.x, actor.y + q.y * k - (actor.salto ?? 0) * ropero.obra.calle.u * actor.k);
      oso.todo.rotation = ((actor.inclina ?? 0) + 0.06 * (actor.abrazo ?? 0) + (q.lean ?? 0) * RAD) * lado;
      oso.todo.scale.set(lado * k * q.sx * angosto, k * q.sy);
      for (const [d, n] of oso.mueve) {
        const z = gesto(n, q, n.hueco);
        d.visible = Boolean(z);
        if (!z) continue;
        let r = z.r ?? 0;
        // Al cambiar de gesto el brazo y la cabeza llegan; no saltan. La cosa se endereza con su brazo ya colocado.
        if (n.art === 'cosa') r = (q.cosa ?? 0) - (n.padre.ahora ?? 0) - (n.codo.ahora ?? 0);
        else if (n.art === 'bz' || n.art === 'co' || n.art === 'cab') {
          if (e < 1) r = (n.antes ?? r) + (r - (n.antes ?? r)) * e;
          else n.antes = r;
          n.ahora = r;
          if (n.hueco) n.par.ahora = r;
        }
        d.rotation = r * RAD;
        d.scale.set(z.sx ?? 1, z.sy ?? 1);
        if (z.x !== undefined) d.position.set(n.px + z.x, n.py + (z.y ?? 0));
      }
      if (e >= 1 && c.cambio >= 0) c.cambio = -1;
      orden.push([oso, actor]);
    }
    // Quien entra o sale por una puerta se funde entero: se pinta primero y se le borra encima lo que falta.
    let z = 0;
    const fundidos = orden.filter(([, a]) => a.luz < 0.99);
    for (const [oso, a] of fundidos) {
      raiz.addChildAt(oso.pie, z++); raiz.addChildAt(oso.todo, z++);
      oso.velo ??= Object.assign(new P.Sprite(borrador), { blendMode: 'erase' });
      const k = oso.todo.scale.y;
      oso.velo.position.set(a.x - 90 * k, a.y - 190 * k); oso.velo.width = 180 * k; oso.velo.height = 200 * k;
      oso.velo.alpha = 1 - a.luz; oso.velo.visible = true;
      raiz.addChildAt(oso.velo, z++);
    }
    // Todos juntos, de atrás a delante: los que caminan, los que están en su sitio y la pila, que borra lo que le queda detrás.
    moverQuietos(t);
    const fila = [...puestos.values()].map((q) => [q.v.y, q.caja]);
    if (hoyo) fila.push([Math.max(pila, ...orden.map(([, a]) => a.y)), hoyo]);
    for (const [oso, a] of orden) {
      if (a.luz < 0.99) continue;
      if (oso.velo) oso.velo.visible = false;
      fila.push([a.y, oso.pie, oso.todo]);
    }
    for (const [, ...cosas] of fila.sort((a, b) => a[0] - b[0])) raiz.addChild(...cosas);
    const vivos = new Set(orden.map(([o]) => o));
    for (const c of cuerpos.values()) for (const o of c.modelos.values()) if (!vivos.has(o)) { o.todo.visible = o.pie.visible = false; if (o.velo) o.velo.visible = false; }
    renderer.render(raiz);
  }
  /** Corre por su cuenta, a 60 por segundo como mucho (30 si solo hay quietos). `lista(ahora)` da los vecinos y el tiempo de ese instante. */
  function correr(lista) {
    if (cuadro || perdido) return;
    let calma = false;
    const paso = (ahora) => {
      cuadro = requestAnimationFrame(paso);
      if (ahora - previo < CUADRO * (calma ? 2 : 1) - 1.5) return;
      previo = ahora;
      try {
        const r = lista(ahora);
        calma = r.calma;
        pintar(r.vecinos, r.t);
      } catch (e) { perdido = true; parar(); canvas.remove(); console.warn('La calle sigue con el lienzo de siempre.', e); }
    };
    cuadro = requestAnimationFrame(paso);
  }
  function parar() { cancelAnimationFrame(cuadro); cuadro = 0; }
  unico = {
    canvas, vestir, pintar, correr, parar, quietos,
    /** La calle deja de verse aquí (una fiesta, la cubierta de privacidad): los quietos vuelven a su dibujo de siempre. */
    despedir() { soltar(puestos); soltar(pedido?.nuevos); puestos.clear(); pedido = vista = avisar = null; },
    get vivo() { return !perdido; },
    /** Se guarda unos segundos por si la calle vuelve enseguida; después se suelta la memoria. */
    guardar() {
      parar();
      this.despedir();
      canvas.remove();
      const este = unico;
      clearTimeout(adios);
      adios = setTimeout(() => {
        perdido = true;
        if (unico === este) unico = null;
        raiz.destroy({ children: true });
        for (const t of [...texturas, sombra]) t.destroy(true);
        apagar(lienzo);
      }, 4000);
    },
  };
  return unico;
}
