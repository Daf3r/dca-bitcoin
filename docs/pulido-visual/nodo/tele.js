// Campamento 60 · maqueta de la pantalla grande: arma cada escenario de 1920×1080 (la captura real de `#tv`, con la campana escondida) y
// encima lo del nodo, según la composición (`data-comp`: A, B o C) y el momento (`data-momento`: dia o noche). Solo para la maqueta.
const EDADES = [4, 5.3, 10.1, 18.3, 30.1, 37.8, 53.2, 54.3]; // minutos desde cada bloque de la última hora (los del 2 dic 2026)
const cubo = (x, y, t, cls = '') => `<use class="${cls}" href="#cubo" x="${(x - t / 2).toFixed(1)}" y="${(y - t * 1.125).toFixed(1)}" width="${t}" height="${(t * 1.125).toFixed(1)}"/>`;
/** El camino de los bloques: una regla de `x0` (ahora) a `x1` (hace 1 h) con un bloque por cada bloque de la red; el último, de bronce. */
function camino(x0, x1, y, t = 26) {
  const X = (m) => x0 + (m / 60) * (x1 - x0);
  let s = `<line class="tc-suelo" x1="${x0}" y1="${y}" x2="${x1}" y2="${y}"/>`;
  for (let i = 0; i <= 6; i++) s += `<line class="tc-marca" x1="${X(i * 10)}" y1="${y}" x2="${X(i * 10)}" y2="${y + (i % 6 ? 6 : 10)}"/>`;
  for (const m of EDADES.slice(1).reverse()) s += cubo(X(m), y - 1, t);
  return `${s}<ellipse class="rh-halo" cx="${X(EDADES[0])}" cy="${y}" rx="${t * 0.75}" ry="${t * 0.2}"/>${cubo(X(EDADES[0]), y - 1, t * 1.25, 'rh-ultimo')}`;
}
const TOQUE = '<g class="n-capa-onda"><path class="n-onda" stroke-width="2.7" d="M47.8 888.9A17.9 17.9 0 0 0 47.8 906.1M79.2 888.9A17.9 17.9 0 0 1 79.2 906.1"/></g><g class="n-capa-campana"><path class="n-campana" d="M59 904V895.5Q59 891 63.5 891Q68 891 68 895.5V904Z"/></g>';
const COMP = {
  // A · «La placa de la torre»: el nodo vive donde suena. La altura, escrita en el cielo sobre la torre (como el saldo: sin caja), y la
  // última hora, un camino de bloques por el suelo que llega al pueblo.
  A: () => ({
    svg: camino(640, 1380, 1031),
    html: `<div class="t-placa" style="left:38px;top:560px"><p class="t-k">Último bloque</p><p class="t-v">978,409</p><p class="t-t">llegó hace 4 min</p><p class="t-f">Halving · aprox. abril de 2028</p></div>
           <p class="t-suelo" style="left:1100px;top:958px;width:280px">la última hora</p>`,
  }),
  // B · «El cielo de la derecha»: todo en el cielo vacío bajo el sol o la luna, y el halving como una luz en la sierra del horizonte.
  B: () => ({
    svg: `${camino(1392, 1840, 640, 24)}<circle class="tb-luz" cx="1838" cy="318" r="16"/><circle class="tb-farol" cx="1838" cy="318" r="5"/>`,
    html: `<div class="t-placa" style="left:1392px;top:412px"><p class="t-k">Último bloque</p><p class="t-v">978,409</p><p class="t-t">llegó hace 4 min</p></div>
           <p class="t-hor" style="left:1500px;top:336px;width:320px">Halving · faltan 71,591</p>`,
  }),
  // C · «La cabecera»: una píldora más junto al precio, la última hora por el suelo y la fecha en una línea tranquila de la columna del saldo.
  C: () => ({
    svg: camino(640, 1380, 1031),
    html: `<p class="t-pildora" style="left:1600px;top:8px"><b>bloque 978,409</b><span>hace 4 min</span></p>
           <p class="t-linea" style="left:372px;top:446px">Halving · aprox. abril de 2028</p>
           <p class="t-suelo" style="left:1100px;top:958px;width:280px">la última hora</p>`,
  }),
};
for (const t of document.querySelectorAll('.tele')) {
  const c = COMP[t.dataset.comp]();
  t.innerHTML = `<svg class="vivo" viewBox="0 0 1920 1080" aria-hidden="true">${c.svg}${TOQUE}</svg>${c.html}`;
}
// tele.html: un solo escenario al ancho de la ventana
const una = document.querySelector('.tele.entera');
if (una) { const a = () => { una.style.zoom = String(document.documentElement.clientWidth / 1920); }; a(); addEventListener('resize', a); }
