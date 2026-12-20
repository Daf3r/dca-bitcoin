// 380 · Los tres relojes del paisaje se paran juntos. Una pausa local
// no cambia la preferencia del libro ni el plazo de una invitación.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const gl = Boolean(process.env.PIXI);
const b = await chromium.launch(gl ? { args:['--enable-unsafe-swiftshader'] } : {});
const s = await servidor('portafolio');
try {
  const {p,cerrar} = await pagina(b,s.url,{width:1280,height:720,muestra:true,dia:'2026-12-14',hora:15,tema:'oscuro'});
  p.setDefaultTimeout(gl ? 65_000 : 40_000);
  await p.addInitScript(() => {
    Object.defineProperty(navigator,'hardwareConcurrency',{value:8});
    Object.defineProperty(navigator,'deviceMemory',{value:8});
    // Contar dibujos reales del pueblo y de la sierra de WebGL.
    window.cuadros = {calle:0,sierra:0};
    const ctx = CanvasRenderingContext2D.prototype, limpiar = ctx.clearRect;
    ctx.clearRect = function(...args) {
      if(this.canvas.classList?.contains('v-paseantes')) window.cuadros.calle++;
      return limpiar.apply(this,args);
    };
    if (window.WebGL2RenderingContext) {
      const gpu = WebGL2RenderingContext.prototype, dibujar = gpu.drawElements;
      gpu.drawElements = function(...args) {
        if(this.canvas.classList?.contains('sierra-gl'))window.cuadros.sierra++;
        return dibujar.apply(this,args);
      };
    }
  });
  try {
    await p.clock.install({time:new Date('2026-12-14T21:00:05Z')});
    await p.goto(s.url+'/ambiente?motor='+(gl?'pixi':'svg'),{waitUntil:'domcontentloaded'});
    const tecla = k=>p.keyboard.press(k);
    const estado = ()=>p.evaluate(()=>({
      ...window.cuadros,
      tren:document.querySelector('.via-convoy')?.getAnimations()[0]?.currentTime,
      dibujo:document.querySelector('svg.par-medio')?.style.transform
    }));
    const mando = (id,atributo='aria-pressed')=>p.getAttribute('#am-'+id,atributo);
    await p.waitForSelector('#am-prado[data-actividad]');
    await p.waitForFunction(gl=>window.cuadros.calle>1 && (gl?window.cuadros.sierra>1:document.querySelector('.via-convoy')?.getAnimations().length),gl);
    const luz=await p.textContent('#am-franja');
    await tecla('ArrowDown');
    await tecla('ArrowRight');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'am-pausa');
    assert.equal(await p.textContent('#am-franja'),luz);
    await tecla('Enter');
    assert.equal(await mando('pausa'),'true');
    // El navegador puede informar 'paused' antes de que el compositor
    // confirme el último fotograma. Esperar esa confirmación y exigir
    // que después el instante sea exactamente el mismo.
    await p.waitForFunction(()=>document.querySelector('.escena').getAnimations({subtree:true}).every(a=>
      a.effect?.target.closest('#am-mando') || (!a.pending && a.playState!=='running')));
    await p.evaluate(()=>localStorage.removeItem('libro.hora'));
    const hora=await p.textContent('#am-hora');
    const quieto=await estado();
    await p.mouse.move(48,203);
    await p.clock.fastForward(65_000);
    await p.waitForTimeout(260);
    assert.notEqual(await p.textContent('#am-hora'),hora,'el reloj de la sala sigue dando la hora');
    assert.deepEqual(await estado(),quieto,'sin cuadros bajo la pausa');
    assert.equal(await p.locator('.am-vuelo,.am-luces,.am-ondas').count(),0);
    assert.equal(await p.evaluate(()=>localStorage.getItem('libro.efectos')),'todos');
    await tecla('ArrowUp');
    await tecla('p');
    assert.equal(await mando('pausa'),'false');
    await p.waitForFunction(({gl,quieto})=>window.cuadros.calle>quieto.calle &&
      (gl?window.cuadros.sierra>quieto.sierra:document.querySelector('.via-convoy').getAnimations()[0].currentTime>quieto.tren),{gl,quieto});
    if (!gl) assert.ok((await estado()).tren-quieto.tren<10_000,'el tren no salta un minuto al reanudar');
    console.log('380 · Pausa y vuelta de la plaza y la sierra con '+(gl?'WebGL.':'SVG.'));

    const adelantar = async n=>{ for(let i=0;i<n;i++)await p.clock.fastForward(5000); };
    await adelantar(4);
    await p.waitForSelector('.am-vuelo');
    assert.equal(await p.locator('.am-ala').count(),3);
    await tecla('p');
    await adelantar(15);
    assert.equal(await p.locator('.am-vuelo').count(),1);
    assert.equal(await p.locator('.am-ondas').count(),0);
    await tecla('p');
    await adelantar(10);
    assert.equal(await p.locator('#m-laguna .am-ondas').count(),1);
    assert.equal(await p.locator('.am-vuelo').count(),0);
    await tecla('ArrowLeft');
    assert.equal(await p.textContent('#am-franja'),'Noche');
    await adelantar(12);
    assert.equal(await p.locator('.am-luces .am-bicho').count(),5);
    assert.equal(await p.locator('.am-ondas,.am-vuelo').count(),0);
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.waitForSelector('html[data-efectos="ninguno"][data-am-pausa]',{state:'attached'});
    assert.equal(await mando('pausa','aria-disabled'),'true');
    await tecla('p');
    await adelantar(14);
    assert.equal(await p.locator('.am-luces,.am-ondas,.am-vuelo,canvas.v-paseantes,.sierra-gl').count(),0);
    assert.equal(await p.evaluate(()=>localStorage.getItem('libro.efectos')),'todos');
    console.log('380 · Aves, reflejo y luciérnagas por turnos. Movimiento reducido del sistema.');

    for (const [width,height] of [[1920,1080],[1440,900],[1280,720],[1024,768],[844,390],[600,340],[540,380],[430,873],[375,667],[320,568]]) {
      await p.setViewportSize({width,height});
      await p.waitForFunction(w=>document.querySelector('#montana > svg[role="img"]')?.viewBox.baseVal.width===w,width);
      await p.mouse.move(2,2);
      await tecla('ArrowDown');
      const fallos=await p.evaluate(()=>{
        const q=s=>document.querySelector(s);
        q('#am-fecha').textContent='miércoles 23 de septiembre';
        const cajas=[q('#am-reloj').getBoundingClientRect()], errores=[];
        const choque=(a,b)=>a.left<b.right && b.left<a.right && a.top<b.bottom && b.top<a.bottom;
        for (const e of document.querySelectorAll('#am-mando :is(a,button),#am-juegos button')) {
          const r=e.getBoundingClientRect();
          if(!r.width)continue;
          if (r.width<48 || r.height<48 || r.x<0 || r.right>innerWidth || r.bottom>innerHeight || r.y<0
            || !e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
            || cajas.some(c=>choque(r,c))) errores.push(e.id||e.dataset.sitio);
          if(e.closest('#am-mando'))cajas.push(r);
        }
        return errores;
      });
      assert.deepEqual(fallos,[],width+'×'+height+' '+fallos.join(', '));
    }
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.waitForSelector('html[data-efectos="todos"]:not([data-am-pausa])',{state:'attached'});
    console.log('380 · Mando, reloj y lugares del valle de 320 a 1920 px.');
  } finally { await cerrar(); }
} finally { s.parar(); await b.close(); }
