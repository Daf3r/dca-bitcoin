// La portada respira por sí sola. Solo se hacen peticiones públicas.
// Los campos siguen disponibles mientras se construye la montaña.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {servidor} from './segunda_base.mjs';
import {mkdir} from 'node:fs/promises';

const s=await servidor('portafolio'),b=await chromium.launch();
const capturas=process.env.CAPTURAS;
if(capturas)await mkdir(capturas,{recursive:true});
try{
 for(const [hora,dia,reducido] of [[9,'2026-12-14',false],[19,'2027-03-18',true]]){
  const ctx=await b.newContext({viewport:{width:390,height:844},reducedMotion:reducido?'reduce':'no-preference'});
  const p=await ctx.newPage(),errores=[];
  p.setDefaultTimeout(30000);
  p.on('pageerror',e=>errores.push(e.message));
  p.on('request',r=>{
    const u=new URL(r.url());
    if((/^https?:$/.test(u.protocol)&&u.origin!==s.url)||(/^\/api\//.test(u.pathname)&&u.pathname!=='/api/estado'))errores.push(u.pathname);
  });
  await p.addInitScript(({hora,dia})=>{
    localStorage.setItem('libro.hora',hora);
    localStorage.setItem('libro.dia',dia);
    localStorage.setItem('libro.tema',hora<18?'claro':'oscuro');
    localStorage.setItem('libro.efectos','todos');
  },{hora,dia});
  let liberar;
  const paso=new Promise(resolve=>{liberar=resolve});
  await p.route('**/montana.js*',async ruta=>{await paso;await ruta.continue();},{times:1});
  await p.goto(s.url+'/login',{waitUntil:'commit'});
  const usuario=p.locator('#l-usuario');
  try{
    await usuario.waitFor();
    assert.ok(await usuario.isEditable());
    await usuario.fill('visitante');
    assert.ok(await usuario.evaluate(e=>document.activeElement===e));
  }finally{liberar();}
  await p.waitForSelector('#montana #m-sendero',{state:'attached'});
  assert.equal(await usuario.inputValue(),'visitante');
  await usuario.fill('');
  await usuario.blur();
  await p.evaluate(()=>document.fonts.ready);
  for(const [width,height] of [[390,844],[390,664],[320,640],[360,780],[430,873],[768,1024],[900,887],[844,390],[1360,900],[1920,1080]]){
    // Al enfocar la clave en una pantalla corta el navegador acerca el
    // formulario. Para medir la siguiente portada se vuelve a su inicio.
    await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await p.setViewportSize({width,height});
    await p.waitForFunction(()=>{
      const m=document.getElementById('montana'), v=m.querySelector(':scope > svg[role=img]')?.viewBox.baseVal;
      return v&&Math.abs(v.width-m.clientWidth)<1.1&&Math.abs(v.height-m.clientHeight)<3.1;
    });
    await p.waitForTimeout(230);
    const info=await p.evaluate(()=>{
      const caja=s=>document.querySelector(s).getBoundingClientRect();
      const logo=caja('.pag-login .marca'),correo=document.getElementById('l-correo'),b=correo?.getBoundingClientRect();
      const fig=document.querySelector('.lago-agua').getBBox();
      const salida=document.getElementById('m-sendero').getPointAtLength(0);
      const via=document.querySelector('.via-ferrea');
      const viaEn=via?.transform.baseVal.getItem(0).matrix.f;
      const tren=via&&caja('#montana').y+viaEn-25*via.transform.baseVal.getItem(1).matrix.a;
      const choque=(a,b)=>a&&b&&a.width&&b.width&&a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y;
      const panel=caja('.login-caja');
      return {
        marca:!!(b?.width&&choque(logo,b)), panel:!!(b?.width&&choque(panel,b)),ancho:document.documentElement.scrollWidth,
        correo:!!b?.width, activo:!!correo?.getAnimations({subtree:true}).length,
        lago:Math.round(fig.y+fig.height/2-salida.y), zona:Math.round(caja('#montana').height),
        encima:!!(tren&&b?.height&&b.bottom>tren), fin:b&&[logo.bottom,b.top,b.bottom,tren].map(Math.round),
      };
    });
    const id=width+'×'+height;
    if(width===900||width===320||height===664) {
      const plaza=await p.evaluate(()=>{
        const torre=document.querySelector('.v-pueblo .v-ig-torre')?.getBoundingClientRect();
        const calle=document.querySelector('.v-pueblo .v-calle').getBoundingClientRect();
        const caja=document.querySelector('.pag-login .login').getBoundingClientRect();
        const cima=document.getElementById('m-sendero').getBoundingClientRect();
        return {ancho:Math.round(calle.width),inicio:Math.round(torre?.x),cima:Math.round(cima.top),libre:Math.round(caja.top-calle.y)};
      });
      assert.ok(plaza.ancho>width*.45&&plaza.libre>=14,'el pueblo ocupa la franja y queda a la vista '+id+' '+JSON.stringify(plaza));
      if(width<400)assert.ok(plaza.inicio<width*.17,'la iglesia deja sitio a la plaza '+id+' '+JSON.stringify(plaza));
      assert.ok(plaza.cima>29,'queda cielo por encima de la cumbre '+id+' '+JSON.stringify(plaza));
    }
    if(capturas)await p.screenshot({type:'jpeg',quality:91,path:`${capturas}/298-${hora}-${width}.jpg`});
    assert.ok(info.ancho<=width+1&&!info.panel&&!info.marca&&!info.encima,'el vuelo respeta la portada '+id+' '+JSON.stringify(info));
    if(width<=900&&height>520)assert.ok(info.lago>16,'la laguna está dentro del llano en '+id+' '+JSON.stringify(info));
    if(height>=800){
      assert.ok(info.correo,'aparece el correo en '+id);
      assert.equal(info.activo,!reducido,'movimiento de la portada en '+id);
    }
    if(width===390){
      const clave=p.locator('input[autocomplete="current-password"]');
      await clave.focus();
      assert.ok(await clave.evaluate(e=>e===document.activeElement));
      await clave.blur();
    }
    assert.equal(await p.locator('#montana :is(#m-bosque,.m-bandera)').count(),0,'sin información del libro');
    console.log('298',id,hora,info.lago,info.correo?'vuelo':'vista corta');
  }
  assert.deepEqual(errores,[]);
  await ctx.close();
 }
}finally{await b.close();s.parar();}
