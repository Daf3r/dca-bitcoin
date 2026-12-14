// 265–267 · Se comparte solo dentro de la prueba, con otro navegador
// sin sesión. El enlace y la clave nunca se imprimen ni se capturan.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { pagina, servidor } from './segunda_base.mjs';

async function auditoria(p,selector) {
  await p.evaluate(axe.source);
  const hallazgos=await p.locator(selector).evaluate(async el=>{
    const errores=(await axe.run(el,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations;
    const botones=[...el.querySelectorAll('button,a')].filter(b=>b.getClientRects().length);
    return {
      axe:errores.map(v=>[v.id,v.nodes.map(n=>n.target)]),
      cortes:[el,document.documentElement,...botones].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.id),
      chicos:botones.filter(e=>e.offsetHeight<44||e.offsetWidth<44).map(e=>e.id),
    };
  });
  assert.deepEqual(hallazgos,{axe:[],cortes:[],chicos:[]});
}
async function compartir(p,url,width) {
  p.setDefaultTimeout(12000);
  const abrir=async()=>{
    await p.click('#cuenta-btn');
    await p.locator('#dc-invitar-btn').press('Enter');
    await p.waitForSelector('#dc-invitar:not([hidden])');
    await p.waitForSelector('#dc-invitar:not([aria-busy=true])');
  };
  await abrir();
  await auditoria(p,'#d-cuenta');
  assert.ok(await p.isVisible('#pv-crear'));
  await p.locator('#pv-crear').press('Enter');
  await p.waitForSelector('#pv-copiar');
  await auditoria(p,'#d-cuenta');
  await p.click('#pv-copiar');
  await p.waitForFunction(()=>window.copiaPrueba);
  const link=await p.evaluate(()=>window.copiaPrueba);
  const u=new URL(link);
  assert.equal(u.origin,url);
  assert.equal(u.pathname,'/visita');
  assert.equal(u.search,'');
  assert.ok(/^#[a-zA-Z0-9_-]{43}$/.test(u.hash));
  assert.ok(await p.evaluate(()=>![localStorage,sessionStorage].some(s=>JSON.stringify(s).includes(window.copiaPrueba.split('#')[1]))));
  if(width===390) {
    await p.click('#pv-enviar');
    await p.waitForFunction(()=>window.compartidoPrueba===window.copiaPrueba);
  } else assert.equal(await p.isVisible('#pv-enviar'),false);
  if(width===320) await alternativas(p,link);
  await p.locator('#dc-volver').press('Enter');
  await p.waitForFunction(()=>document.activeElement.id==='dc-invitar-btn');
  await p.click('#dc-invitar-btn');
  await p.waitForSelector('#pv-anular');
  assert.equal(await p.isVisible('#pv-crear'),false);
  assert.equal(await p.isVisible('#pv-copiar'),false,'al salir del panel se borra la dirección');
  await p.click('#pv-anular');
  await p.waitForSelector('#pv-confirmar');
  await auditoria(p,'#d-cuenta');
  await p.locator('#pv-cancelar').press('Enter');
  await p.waitForFunction(()=>document.activeElement.id==='pv-anular');
  return link;
}
async function alternativas(p,link) {
  await p.evaluate(()=>{
    navigator.clipboard.writeText=async()=>{throw new DOMException('Permiso denegado','NotAllowedError')};
    document.execCommand=()=>{throw new DOMException('No disponible','NotSupportedError')};
  });
  await p.click('#pv-copiar');
  await p.waitForSelector('#pv-url');
  assert.equal(await p.locator('.copia-tmp').count(),0);
  assert.ok(await p.evaluate(url=>{
    const t=document.getElementById('pv-url');
    return t.value===url && t.selectionStart===0 && t.selectionEnd===url.length && t===document.activeElement;
  },link));
  await p.click('#dc-volver');
  await p.waitForSelector('#dc-invitar-btn');
  assert.ok(await p.locator('#pv-url').evaluate(t=>!t.value));
  await p.click('#dc-invitar-btn');
  await p.waitForSelector('#pv-anular');
}

async function otraPantalla(p) {
  await p.click('#cuenta-btn');
  await p.click('#dc-invitar-btn');
  await p.waitForSelector('#pv-crear');
  const gestionar=(method,id='')=>p.evaluate(async({method,id})=>{
    const r=await fetch('/api/valle/invitacion'+(id?'/'+id:''),{method,headers:{'X-Libro':'1'}});
    if(!r.ok) throw new Error('Respuesta al gestionar el pase '+r.status);
    return (await r.json()).activa?.id;
  },{method,id});
  const crear=()=>gestionar('POST');
  const viejo=await crear();
  await p.click('#pv-crear');
  await p.waitForSelector('#pv-anular');
  assert.equal(await p.isVisible('#pv-copiar'),false);
  await p.click('#pv-anular');
  await gestionar('DELETE',viejo);
  const nuevo=await crear();
  await p.click('#pv-confirmar');
  await p.waitForSelector('#pv-anular');
  assert.equal(await gestionar('GET'),nuevo);
  await gestionar('DELETE',nuevo);
  await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await p.waitForSelector('#pv-crear');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#d-cuenta',{state:'hidden'});

  // Respuesta perdida tras un alta exitosa. Una comprobación recupera el estado.
  await p.click('#cuenta-btn');
  await p.click('#dc-invitar-btn');
  await p.waitForSelector('#pv-crear');
  await p.route('**/api/valle/invitacion',async r=>{await r.fetch();await r.abort();},{times:1});
  await p.click('#pv-crear');
  await p.waitForSelector('#pv-revisar');
  await p.click('#pv-revisar');
  await p.waitForSelector('#pv-anular');
  assert.equal(await p.isVisible('#pv-copiar'),false);
  await anular(p);
}
async function anular(p) {
  await p.click('#pv-anular');
  await p.locator('#pv-confirmar').press('Enter');
  await p.waitForSelector('#pv-crear');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#d-cuenta',{state:'hidden'});
}

const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const width of [390,320,1360]) {
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:width===320?650:880,muestra:true,dia:'2026-12-13',
      tema:width===320?'claro':'oscuro',efectos:width===320?'ninguno':'todos',config:width===320?{letra:'muy-grande'}:{}});
    try {
      await p.addInitScript(simular=>{
        Object.defineProperty(navigator,'clipboard',{value:{async writeText(x){ window.copiaPrueba=x; }}});
        Object.defineProperty(navigator,'share',{value:simular?async data=>{window.compartidoPrueba=data.url}:undefined});
      },width===390);
      await abrir();
      const enlace=await compartir(p,s.url,width);
      await anular(p);
      assert.ok(enlace);
      if(width===390) await otraPantalla(p);
      console.log('265 · crear, compartir, volver y anular',width);
    } finally { await cerrar() }
  }
  const lector=await pagina(b,s.url,{lector:true,muestra:true});
  try {
    await lector.abrir();
    await lector.p.click('#cuenta-btn');
    await lector.p.waitForSelector('#dc-menu');
    assert.equal(await lector.p.isVisible('#dc-invitar-btn'),false);
  } finally {await lector.cerrar()}
  console.log('265 · la cuenta lectora no ofrece invitaciones');
} finally { await b.close();s.parar() }
