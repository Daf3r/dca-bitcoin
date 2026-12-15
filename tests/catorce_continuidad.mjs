// Un solo teléfono. Sobrevive a cambios de geometría, de hora sin
// evento de cielo, de pestaña y al regreso desde el paseo ampliado.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {servidor,pagina} from './segunda_base.mjs';

const s=await servidor('portafolio'),b=await chromium.launch();
try{
  const dia='2026-03-10';
  const {p,abrir,cerrar}=await pagina(b,s.url,{width:430,height:873,escala:3,dia,hora:8.05,
    muestra:true,tema:'oscuro',config:{delDia:dia}});
  const errores=[];
  p.on('pageerror',e=>errores.push(e.message));
  const selector='#montana > .v-paseantes';
  const calle=p.locator(selector);
  await p.clock.install({time:new Date('2026-03-10T14:03:00Z')});
  const [arte]=await Promise.all([p.waitForRequest('**/arte-calle-viva.js*'),abrir()]);
  await p.waitForSelector(selector+'[data-escena="familia"][data-actividad="pesca"]');
  const superficie=async()=>calle.evaluate(c=>({ancho:c.clientWidth,anchoReal:c.width,area:c.width*c.height}));
  const primera=await superficie();
  assert.ok(primera.area<372000);
  const previa=await calle.elementHandle();
  // El saldo espera al fin del festejo. Si la montaña ya cambió de tamaño,
  // el aviso pendiente no debe volver a montar toda la escena.
  await p.evaluate(async()=>{
    const {ocuparEscena}=await import(document.querySelector('link[href^="/pintar.js"]').href);
    ocuparEscena(5500);
    localStorage.setItem('libro.hora','8.1');
  });
  await p.setViewportSize({width:398,height:873});
  await p.waitForFunction(el=>!el.isConnected,previa);
  await p.waitForSelector(selector+'[data-escena]');
  assert.equal(await calle.getAttribute('data-escena'),'familia','el lance prosigue al girar');
  assert.equal(await p.locator('.escena[data-pesca]').count(),1);
  // 350 · Tras el lance aún es hora de pescar. El cuento sucede en la plaza.
  await p.clock.pauseAt(new Date(await p.evaluate(()=>Date.now()+700)));
  const muelle=await superficie();
  const mismo=await calle.elementHandle();
  await p.clock.runFor(19200);
  assert.equal(await calle.getAttribute('data-actividad'),'pesca');
  assert.equal(await calle.getAttribute('data-escena'),'cuento');
  assert.equal(await p.locator('.escena[data-pesca]').count(),0);
  assert.ok(await mismo.evaluate(c=>c.isConnected),'la plaza conserva el lienzo');
  const cuento=await superficie();
  assert.ok(cuento.ancho<muelle.ancho-50,'el lago se deja de pintar al acabar el lance');
  assert.equal(cuento.anchoReal,3*cuento.ancho,'caras a resolución nativa incluso en horario de pesca');
  assert.ok(cuento.area<372000);
  await p.evaluate(()=>localStorage.setItem('libro.hora','9.1'));
  await p.clock.runFor(8100);
  assert.equal(await calle.getAttribute('data-actividad'),'mapa');
  assert.equal(await calle.getAttribute('data-escena'),'calle');
  assert.equal(await p.locator('.escena[data-pesca]').count(),0);
  const paseo=await superficie();
  assert.ok(paseo.ancho<primera.ancho-50,'al guardar la caña se dejan de repintar los juncos');
  assert.ok(paseo.area<372000);
  assert.equal(paseo.anchoReal,3*paseo.ancho,'mantener el detalle de las caras a tres píxeles por punto');
  const medidas=await p.evaluate(async url=>{
    const {telar}=await import(url);
    const ropa=telar({calle:{u:4},programa:{}},3,document.createElement('div'));
    const ctx=document.createElement('canvas').getContext('2d');
    const lienzos=new Set(),anchos=[];
    ctx.drawImage=l=>{lienzos.add(l);anchos.push(l.width);};
    function pintar(k,fase=0,tipo='guia',escala){
      ropa.pintar(ctx,{tipo,k,fase,rol:1,x:8,y:10,lado:1,luz:1,marcha:true},escala);
    }
    pintar(.5);
    pintar(1);
    pintar(.5);
    pintar(1,0,'guia',2);
    pintar(1);
    const repetido=lienzos.size;
    for(const tipo of ['guia','mameluco','chico','grande','lino','alba','docente','gato','tren','plato','libro','mapa']){
      for(let i=0;i<10;i++)pintar(1,i*Math.PI/5,tipo);
    }
    const vivos=()=>[...lienzos].filter(l=>l.width>1).reduce((n,l)=>n+l.width*l.height,0);
    const area=vivos();
    ropa.liberar();
    return {anchos:anchos.slice(0,5),repetido,area,final:vivos()};
  },arte.url());
  assert.deepEqual(medidas.anchos,[96,192,96,128,192],'el guía cambia de escala entre calle, muelle y mesa');
  assert.equal(medidas.repetido,3);
  assert.ok(medidas.area<=1250000,'los disfraces dejan de ocupar memoria al pasar el turno');
  assert.equal(medidas.final,0);
  assert.equal(await calle.count(),1);
  assert.deepEqual(errores,[]);
  await cerrar();
  console.log('326 y 350 · El lance sobrevive al giro, la plaza recupera su nitidez y las texturas se mantienen dentro del límite');
}finally{await b.close();s.parar();}
