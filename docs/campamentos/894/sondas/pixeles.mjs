// node docs/campamentos/894/sondas/pixeles.mjs valle pc
// Las capturas opcionales contienen sólo el paisaje ficticio. Los números van por stdout.
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {join,resolve} from 'node:path';
import {mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {fabrica} from './generar.mjs';
import {censo} from './materiales.mjs';
import {preparar,contrasta} from './cuadro.mjs';
import {pintura} from './pintura.mjs';
import {contrastes} from './contrastes.mjs';
import {cortes} from './cortes.mjs';
import {recursos} from '../../896/sondas/recursos.mjs';

const raiz=fileURLToPath(new URL('../../../../',import.meta.url));
const {chromium}=createRequire(raiz+'tests/package.json')('playwright');
const mapa=process.argv[2] || 'valle', pantalla=process.argv[3] || 'pc';
assert(['pc','telefono'].includes(pantalla));
const ligero=pantalla==='telefono', an=Number(process.env.ANCHO || (ligero?390:640)), al=Number(process.env.ALTO || (ligero?844:360));
const destino=process.env.FOTOS && resolve(process.env.FOTOS);
const aisla=process.env.AISLA_894==='1';
const climas=(process.env.CLIMAS||'seco,lluvia,noche').split(',');
assert(climas.every(k=>['seco','lluvia','noche'].includes(k)));
assert([an,al].every(n=>Number.isInteger(n) && n>=100 && n<=4096));
const escribe=q=>console.log(JSON.stringify({mapa,pantalla,...q}));
if (destino) {
  assert(!destino.startsWith(raiz),'Guarda las imágenes fuera del repositorio');
  await mkdir(destino,{recursive:true});
}
const base=process.env.VILLA_894?resolve(process.env.VILLA_894):raiz;
if(destino)assert(!destino.startsWith(base),'Guarda las imágenes fuera del árbol de comparación');
const {biblioteca,motores,hilo}=await fabrica(mapa,[cortes],base);
assert.equal(motores.length,1);
const b=await chromium.launch({args:['--disable-gpu-watchdog','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
try {
  const p=await b.newPage({viewport:{width:an,height:al},deviceScaleFactor:1,hasTouch:ligero,isMobile:ligero});
  const fallos=[];
  p.on('pageerror',e=>fallos.push(e.name));
  p.on('request',q=>{if(q.url().startsWith('http'))fallos.push('Petición de red');});
  p.on('console',m=>{if (['warning','error'].includes(m.type())) console.error(m.type(),m.text().slice(0,180));});
  await p.context().setOffline(true);
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><body></body>');
  await p.evaluate(recursos);
  await p.addScriptTag({content:biblioteca.text+'\nwindow.mundo='+motores[0]+';window.hilo='+JSON.stringify(hilo)+';window.censo='+censo.toString()+';window.pintura='+pintura.toString()+';'});
  const equipo=await p.evaluate(preparar,{an,al,ligero});
  escribe({fase:'pantalla',navegador:b.version(),...equipo});
  if(process.env.SOMBRA!=='0') for (const clima of climas) {
    const {pruebas,fotos,control}=await p.evaluate(contrasta,{clima,aisla,capturas:!!destino});
    const huellas={};
    for (const [k,codigo] of Object.entries(fotos)) {
      const png=Buffer.from(codigo,'base64');
      huellas[k]=createHash('sha256').update(png).digest('hex');
      await writeFile(join(destino,[mapa,pantalla,clima,k].join('-')+'.png'),png);
    }
    escribe({fase:'sombra',clima,pruebas,huellas,...(aisla?{control}:{})});
    if(aisla) {
      assert.equal(control.length,8);
      assert(control.every(q=>q.distintos===0),'La imagen cambió sin intervención');
      const huella=({ids,llamadas,triangulos})=>({ids,llamadas,triangulos});
      for(const q of pruebas.slice(1))assert.deepEqual(huella(q),huella(pruebas[0]),'La caché sigue cambiando');
    }
    assert(pruebas.every(q=>q.distintos===0),'Cambió la imagen al probar R8');
    const [a,c,d,v]=pruebas;
    assert.deepEqual([a.bytes-c.bytes,a.bytes-d.bytes,a.bytes-v.bytes],
      [3*equipo.sombra**2,6*equipo.sombra**2,0],'Hay que revisar la reserva efectiva');
  }
  if (process.env.COLOR!=='0') for (const clima of climas) {
    const q=await p.evaluate(pintura,clima);
    escribe(q);
    assert.equal(Object.values(q.totales).reduce((n,p)=>n+p.ll,0),q.info.calls);
    assert(q.totales.principal && q.superficie.find(z=>z.paso==='principal').unicos>0);
    for(const s of q.superficie) {
      const l=q.registros.filter(z=>z.paso===s.paso);
      assert.equal(l.reduce((n,u)=>n+u.cambios,0),s.cambios);
      assert.equal(Object.values(s.histograma).reduce((n,u)=>n+u,0),s.an*s.al);
    }
    const z=await p.evaluate(contrastes,clima);
    escribe(z);
    assert.equal(z.control,0,'La imagen de control cambió en la vuelta');
    assert.deepEqual(z.a,z.vuelta);
  }
  await p.evaluate(()=>sala.cierra());
  assert.deepEqual(fallos,[]);
  escribe({fase:'fin'});
} finally {await b.close();}
