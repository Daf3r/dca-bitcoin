import assert from 'node:assert/strict';
import {luzCompartida} from '../app/static/reloj-tv.js';

// Solo cuenta la vigencia de la visita. Dos móviles pueden estar en
// otros husos horarios, abrir con retraso y tener distintos relojes.
for(let i=0;i<86400;i++){
  const t=86400000-i*1000;
  const h=luzCompartida(t);
  assert.ok(h>=17&&h<=19.5);
  assert.ok(Math.abs(luzCompartida(t+240000)-h)<1e-8);
  assert.ok(Math.abs(h-luzCompartida(t-1000))<.17);
}
assert.equal(luzCompartida(86400000),17);
assert.equal(luzCompartida(86400000-210000),19.5);
assert.ok(luzCompartida(86400000-73000)<luzCompartida(86400000-193000));
assert.ok(luzCompartida(86400000-225000)>luzCompartida(86400000-239000));
console.log('304 · El cielo sigue 360 ocasos completos con el reloj de la invitación');
