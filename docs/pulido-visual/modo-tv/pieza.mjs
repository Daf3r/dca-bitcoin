// La foto del letrero solo, con el fondo transparente, para la forma sencilla (sin 3D): node pieza.mjs <js> <carpeta>
// Se retrata dos veces, sobre negro y sobre blanco, y de la diferencia sale la transparencia (pieza.py). Vacío: las letras las pone la página.
import { writeFile } from 'node:fs/promises';
import { navegador, tele } from './estudio.mjs';
const [js, dir] = process.argv.slice(2), b = await navegador();
for (const [luz, hora] of [['dia', 10], ['noche', 20]]) {
  const t = await tele(b, { js, hora, width: 1920, height: 1080 });
  const fotos = await t.p.evaluate(async (luz) => {
    const v = window.__valle, { e, r, cam } = window.__armado, T = window.__T;
    let casa;
    window.__tomaTV = (a) => (casa = a);
    window.__baja = 58 / 1080; // la misma mirada que la B
    v.ve('tv', 0.001);
    const p = window.__prado, c = document.querySelector('canvas.valle-3d');
    p.fijo('', '', '');
    p.dice([['']], false);
    for (let k = 0; k < 3; k++) v.cuadro({ t: 60 + k / 10, dt: 0.1, horas: [luz], p: casa.p.toArray(), o: casa.o.toArray(), fov: casa.fov, ver: true });
    const G = p.grupo, ocultos = [];
    for (const o of e.children) if (o !== G && !o.isLight && o.visible) { o.visible = false; ocultos.push(o); }
    const fondo = e.background, niebla = e.fog, sale = [];
    e.fog = null;
    G.traverse((o) => { if (o.isMesh && o.renderOrder === 3) o.visible = false; });
    for (const tono of ['#000', '#fff']) { e.background = new T.Color(tono); r.setRenderTarget(null); r.render(e, cam); sale.push(c.toDataURL('image/png')); }
    e.background = fondo;
    e.fog = niebla;
    return sale;
  }, luz);
  for (const [i, f] of fotos.entries()) await writeFile(`${dir}/pieza-${luz}-${i}.png`, Buffer.from(f.split(',')[1], 'base64'));
  console.log(luz, 'listo');
  await t.cierra();
}
await b.close();
