import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {servidor,pagina} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try {
  const {p,abrir,cerrar}=await pagina(b,s.url,{width:430,height:873,escala:2,muestra:true,dia:'2026-12-14',hora:6+10/60,tema:'oscuro'});
  await abrir();
  const pista=p.locator('#montana > .v-paseantes');
  await pista.waitFor({timeout:7000});
  const diaInicial=await p.evaluate(()=>document.querySelector('#montana').getBoundingClientRect().top);
  if(process.env.CAPTURAS)await mkdir(process.env.CAPTURAS,{recursive:true});
  const casos=[
    ['12-14',6+10/60,'adviento','pan'],['12-16',19,'posada','farol'],['12-23',19,'posada','farol'],
    ['12-24',12,'tamales','tamales'],['12-24',19,'cena','tamales'],['12-24',22,'misa','farol'],
    ['12-24',23.95,'abrazo','farol'],['12-25',10,'regalos','tren'],['12-25',14.5,'juegos','tren'],
    ['12-31',23.99,'cuenta','farol'],['01-01',0,'nuevo','farol'],['01-01',6,'alba','pan'],
    ['01-06',10,'reyes','tren'],['01-07',9,'','fruta'],
  ];
  const errores=[];
  p.on('pageerror',e=>errores.push(String(e)));
  for(const [md,h,evento,puesto] of casos){
    const dia=(md[0]==='1'?'2026-':'2027-')+md;
    // Simulamos que transcurre el día salvadoreño, sin pulsar un control.
    await p.evaluate(({dia,h})=>{
      localStorage.setItem('libro.dia',dia);
      window.libroCielo.fijarHora(h);
      window.dispatchEvent(new Event('libro:dia'));
    },{dia,h});
    await p.waitForFunction(([evento,puesto])=>{
      const el=document.querySelector('#montana > .v-paseantes');
      return el&&el.dataset.relato===evento&&el.dataset.puesto===puesto;
    },[evento,puesto],{timeout:4300}).catch(async e=>{
      throw new Error([md,h,evento,puesto,await pista.evaluate(el=>JSON.stringify(el.dataset)),e].join(' '));
    });
    if(md==='12-14')assert.equal(await pista.getAttribute('data-adorno'),'estrella');
    assert.equal(await pista.evaluate(e=>e.hasAttribute('data-hornada')),puesto==='pan','Alba aparece a su hora en el resumen');
    await p.waitForFunction(t=>{
      const sello=document.querySelector('#montana .v-pueblo .v-tiendita');
      return sello?.getAttribute('href')?.endsWith('#tienda-'+t)&&sello.getBBox().width>0;
    },puesto,{timeout:6000});
    if(process.env.CAPTURAS){
      await p.waitForTimeout(660);
      const y=await p.evaluate(()=>parseFloat(document.getElementById('montana').style.getPropertyValue('--v-suelo')));
      await p.screenshot({path:process.env.CAPTURAS+'/312-'+md+'-'+(evento||'diario')+'.png',
        clip:{x:0,y:Math.round(diaInicial+y-139),width:316,height:180}});
    }
    assert.equal(await p.locator('dialog[open]').count(),0);
    assert.equal(await pista.count(),1);
    const tienda=await p.locator('#montana .v-pueblo .v-tiendita').evaluate(el=>[
      !!(el.compareDocumentPosition(el.parentNode.querySelector('.v-vecinos'))&Node.DOCUMENT_POSITION_FOLLOWING),
      el.getAttribute('href').split('#').at(-1),el.getBBox().width>0,
    ]);
    assert.deepEqual(tienda,[true,'tienda-'+puesto,true],'toldo en la pared, detrás de la gente');
    console.log('312',md,evento,puesto);
  }
  assert.deepEqual(errores,[]);
  await cerrar();
} finally {await b.close();s.parar();}
