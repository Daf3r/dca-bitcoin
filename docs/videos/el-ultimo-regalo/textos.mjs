import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { lanza, RAIZ } from './navegador.mjs';
export const T = [
  ['Nochebuena en el valle', 0.9, 4.5], ['Queda un regalo<br>por entregar', 5.5, 9.5], ['En la plaza<br>ya huele a tamales', 10.5, 14.5], ['El camino es largo<br>y está oscuro…', 15.5, 19.5], ['…pero se enciende<br>al andar', 20.5, 24.5],
  ['¿Y para quién es?', 28.0, 32.0], ['Adentro solo había luz', 35.2, 38.4], ['Y alcanza<br>para todos', 38.8, 42.1], ['Que no te falte luz,<br>ni con quién subir', 48.0, 52.1], ['FIN', 53.4, 60],
];
const f = (await readFile(`${RAIZ}app/static/fonts/fraunces.woff2`)).toString('base64');
await mkdir('txt', { recursive: true });
const b = await lanza();
for (const [q, w, h] of [['v', 1080, 1920], ['h', 1920, 1080]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }), V = q === 'v';
  for (const [i, [t]] of T.entries()) {
    const fin = t === 'FIN', arriba = V || i >= 8;
    await p.setContent(`<style>@font-face{font-family:Fr;src:url(data:font/woff2;base64,${f});font-weight:100 900}
      *{margin:0}body{width:${w}px;height:${h}px;position:relative;font-family:Fr;text-align:center;color:#fff7e6;background:transparent}
      .v{position:absolute;inset:0;background:linear-gradient(${arriba ? '180deg' : '0deg'},rgba(6,10,34,${fin ? 0.62 : V && i === 6 ? 0.9 : 0.5}),rgba(6,10,34,${fin ? 0.42 : V && i === 6 ? 0.8 : 0.26}) ${V ? 20 : 17}%,transparent ${V ? (i === 6 ? 32 : 40) : arriba ? 48 : 34}%)}
      .t{position:absolute;left:${V ? 90 : 0}px;right:${V ? 90 : 0}px;${arriba ? `top:${V ? 250 : fin ? 96 : 120}px` : 'bottom:74px'};font-weight:560;font-size:${V ? 82 : 66}px;line-height:1.14;letter-spacing:-.012em;text-wrap:balance;filter:drop-shadow(0 2px 3px rgba(4,6,26,.65)) drop-shadow(0 6px 26px rgba(4,6,26,.6))}
      ${V ? '' : '.t br{display:none}'}
      .n{font-size:${V ? 158 : 168}px;font-weight:700;line-height:1;letter-spacing:-.028em;background:linear-gradient(180deg,#fffaf0 12%,#ffe3a1 55%,#ffc04a 96%);-webkit-background-clip:text;color:transparent;padding-bottom:.12em}
      .s{font-size:${V ? 52 : 48}px;font-weight:480;margin-top:${V ? 14 : 2}px;letter-spacing:0}</style>
      <div class="v"></div><div class="t">${fin ? `<div class="n">Feliz${V ? '<br>' : ' '}Navidad</div><div class="s">de parte de todos los ositos del valle</div>` : V ? t : t.replace('<br>', ' ')}</div>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `txt/${q}${i}.png`, omitBackground: true });
  }
}
await b.close();
await writeFile('txt/tiempos.json', JSON.stringify(T.map(([, a, z]) => [a, z])));
