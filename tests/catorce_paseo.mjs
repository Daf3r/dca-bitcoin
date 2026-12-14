import assert from 'node:assert/strict';
import {lugaresLente, encuadre, paraje, reparto, cartasDelCielo, calleSonora, poblado} from '../app/static/ruta-lente.js';
import {panorama} from '../app/static/arte-lente.js';

const deDia={dia:'2026-10-12',hora:10,tiempo:{estado:'despejado'}};
assert.equal(lugaresLente.length,4);
for (const lugar of lugaresLente) for (const ancho of [480,675,864]) for (const aumento of [1,1.45,1.95]) {
  const f=encuadre(lugar.x,lugar.y,ancho,aumento);
  assert.ok(f.x>=0 && f.y>=0 && f.x+f.w<=2620 && f.y+f.h<=460);
  assert.ok(f.x<lugar.x && f.x+f.w>lugar.x);
}
assert.equal(reparto.length,4);
assert.equal(new Set(reparto.map(r=>r.x)).size,4);
assert.equal(reparto.at(-1).carga,'entregada');
for(const paso of reparto){
  const escena=panorama(paraje(deDia),{paso});
  assert.equal((escena.match(/class="lv-oficio"/g)??[]).length,3);
  assert.equal((escena.match(/class="lv-pan"/g)??[]).length,1);
}
assert.ok(calleSonora(1370,'campana').volumen>calleSonora(400,'campana').volumen);
assert.ok(calleSonora(1400,'comal').lado>0 && calleSonora(2000,'comal').lado<0);
const vistos=[];
for(const ano of [1976,2001,2026]) {
  const sitio=paraje({...deDia,ano});
  const arte=panorama(sitio);
  vistos.push(poblado(ano).nombre);
  assert.match(arte,/id="lv-iglesia"/);
  assert.equal(arte.includes('id="lv-estacion"'),ano>=2001);
  assert.equal(arte.includes('id="lv-observatorio"'),ano>=2026);
}
assert.equal(new Set(vistos).size,3);
for(const [estado,efecto] of [['aguacero','lluvia'],['escampa','arco'],['niebla','bruma']]) {
  const zona=paraje({...deDia,tiempo:{estado,arcos:estado==='escampa'?2:0}});
  const arte=panorama(zona);
  assert.match(arte,new RegExp('lv-'+efecto));
  assert.doesNotMatch(arte,/NaN|Infinity|undefined|<script|\sstyle=|foreignObject|https?:\/\/(?!www.w3.org\/2000\/svg)/i);
  const ids=[...arte.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const m of arte.matchAll(/(?:href="|url\()#([\w-]+)/g))assert.ok(ids.includes(m[1]),m[1]);
}
const dia=panorama(paraje(deDia));
for(const especie of ['venado','ardilla','conejo','ave'])assert.ok(dia.includes('lv-'+especie));
assert.ok(cartasDelCielo.some(c=>c.id==='eclipse'));
assert.ok(cartasDelCielo.some(c=>c.id==='cometa'));
const noche=paraje({...deDia,dia:'2026-12-14',hora:21});
assert.equal(noche.meteoros,'Gemínidas');
assert.match(panorama(noche),/lv-fugaz/);
console.log('269–274, 247 y 251 · encuadres, arquitectura, canasta, lluvia, cielo, hábitats y distancias');
