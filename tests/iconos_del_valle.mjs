// 245 · Los iconos públicos, los recortes y la luna sin tocar un libro.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PNG} from 'pngjs';
import {chromium} from 'playwright';
import {servidor} from './segunda_base.mjs';
const leer = arch=>fs.readFileSync(new URL('../app/static/'+arch,import.meta.url));
const manifest=JSON.parse(leer('manifest.webmanifest'));
assert.deepEqual(manifest.shortcuts.map(a=>a.url),['/?ir=anotar','/?ir=historia','/?ir=red']);
const pngs=[...manifest.icons,...manifest.shortcuts.flatMap(a=>a.icons)];
assert.equal(new Set(pngs.map(i=>i.src)).size,6);
pngs.push({src:'/apple-touch-icon.png',sizes:'180x180'},{src:'/icon-insignia.png',sizes:'96x96'});
const formas=new Set();
const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const {src,sizes,purpose} of pngs) {
    const r=await fetch(s.url+src);
    assert.ok(r.ok && r.headers.get('content-type').startsWith('image/png'),src);
    const bytes=Buffer.from(await r.arrayBuffer());
    assert.ok(leer(src.slice(1)).equals(bytes));
    const {width,height,data}=PNG.sync.read(bytes);
    assert.equal(width+'x'+height,sizes);
    let opacos=0,vacios=0;
    const cara=[0,0,0];
    for(let k=0,i=0;i<data.length;i+=4,k++){
      const alfa=data[i+3],x=(k%width+.5)/width-.5,y=(Math.floor(k/width)+.5)/height-.5;
      if(alfa===255)opacos++;
      if(alfa===0)vacios++;
      // Con una máscara del 80 %, ni los ojos ni el hocico pueden perderse.
      if(purpose==='maskable' && data[i]===57 && data[i+1]===38 && data[i+2]===46) {
        assert.ok(Math.hypot(x,y)<.4,'Rasgo fuera de la zona segura');
        cara[x<-.07 ? 0 : x>.07 ? 2 : 1]++;
      }
    }
    if(src.includes('insignia')){
      assert.ok(opacos>width*height*.25 && vacios>width*height*.25);
    }else if(purpose==='maskable'||src.includes('apple')){
      assert.equal(opacos,width*height);
      if(purpose==='maskable')assert.ok(cara.every(n=>n>width*height*.003),cara);
    }else{
      assert.ok(opacos>width*height*.70 && vacios>width,src);
    }
    formas.add(data.toString('base64'));
  }
  assert.equal(formas.size,pngs.length);
  const p=await b.newPage();
  await p.goto(s.url+'/login');
  for(const tema of ['light','dark']){
    await p.emulateMedia({colorScheme:tema});
    const muestras=await p.evaluate(async()=>{
      const cv=document.createElement('canvas');cv.width=cv.height=32;
      const ctx=cv.getContext('2d',{willReadFrequently:true}), variantes=[];
      for(const estilo of ['luna','oro']) for(let n=0;n<8;n++){
        const i=new Image();i.src='/icon-'+estilo+'-'+n+'.svg';await i.decode();
        ctx.clearRect(0,0,32,32);ctx.drawImage(i,0,0,32,32);
        variantes.push(cv.toDataURL());
      }
      return new Set(variantes).size;
    });
    assert.equal(muestras,16,tema);
  }
  const rutas=await p.evaluate(async()=>{
    const {pintarFavicon}=await import('/favicon.js');
    window.libroCielo={faseLunar:()=>.501};
    const href=()=>document.querySelector('link[rel=icon]').getAttribute('href');
    pintarFavicon(99_999_999);
    const normal=href();
    pintarFavicon(100_000_000);
    const cima=href();
    document.documentElement.setAttribute('data-discreto','');
    pintarFavicon(100_000_000);
    return [normal,cima,href()];
  });
  assert.deepEqual(rutas,['/icon-luna-4.svg','/icon-oro-4.svg','/icon-luna-4.svg']);
  console.log('OK · ocho PNG públicos, dos temas, ocho fases, cumbre dorada, discreción y tres accesos distintos');
} finally {await b.close();s.parar()}
