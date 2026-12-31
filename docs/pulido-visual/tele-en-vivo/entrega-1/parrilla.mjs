// (805) Escribe parrilla.html: qué sale en la tele a lo largo de un día, minuto a minuto. Los turnos los da la misma cuenta que usa la tele (app/static/tele-parrilla.js) y los paseos, su director de
// cámara (director-camara.js), con un día y un libro inventados.   node docs/pulido-visual/tele-en-vivo/entrega-1/parrilla.mjs [AAAA-MM-DD]
import { writeFile } from 'node:fs/promises';
import { planoSiguiente } from '../../../../app/static/director-camara.js';
import { DESCANSA, PROGRAMAS, parrillaDelDia } from '../../../../app/static/tele-parrilla.js';
import { recuerdosDelLibro } from '../../../../app/static/tele-recuerdos.js';

const dia = process.argv[2] ?? '2026-12-12', items = [];
for (let d = new Date('2025-12-17T12:00:00Z'); d <= new Date(`${dia}T12:00:00Z`); d = new Date(+d + 7 * 864e5)) items.push({ fecha: d.toISOString().slice(0, 10), sats: 23_000, tipo: 'compra' });
const lista = parrillaDelDia({ dia, recuerdos: recuerdosDelLibro(items, dia), faroles: 52 }), turnos = new Map(lista.map((t) => [t.min, t.programa]));

// ── El día, segundo a segundo, como lo lleva la tele ──
const LUGAR = { plaza: 'la plaza', tu: 'el camino, con «Tú»', cumbre: 'la cumbre', tres: 'los tres hermanos', laguna: 'la laguna', playa: 'la playa', milpa: 'la milpa', escuela: 'la escuela', orilla: 'la orilla y la próxima parada', tren: 'el viaducto, con el tren', arriba: 'el valle desde la cumbre' };
const RITUAL = 18 * 3600, tramos = [];
let lugar = 'portada', desde = 5 * 3600, toca = 120, antes = ['portada'], fin = 0;
const pon = (de, a, que, clase, programa) => { const u = tramos.at(-1); if (u && u.que === que && u.a === de) u.a = a; else tramos.push({ de, a, que, clase, programa }); };
for (let s = 5 * 3600; s < 23 * 3600; s++) {
  const min = Math.floor(s / 60), dentro = s % 60, p = turnos.get(min);
  if (p && dentro < 40) { pon(s, s + 1, p.recuerdo ? `Aquel día: ${p.titulo[0].toLowerCase()}${p.titulo.slice(1)}` : p.titulo, 'turno', p); if (dentro === 39) { lugar = 'portada'; desde = s; toca = 120; antes = [...antes.slice(-20), 'portada']; } continue; }
  if (s >= RITUAL && s < RITUAL + 20) { pon(s, s + 1, 'El atardecer en veinte segundos', 'ritual'); continue; }
  if (min % 60 >= 20 && min % 60 < 22 && s % 3600 < 1290 && (s < 17.4 * 3600 || s > 18.3 * 3600) && s < 22 * 3600) { if (lugar !== 'portada') { lugar = 'portada'; antes.push('portada'); } desde = s; pon(s, s + 1, 'El cartero cuelga la última compra', 'cartero'); continue; }
  if (s < fin) continue;
  const q = planoSiguiente({ h: s / 3600, orilla: true, tres: s > 7 * 3600 && s < 19 * 3600, milpa: 'rastrojo' }, { antes, lleva: s - desde, toca });
  if (q) { lugar = q.lugar; desde = s; toca = q.lugar === 'portada' ? 120 : q.segundos; antes = [...antes.slice(-20), q.lugar]; }
  pon(s, s + 1, lugar === 'portada' ? 'El valle entero' : `De paseo por ${LUGAR[lugar]}`, lugar === 'portada' ? 'casa' : 'paseo');
}
// ── La página ──
const hora = (s, seg = false) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.round(s % 60); return `${h % 12 || 12}:${String(m).padStart(2, '0')}${seg ? `:${String(x).padStart(2, '0')}` : ''}`; };
const dice = (h) => `${h % 12 || 12} ${h < 12 ? 'a. m.' : h < 13 ? 'm.' : 'p. m.'}`, esc = (t) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const RATOS = [[5, 'Amanece'], [8, 'La mañana'], [12, 'El mediodía y la tarde'], [18, 'La noche']], filas = [];
for (let h = 5; h < 23; h++) {
  const de = h * 3600, a = de + 3600, suyos = tramos.filter((t) => t.de < a && t.a > de).map((t) => ({ ...t, de: Math.max(t.de, de), a: Math.min(t.a, a) })), rato = RATOS.find(([x]) => x === h)?.[1];
  const barra = suyos.map((t) => `<i class="${t.clase}${t.programa && !t.programa.hecho ? ' falta' : ''}" style="left:${((t.de - de) / 36).toFixed(2)}%;width:${((t.a - t.de) / 36).toFixed(2)}%" title="${hora(t.de)} · ${esc(t.que)}"></i>`).join('');
  const seis = suyos.filter((t) => t.programa).map((t) => `<li class="${t.programa.hecho ? '' : 'falta'}" data-f="${t.programa.familia}"><b>:${String(Math.floor((t.de % 3600) / 60)).padStart(2, '0')}</b> ${esc(t.que)}${t.programa.anios ? ' <em>hace un año</em>' : ''}</li>`).join('');
  const minutos = Array.from({ length: 60 }, (_, m) => { const x = de + m * 60, l = suyos.filter((t) => t.de < x + 60 && t.a > x); return `<li><b>${hora(x)}</b> ${l.map((t) => `<span class="${t.clase}">${esc(t.que)}</span>`).join(' → ')}</li>`; }).join('');
  filas.push(`${rato ? `<h2>${rato}</h2>` : ''}<details><summary><strong>${dice(h)}</strong><div class="barra">${barra}</div><ol class="seis">${seis}</ol></summary><ol class="minutos">${minutos}</ol></details>`);
}
const veces = new Map(); for (const t of lista) if (t.programa) veces.set(t.programa.id, (veces.get(t.programa.id) ?? 0) + 1);
let menos = 99; { const u = new Map(); lista.forEach((t, i) => { if (!t.programa) return; const x = u.get(t.programa.id); if (x !== undefined) menos = Math.min(menos, i - x); u.set(t.programa.id, i); }); }
const deAquel = [...veces].filter(([id]) => id.startsWith('recuerdo:')), camara = { id: 'camara', familia: '', titulo: 'La cámara del tiempo', que: `El valle vuelve a un día del libro: la primera compra, los campamentos y las etapas. Aquí, ${deAquel.length} días distintos.`, hecho: true };
if (deAquel.length) veces.set('camara', deAquel.reduce((a, [, n]) => a + n, 0));
const todos = [camara, ...new Map(lista.filter((t) => t.programa && !t.programa.recuerdo).map((t) => [t.programa.id, t.programa])).values(), ...PROGRAMAS.filter((p) => !veces.has(p.id))], tarjetas = todos.sort((a, b) => Number(b.hecho) - Number(a.hecho) || a.familia.localeCompare(b.familia)).map((p) => `<li class="${p.hecho ? '' : 'falta'}"><h3>${esc(p.titulo)}</h3><p>${esc(p.que)}</p><small>${p.hecho ? 'Ya se mueve' : 'Propuesta'} · ${veces.has(p.id) ? `${veces.get(p.id)} ${veces.get(p.id) === 1 ? 'vez' : 'veces'} este día` : { clima: 'cuando llueve o hay neblina', fiesta: 'en las fiestas' }[p.familia] ?? 'otro día'}</small></li>`).join('');

await writeFile(new URL('parrilla.html', import.meta.url), `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>La parrilla de la tele</title><style>
@font-face{font-family:Fraunces;src:url(../../../../app/static/fonts/fraunces.woff2) format("woff2");font-weight:100 900}
@font-face{font-family:Bricolage;src:url(../../../../app/static/fonts/bricolage.woff2) format("woff2");font-weight:200 800}
:root{--fondo:#f8f3e9;--carta:#fffdf7;--txt:#0c3139;--txt2:#36565b;--linea:#dfe3d8;--casa:#cfdcd4;--paseo:#7fb2a4;--turno:#e0851f;--falta:#f1c98d;--cartero:#2d6f8f;--ritual:#8a4b8f}
*{box-sizing:border-box}body{margin:0;background:var(--fondo);color:var(--txt);font:17px/1.45 Bricolage,system-ui,sans-serif}main{max-width:1680px;margin:auto;padding:56px 48px 80px}
h1{font:700 56px/1.05 Fraunces,serif;margin:0 0 12px;letter-spacing:-.01em}h2{font:700 27px/1.2 Fraunces,serif;margin:38px 0 10px}h3{font:700 20px/1.25 Fraunces,serif;margin:0 0 4px}
.intro{max-width:74ch;font-size:20px;color:var(--txt2);margin:0 0 22px}.clave{display:flex;flex-wrap:wrap;gap:8px 26px;margin:0 0 8px;padding:0;list-style:none;color:var(--txt2)}.clave i{display:inline-block;width:26px;height:14px;border-radius:4px;margin-right:9px;vertical-align:-1px}
details{background:var(--carta);border-radius:16px;margin:0 0 8px}summary{display:grid;grid-template-columns:104px 1fr;gap:9px 20px;padding:13px 22px 14px;cursor:pointer;list-style:none;align-items:center}summary::-webkit-details-marker{display:none}summary:focus-visible{outline:3px solid var(--txt);outline-offset:2px;border-radius:16px}summary strong{font:700 21px/1 Fraunces,serif;white-space:nowrap}
.barra{position:relative;height:20px;border-radius:7px;overflow:hidden;background:var(--casa)}.barra i{position:absolute;top:0;bottom:0}.casa{background:var(--casa)}.paseo{background:var(--paseo)}.turno{background:var(--turno)}.turno.falta{background:var(--falta)}.cartero{background:var(--cartero)}.ritual{background:var(--ritual)}
.seis{grid-column:2;display:grid;grid-template-columns:repeat(6,1fr);gap:4px 14px;margin:0;padding:0;list-style:none;font-size:16px;line-height:1.3}.seis b{color:var(--turno);font-variant-numeric:tabular-nums}.seis .falta{color:var(--txt2)}.seis .falta b{color:#a9762c}.seis em{font-style:normal;font-weight:700}
.minutos{columns:3;column-gap:34px;margin:0;padding:6px 26px 22px 146px;list-style:none;font-size:15px;color:var(--txt2)}.minutos li{break-inside:avoid;padding:2px 0}.minutos b{color:var(--txt);font-variant-numeric:tabular-nums;display:inline-block;min-width:46px}.minutos span{background:none}.minutos .turno{color:#9c4f05;font-weight:700}.minutos .cartero{color:var(--cartero)}
.fichas{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:12px;margin:0;padding:0;list-style:none}.fichas li{background:var(--carta);border-radius:16px;padding:18px 20px;border-left:6px solid var(--turno)}.fichas .falta{border-left-color:var(--falta)}.fichas p{margin:0 0 8px;color:var(--txt2)}.fichas small{font-size:14px;color:var(--txt2)}
@media(max-width:900px){main{padding:30px 16px 60px}h1{font-size:38px}summary{grid-template-columns:1fr;padding:14px 16px}.seis{grid-column:1;grid-template-columns:1fr 1fr}.minutos{columns:1;padding:4px 16px 18px}}
</style></head><body><main><h1>La parrilla de la tele</h1>
<p class="intro">Un día entero, de las 5 de la mañana a las 11 de la noche. Cada diez minutos el valle hace un programa de cuarenta segundos; entre uno y otro, la cámara pasea y vuelve al valle entero, donde están el saldo y el letrero. Ninguno se repite antes de ${menos === DESCANSA ? 'dos horas' : `${menos * 10} minutos`}. Toca una hora para verla minuto a minuto.</p>
<ul class="clave"><li><i class="turno"></i>Programa que ya se mueve</li><li><i class="turno falta"></i>Programa propuesto</li><li><i class="casa"></i>El valle entero, con el saldo</li><li><i class="paseo"></i>La cámara de paseo</li><li><i class="cartero"></i>El cartero, a los y veinte</li><li><i class="ritual"></i>El atardecer, a las seis</li></ul>
${filas.join('\n')}
<h2>Lo que hay para enseñar</h2><ol class="fichas">${tarjetas}</ol>
<p class="intro" style="margin-top:26px">Siempre gana una compra nueva: en cualquier segundo, lo que se esté viendo le deja el sitio. En las fiestas y con lluvia, los programas que son de ese rato pasan primero. De 11 de la noche a 5 de la mañana la tele duerme. En la pantalla de visitas no sale ninguno. El día y el libro de esta página son inventados.</p>
</main></body></html>\n`);
console.log(`${lista.length} turnos, ${veces.size} programas distintos, lo mínimo entre dos iguales: ${menos * 10} minutos`);
