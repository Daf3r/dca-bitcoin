// node letreros.mjs carpeta_de_trabajo → los letreros en PNG (1080 × 1920, transparentes) y cuándo sale cada uno.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { lanza, RAIZ } from '../el-ultimo-regalo/navegador.mjs';
// [de, a, texto, clase]. Los tiempos son los de cada palabra en la voz.
const L = [
  [0.35, 0.76, '¡Oigan!'], [0.76, 1.76, '¿Ya lo sintieron?'], [1.76, 2.4, 'En este valle…'], [2.4, 2.95, '¡ya huele a'], [2.95, 3.85, 'AÑO<br>NUEVO!', 'g'],
  [3.98, 4.75, '¡Y también huele'], [4.75, 5.42, 'a TAMALES,', 'g2'], [5.42, 6.2, 'mi amor!'],
  [13.55, 16, 'El Valle<small>nos vemos a las doce</small>', 'fin'],
];
const [, , trabajo] = process.argv, dir = `${trabajo}/letreros`;
await mkdir(dir, { recursive: true });
const f = (await readFile(`${RAIZ}app/static/fonts/fraunces.woff2`)).toString('base64');
const b = await lanza(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [i, [, , texto, clase = '']] of L.entries()) {
  await p.setContent(`<style>@font-face{font-family:Fr;src:url(data:font/woff2;base64,${f});font-weight:100 900}
    *{margin:0}body{width:1080px;height:1920px;position:relative;font-family:Fr;background:transparent}
    .t{position:absolute;left:60px;right:150px;top:1430px;transform:translateY(-50%);text-align:center;font-weight:850;font-size:104px;line-height:1.02;color:#fff;-webkit-text-stroke:20px #1a1238;paint-order:stroke fill;filter:drop-shadow(0 8px 0 rgba(10,6,30,.45))}
    .g{font-size:168px;color:#ffd23f}.g2{font-size:132px;color:#ffd23f}
    .fin{right:60px;top:360px;font-size:190px;color:#ffe9a8}.fin small{display:block;font-size:62px;font-weight:600;color:#fff;margin-top:18px;-webkit-text-stroke-width:12px}</style>
    <div class="t ${clase}">${texto}</div>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `${dir}/${i}.png`, omitBackground: true });
}
await b.close();
await writeFile(`${dir}/tiempos.json`, JSON.stringify(L.map(([de, a]) => [de, a])));
