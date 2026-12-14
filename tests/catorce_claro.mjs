import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {servidor,pagina} from './segunda_base.mjs';
import {figuraFauna,paraje,especies} from '../app/static/arte-fauna.js';

const visitantes=[
  ['venado',3,'otea'],['ardilla',7,'bellota'],['torogoz',8,'pendulo'],['conejo',16,'brinco'],
  ['buho',21,'escucha'],['gallina',5,'pica'],['rana',18,'canta'],['cusuco',1,'escarba'],
  ['abeja',9,'ala'],['colibri',6,'ala'],['mariposa',10,'ala'],['bandada',13,'ala'],
  ['luciernagas',19,'luz'],['gato',12,'cola'],['perro',11,'cola'],
];
assert.equal(visitantes.length,Object.keys(especies).length);
for(const [id,,gesto] of visitantes){
  const animal=figuraFauna(id);
  assert.ok(animal.includes('fa-'+gesto),'movimiento de '+id);
  assert.ok(!animal.includes(' id=')&&!animal.includes('style='),'las siluetas se reutilizan en el cuaderno');
  for(const epoca of ['seca','lluviosa'])assert.ok(paraje(id,false,epoca).includes('fa-'+gesto));
}
const s=await servidor('portafolio'),b=await chromium.launch();
try{
  const {p,abrir,cerrar}=await pagina(b,s.url,{width:430,height:873,escala:3,dia:'2026-03-10',hora:8,
    muestra:true,tema:'oscuro',config:{delDia:'2026-03-10'}});
  const errores=[];
  p.on('pageerror',e=>errores.push(e.message));
  await abrir();
  const claro=p.locator('#m-fauna');
  let movimientos=0;
  for(const [id,hora,gesto] of visitantes){
    await p.evaluate(h=>window.libroCielo.fijarHora(h+.15),hora);
    await p.waitForSelector('#m-fauna[data-visita='+id+'] .fa-'+gesto,{timeout:5000});
    assert.ok((await claro.getAttribute('aria-label')).startsWith(especies[id][0]));
    const info=await claro.evaluate(el=>{
      const svg=el.querySelector('svg svg');
      const box=svg.getBBox();
      return {x:box.x,y:box.y,ancho:box.width,alto:box.height,
        minimo:el.hasAttribute('data-anima')&&!document.documentElement.hasAttribute('data-ligero'),
        activas:el.getAnimations({subtree:true}).map(a=>a.animationName)};
    });
    assert.ok(info.x>=-2&&info.y>=-7&&info.x+info.ancho<=82&&info.y+info.alto<=66,
      id+' se dibuja dentro de su encuadre '+JSON.stringify(info));
    if(info.minimo&&!['ala','cola','oreja'].includes(gesto)){
      assert.ok(info.activas.includes('fa-'+gesto),id+' responde al turno sin pulsar');
      movimientos++;
    }
    if(process.env.CAPTURAS)await claro.screenshot({path:process.env.CAPTURAS+'/322-'+id+'.png'});
    assert.equal(await p.locator('dialog[open]').count(),0);
  }
  assert.ok(movimientos>0,'el claro tiene movimiento cuando queda espacio');
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.deepEqual(await claro.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==='running').map(a=>a.animationName)),[]);
  assert.ok(await claro.locator('.fa-cola').isVisible());
  assert.deepEqual(errores,[]);
  await cerrar();
  console.log('322 · La fauna de la orilla sale a su hora y respeta el descanso');
}finally{await b.close();s.parar();}
