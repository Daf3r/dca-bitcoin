// Las fichas de cada montaña: escribe en pagina/index.html los artículos y la tabla. `node fichas.mjs`. Las cifras salen de medir-tu.mjs, bocetos.mjs (MIDE=1) y en-la-app.mjs.
import { readFile, writeFile } from 'node:fs/promises';
const P = new URL('pagina/index.html', import.meta.url);
/** v: 1 entra · 2 entra con cambios · 3 no conviene. ve: [monitor, teléfono]. */
export const M = [
  { k: 'pinar', n: 'Los pinares', sube: 'Se sube de torre en torre, por puentes colgantes y escalones de piedra.', vivo: 'El viento mece las copas de los pinos y los puentes.', ve: [100, 100], llamadas: 267, kb: 28, lotes: '1', v: 1, por: 'Es la que mejor se ve por todos lados, y el camino no se esconde nunca.', saldo: 'Se lee' },
  { k: 'piedra', n: 'El volcán de la laguna', sube: 'Se cruza el agua por un paso de lajas, se entra en un túnel de lava y se rodea la laguna por dentro.', vivo: 'La laguna rebosa por cuatro terrazas de agua, y su luz baila en la pared.', ve: [88, 86], llamadas: 271, kb: 30, lotes: '1', v: 1, por: 'Es la que más cosas tiene por ver de cerca. En el túnel, «Tú» se esconde un momento.', saldo: 'Se lee' },
  { k: 'tortuga', n: 'La tortuga dormida', sube: 'El caparazón es la montaña: se sube de placa en placa, en tres vueltas.', vivo: 'Respira despacio y, cada medio minuto, abre un ojo. Lleva siglos ahí: tiene musgo y flores en la cabeza.', ve: [100, 100], llamadas: 272, kb: 30, lotes: '1', v: 1, por: 'Es la más simpática: primero se ve un cerro con zacate y palmeras, y luego se le descubre la cara.', saldo: 'Se lee', tira: ['El ojo, cada medio minuto', 2432, 336] },
  { k: 'ola', n: 'La ola congelada', sube: 'Se sube por el lomo nevado, sobre tablones, hasta el barco que se quedó en la cresta.', vivo: 'Cada medio minuto, una luz recorre el hielo por dentro, del pie al labio.', ve: [100, 100], llamadas: 272, kb: 29, lotes: '1', v: 1, por: 'Es la que más impresiona de lejos y de noche. Se enrosca hacia el lago, no hacia el pueblo.', saldo: 'Se lee', tira: ['La luz que la recorre, de noche', 2432, 336] },
  { k: 'ceiba', n: 'La ceiba', sube: 'La montaña es un árbol. Se sube por una raíz, se rodea el tronco, se cruza un puente y se anda sobre la copa.', vivo: 'De día, un soplo cruza las hojas. De noche se encienden las luciérnagas, de abajo hacia arriba.', ve: [100, 100], llamadas: 270, kb: 30, lotes: '1', v: 1, por: 'Es el árbol de aquí, se entiende a la primera y su camino es el que mejor se ve de noche. El rótulo de 1,000 BTC tendría que ir al otro lado de su torre.', saldo: 'Se lee', tira: ['Las luciérnagas, cada 20 segundos', 2432, 336] },
  { k: 'islas', n: 'Las islas de hielo', sube: 'Se sube el primer pico y, desde su punta, de isla en isla por escalones de hielo que flotan. Arriba, un iglú.', vivo: 'Los islotes suben y bajan. De la isla grande cae el río del valle. De noche se encienden una tras otra, de abajo hacia arriba.', ve: [98, 98], llamadas: 272, kb: 29, lotes: '1', v: 1, por: 'Es la más distinta de todas y el camino se sigue entero, en zigzag por el cielo.', saldo: 'Se lee', tira: ['Las islas se encienden, cada 40 segundos', 2432, 336] },
  { k: 'rio', n: 'El río que sube', sube: 'Piedras de río, una sobre otra. Se sube en zigzag por la cara de cada una y se cruza el agua por cuatro puentes.', vivo: 'El agua trepa y se sale al cielo. Cada 8 segundos nace una gota con su pez. De noche, cada pez lleva su luz.', ve: [100, 100], llamadas: 270, kb: 30, lotes: '1', v: 1, por: 'Se entiende en un segundo, el camino se ve entero y es la que más se mueve.', saldo: 'Se lee', tira: ['Una gota nueva cada 8 segundos', 2432, 336] },
];
const V = { 1: 'Entra', 2: 'Entra con cambios', 3: 'No conviene' };
const foto = (f, w, h, alt) => `<div class="foto"><img src="img/${f}.webp" width="${w}" height="${h}" loading="lazy" alt="${alt}"></div>`;
const articulo = (m) => `  <article class="monte" id="m-${m.k}">
    <figure>${foto(`m-${m.k}`, 1920, 1080, `${m.n}, con todo el valle`)}<figcaption><b>${m.n}</b>${m.sube} ${m.vivo}</figcaption></figure>
    <div class="tres"><figure>${foto(`m-${m.k}-cerca`, 1280, 900, `${m.n}, de cerca`)}<figcaption>De cerca</figcaption></figure><figure>${foto(`m-${m.k}-cima`, 1280, 900, `${m.n}: la llegada`)}<figcaption>La llegada</figcaption></figure><figure class="tel">${foto(`m-${m.k}-tel`, 780, 1688, `${m.n} en la app, en el teléfono`)}<figcaption>En la app, con cifras de prueba</figcaption></figure></div>
    <figure class="noc">${foto(`m-${m.k}-noche`, 1920, 1080, `${m.n}, de noche`)}<figcaption>De noche</figcaption></figure>
${m.tira ? `    <figure class="tirita">${foto(`m-${m.k}-${m.k === 'tortuga' ? 'ojo' : 'tira'}`, m.tira[1], m.tira[2], m.tira[0])}<figcaption>${m.tira[0]}</figcaption></figure>\n` : ''}    <p class="vere"><b class="v${m.v}">${V[m.v]}.</b> ${m.por}</p>
  </article>`;
const tabla = `  <div class="pre" id="comparadas"><h3>¿Se pueden llevar a la app?</h3><p class="lead">Las probé dentro de la app de verdad, en una copia. La exigencia son los dibujos por cuadro: la app de hoy hace 272 y el tope es 320. «Tú» tiene que verse en el 85 % del camino o más.</p></div>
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
