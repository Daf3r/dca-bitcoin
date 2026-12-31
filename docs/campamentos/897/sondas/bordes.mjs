// Aísla los tres usos de --pe-top. Estilos reales y estructura mínima sin datos del libro.
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const raiz=new URL('../../../../',import.meta.url);
const {chromium}=createRequire(new URL('tests/package.json',raiz))('playwright');
const css=await readFile(new URL('app/static/styles.css',raiz),'utf8');
assert.equal(css.match(/var\(--pe-top\b/g)?.length,3,'Ha cambiado el uso de --pe-top. Revisar la prueba');
const ventanas=[[320,680],[390,844],[430,932],[768,1024],[1099,559],[1099,560],[1099,720],
  [1100,559],[1100,560],[1101,560],[1280,720],[1536,864],[1920,1080]];
const b=await chromium.launch();
try{
  const p=await b.newPage({reducedMotion:'reduce'});
  const red=[],fallos=[];
  p.on('request',r=>{if(/^https?:/.test(r.url()))red.push(r.method())});
  p.on('pageerror',e=>fallos.push(e.name));
  await p.context().setOffline(true);
  await p.setContent(`<!doctype html><html lang="es"><meta charset="utf-8">
    <body><button type="button" class="minicab" id="minicab">Volver</button>
    <div class="cuerpo"><div class="barra" id="barra"><nav class="pestanas" id="pestanas">
    <button aria-current="true">Inicio</button><button>Libro</button></nav></div></div>
    <div style="height:170vh"></div><a id="objetivo" href="#objetivo">Destino</a>
    <div style="height:160vh"></div></body></html>`);
  await p.addStyleTag({content:css});
  await p.addStyleTag({content:'*,::before,::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}'});
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  let estados=0,actua=0,control=0,teclas=0;
  for(const [width,height]of ventanas){
    await p.setViewportSize({width,height});
    const datos=await p.evaluate(()=>{
      const html=document.documentElement;
      const candidatas=[...document.styleSheets[0].cssRules].filter(q=>q.conditionText==='(min-width: 1100px)')
        .flatMap(q=>[...q.cssRules]).filter(q=>q.selectorText==='html[data-minicab]'&&q.style.getPropertyValue('--pe-top'));
      if(candidatas.length!==1)throw Error('Cambió la regla de escritorio');
      const r=candidatas[0],original=r.selectorText;
      const activo=matchMedia('(min-width: 1100px) and (min-height: 560px)').matches;
      const propuesta=activo?'html[data-minicab]:is([data-tv],:not([data-pestanas]))':original;
      const mide=selector=>{
        r.selectorText=selector;
        const ver=id=>{
          const e=document.getElementById(id),s=getComputedStyle(e),t=e.getBoundingClientRect();
          return [s.display,s.position,s.top,t.top,t.bottom,t.left,t.width];
        };
        const meta=document.getElementById('objetivo');
        window.scrollTo(0,0);
        meta.focus({preventScroll:true});
        meta.scrollIntoView({block:'start',behavior:'instant'});
        const s=getComputedStyle(html);
        return {variable:s.getPropertyValue('--pe-top'),uso:[s.scrollPaddingTop,s.scrollPaddingBottom,scrollY,
          document.activeElement===meta,ver('minicab'),ver('barra'),ver('pestanas'),ver('objetivo')]};
      };
      const iguales=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
      let total=0,cambios=0,negativo=0;
      for(const letra of ['normal','grande','muy-grande']){
        html.dataset.letra=letra;
        for(const menu of [false,true])for(const tv of [false,true])for(const mini of [false,true]){
          html.toggleAttribute('data-pestanas',menu);
          html.toggleAttribute('data-tv',tv);
          html.toggleAttribute('data-minicab',mini);
          const a=mide(original),b=mide(propuesta),c=mide(original);
          if(!iguales(a.uso,b.uso)||!iguales(a,c))throw Error('Hay un cambio de posición, foco o retorno');
          const cambia=a.variable!==b.variable;
          if(cambia!==(activo&&menu&&!tv&&mini))throw Error('El alcance de la regla es diferente');
          if(activo&&menu&&tv&&mini){
            // Control negativo: eliminar también la regla de tele debe tener consecuencias.
            const mal=mide('html[data-minicab]:not([data-pestanas])');
            if(!iguales(mal.uso,a.uso))negativo++;
            r.selectorText=original;
          }
          total++;cambios+=Number(cambia);
        }
      }
      html.removeAttribute('data-tv');html.setAttribute('data-pestanas','');html.setAttribute('data-minicab','');
      window.estilo897=t=>{r.selectorText=t?propuesta:original;};
      return {total,cambios,negativo,activo};
    });
    estados+=datos.total;actua+=datos.cambios;control+=datos.negativo;
    if(datos.activo){
      const lecturas=[];
      for(const estado of [false,true,false]){
        await p.evaluate(t=>{
          window.estilo897(t);window.scrollTo(0,0);
          document.querySelector('#pestanas button:last-child').focus({preventScroll:true});
        },estado);
        await p.keyboard.press('Tab');
        const lectura=await p.evaluate(()=>[document.activeElement.id,scrollY,document.activeElement.getBoundingClientRect().top]);
        assert.equal(lectura[0],'objetivo');
        lecturas.push(lectura);
      }
      assert.deepEqual(lecturas[0],lecturas[1]);
      assert.deepEqual(lecturas[0],lecturas[2]);
      teclas++;
    }
  }
  assert(actua>0 && control===actua && teclas*3===actua);
  assert.deepEqual(red,[]);assert.deepEqual(fallos,[]);
  console.log(JSON.stringify({version:b.version(),ventanas:ventanas.length,estados,actua,control,teclas}));
}finally{await b.close()}
