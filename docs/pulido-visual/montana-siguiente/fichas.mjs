// Las fichas de cada montaña: escribe en pagina/index.html los artículos y la tabla. `node fichas.mjs`. Las cifras salen de medir-tu.mjs, bocetos.mjs (MIDE=1) y en-la-app.mjs.
import { readFile, writeFile } from 'node:fs/promises';
const P = new URL('pagina/index.html', import.meta.url);
/** v: 1 entra · 2 entra con cambios · 3 no conviene. ve: [monitor, teléfono]. */
export const M = [
  { k: 'pinar', n: 'Los pinares', sube: 'Se sube de torre en torre, por puentes colgantes y escalones de piedra.', fotos: ['otra-pinar', 'otra-pinar-cerca', 'otra-pinar-cima'], ve: [100, 100], llamadas: 300, kb: 22, lotes: '1', v: 1, por: 'Es la que mejor se ve por todos lados, y el camino no se esconde nunca.', saldo: 'Se lee' },
  { k: 'piedra', n: 'El volcán de la laguna', sube: 'Se cruza la caída de agua, se pasa por un túnel de lava y se rodea la laguna por dentro.', fotos: ['m-piedra', 'm-piedra-cerca', 'm-piedra-cima'], ve: [88, 86], llamadas: 297, kb: 22, lotes: '1', v: 2, por: 'Falta pasar el rótulo de la cumbre al otro lado de la bandera: en el teléfono se corta.', saldo: 'Se lee' },
];
const V = { 1: 'Entra', 2: 'Entra con cambios', 3: 'No conviene' };
const foto = (f, w, h, alt) => `<div class="foto"><img src="img/${f}.webp" width="${w}" height="${h}" loading="lazy" alt="${alt}"></div>`;
const articulo = (m) => `  <article class="monte" id="m-${m.k}">
    <figure>${foto(m.fotos[0], 1920, 1080, `${m.n}, con todo el valle`)}<figcaption><b>${m.n}</b>${m.sube}</figcaption></figure>
    <div class="tres"><figure>${foto(m.fotos[1], 1280, 900, `${m.n}, de cerca`)}<figcaption>De cerca</figcaption></figure><figure>${foto(m.fotos[2], 1280, 900, `${m.n}: la llegada`)}<figcaption>La llegada</figcaption></figure><figure class="tel">${foto(`m-${m.k}-tel`, 780, 1688, `${m.n} en la app, en el teléfono`)}<figcaption>En la app, con cifras de prueba</figcaption></figure></div>
    <p class="vere"><b class="v${m.v}">${V[m.v]}.</b> ${m.por}</p>
  </article>`;
const tabla = `  <div class="pre" id="comparadas"><h3>¿Se pueden llevar a la app?</h3><p class="lead">Las probé dentro de la app de verdad, en una copia. El límite de exigencia es 320, y «Tú» tiene que verse en el 85 % del camino o más.</p></div>
  <div class="rueda"><table class="fichas"><thead><tr><th>Montaña</th><th>Respuesta</th><th>«Tú» se ve en el monitor</th><th>En el teléfono</th><th>Exigencia</th><th>Baja de más</th><th>El saldo</th><th>Trabajo</th></tr></thead><tbody>
${M.map((m) => `    <tr><th scope="row">${m.n}</th><td><b class="v${m.v}">${V[m.v]}</b></td><td>${m.ve[0]} %</td><td>${m.ve[1]} %</td><td>${m.llamadas}</td><td>${m.kb} KB</td><td>${m.saldo}</td><td>${m.lotes} ${m.lotes === '1' ? 'lote' : 'lotes'}</td></tr>`).join('\n')}
  </tbody></table></div>
  <p class="mut pre">Además hay un lote que sirve para todas: que la app aprenda a cambiar de montaña.</p>`;
if (process.argv[1]?.endsWith('fichas.mjs')) {
  let t = await readFile(P, 'utf8');
  const pon = (marca, x) => { const a = `<!--${marca}-->`, b = `<!--/${marca}-->`, i = t.indexOf(a), j = t.indexOf(b); if (i < 0 || j < 0) throw new Error(`Falta ${marca}`); t = `${t.slice(0, i + a.length)}\n${x}\n${t.slice(j)}`; };
  pon('montes', M.map(articulo).join('\n')); pon('tabla', tabla);
  // Los contornos de las que ya están modeladas se van: su sitio es el artículo.
  await writeFile(P, t);
}
