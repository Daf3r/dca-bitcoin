// El SVG definitivo y el lienzo tienen que convivir en Resumen.
// Se usan datos de demostración y el reloj público de la app.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {servidor,pagina} from './segunda_base.mjs';

// Distancia en pantalla al trazo que ve el usuario. En escritorio el
// tablón está a la derecha de la calle. En vertical queda sobre las tejas.
async function revisarTablon(p){
  const cartel=p.locator('#m-retrato');
  assert.ok(await cartel.isVisible(),'conservar el tablón en la loma');
  const espacio=await cartel.evaluate(el=>{
    const r=el.getBoundingClientRect(),s=document.querySelector('#m-sendero');
    const libre=[...document.querySelectorAll('#montana .v-pueblo .v-techo-l')].every(teja=>{
      const t=teja.getBoundingClientRect();
      return r.left>=t.right||r.right<=t.left||r.bottom+1<=t.top;
    });
    const m=s.getScreenCTM(),total=s.getTotalLength();
    let distancia=Infinity;
    for(let i=0;i<=total;i+=2){
      const punto=s.getPointAtLength(i);
      const {x,y}=new DOMPoint(punto.x,punto.y).matrixTransform(m);
      distancia=Math.min(distancia,Math.hypot(Math.max(0,r.left-x,x-r.right),Math.max(0,r.top-y,y-r.bottom)));
    }
    const fauna=document.querySelector('#m-fauna').getBoundingClientRect();
    const agua=document.querySelector('#m-agua').getBoundingClientRect();
    const aparte=(a,b)=>a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom;
    const accesos=aparte(r,fauna)&&aparte(r,agua)&&aparte(fauna,agua);
    return {libre,distancia,accesos,ancho:r.width,alto:r.height};
  });
  assert.ok(espacio.libre&&espacio.distancia>=16,'el tablón deja libres las tejas y el sendero');
  assert.ok(espacio.accesos,'tres zonas de toque independientes junto al lago');
  assert.ok(espacio.ancho>=68&&espacio.alto>=48,'espacio para tocar el tablón');
}

const s=await servidor('portafolio'),b=await chromium.launch();
try{
  for(const [width,height,regalo] of [[1440,900],[1360,768],[1120,880],[320,568],[430,873],[390,844,true]]){
    const pc=width>1000,posada=width===1120;
    const dia=posada?'2026-12-18':pc?'2026-03-10':regalo?'2026-12-25':'2026-12-15';
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height,escala:1,dia,hora:posada?19:pc?8.05:regalo?9:15,muestra:true,tema:'oscuro'});
    const errores=[];
    p.on('pageerror',e=>errores.push(e.message));
    try{
      await abrir('/?motor=svg');
      const selector='#montana > canvas.v-paseantes[data-escena]';
      const escena=p.locator(selector);
      await escena.waitFor();
      assert.equal(await escena.count(),1);
      assert.equal(await p.locator('dialog[open]').count(),0);
      // A las ocho la estampa cede el sitio a tres capas pequeñas.
      // Comprobar el giro completo, incluida la respuesta de los pollitos.
      const corral=p.locator('#montana .v-gallina');
      await p.waitForFunction(()=>document.querySelector('#montana .v-gallina')?.getBBox().width>0);
      const patio=await corral.evaluate(async (g,manana)=>{
        const farol=g.closest('.v-pueblo').querySelector('.v-farol-poste').getBoundingClientRect();
        const fija=g.getBoundingClientRect();
        if(fija.top<=farol.bottom)return 'las aves cruzan el farol';
        if(!manana)return getComputedStyle(g).visibility==='visible'?'':'falta la estampa';
        const aves=[...document.querySelectorAll('#montana .v-capa-gallina')];
        const ciclos=aves.map(a=>a.getAnimations().find(e=>e.animationName==='gallina-pica'));
        if(ciclos.length!==3||ciclos.some(c=>!c))return 'faltan aves en el turno de la mañana';
        if(getComputedStyle(g).visibility!=='hidden')return 'se duplican las aves';
        await Promise.all(ciclos.map(c=>c.ready));
        for(const c of ciclos)c.pause();
        try{
          for(let t=0;t<100;t+=2){
            for(const c of ciclos)c.currentTime=c.effect.getTiming().duration*t/100;
            const piezas=aves.map(a=>a.querySelector('use').getBoundingClientRect());
            if(piezas.some(a=>a.width<=0||a.top<=farol.bottom))return 'ave oculta o bajo el poste';
            if(piezas.some((a,j)=>j&&a.left<=piezas[j-1].right))return 'se juntan los picos al '+t+' %';
          }
          return '';
        }finally{for(const c of ciclos)c.play();}
      },pc&&!posada);
      assert.equal(patio,'',width+' px · '+patio);
      if(!pc||posada){
        // La lona se coloca al abrir cada tienda. Sus cintas deben
        // quedar por encima del toldo, también en las casas más bajas.
        await p.waitForFunction(()=>document.querySelector('#montana .v-tiendita')?.getBBox().width>0);
        const despejado=await p.locator('#montana .v-tiendita').evaluate(tienda=>{
          const r=tienda.getBoundingClientRect();
          const luces=[...tienda.parentElement.querySelectorAll('.v-navidad.v-foco')];
          const local=luces[0].getScreenCTM().inverse();
          for(let j=1;j<10;j++)for(let i=-1;i<=10;i++){
            const punto=new DOMPoint(r.x+j*r.width/10,r.y+i*.2).matrixTransform(local);
            if(luces.some(l=>l.isPointInFill(punto)))return false;
          }
          return true;
        });
        assert.ok(despejado,`${width} px · guirnalda por encima del toldo`);
      }
      // Las puertas quedan sobre los faroles y las chimeneas, incluso
      // cuando se retira el nacimiento. Las sombras parten del mismo suelo.
      const terraza=await p.locator('#montana .v-pueblo').evaluate(g=>{
        const puertas=g.querySelector('.v-teja-atras + .v-puerta');
        const base=puertas.getBoundingClientRect().bottom;
        const margen=sel=>g.querySelector(sel).getBoundingClientRect().top-base;
        const b=puertas.getBBox(),origen=parseFloat(getComputedStyle(g).getPropertyValue('--v-suelo-atras'));
        return {farol:margen('.v-farol-lampara'),chimenea:margen('.v-chimenea'),desfase:Math.abs(origen-b.y-b.height)};
      });
      assert.ok(terraza.farol>0,`${width} px · margen del farol bajo la terraza ${terraza.farol}`);
      assert.ok(terraza.chimenea>0,`${width} px · chimenea bajo la terraza ${terraza.chimenea}`);
      assert.ok(terraza.desfase<.2,`${width} px · sombra al pie de las puertas ${terraza.desfase}`);
      if(width!==320)await revisarTablon(p);
      if(pc){
        const aire=await p.locator('#montana').evaluate(g=>{
          const copa=g.querySelector('.v-arbol .v-ar-copa').getBoundingClientRect();
          const tejas=g.querySelector('.v-pueblo .v-teja:not(.v-teja-atras)').getBoundingClientRect();
          return copa.left-tejas.right;
        });
        assert.ok(aire>0,`${width} px · espacio entre la última casa y el conacaste ${aire}`);
      }
      if(pc&&!posada){
        await p.waitForSelector('#montana > .v-paseantes[data-escena="familia"][data-actividad="pesca"]');
        const libre=await p.locator('#montana .lago').evaluate(lago=>{
          const cx=Number(lago.dataset.gz)/2;
          const rio=lago.querySelector('.desague');
          const rx=lago.querySelector('.lago-agua').getBBox().width/2;
          const longitud=rio.getTotalLength();
          let libre=Infinity;
          // El claro de la pareja incluye la cubeta a su derecha.
          for(let l=0;l<=longitud;l++)libre=Math.min(libre,Math.abs(rio.getPointAtLength(l).x-cx)/rx);
          return libre;
        });
        assert.ok(libre>.71,`${width} px · el cauce cruza el puesto de pesca (${libre.toFixed(2)})`);
      }else{
        for(const id of ['pan','aula']){
          assert.equal(await p.locator(`#montana .v-portada[href$="#portada-${id}"]`).count(),1,'conservar '+id);
        }
        await p.waitForFunction(()=>[...document.querySelectorAll('#montana .v-portada')].every(u=>u.getBBox().width>0));
        const fachada=await p.locator('#montana .v-pueblo').evaluate(g=>{
          const caja=sel=>g.querySelector(sel).getBoundingClientRect();
          const tejado=[...g.querySelectorAll('.v-techo-l')].at(-1);
          const portal=Math.max(...['.v-belen-horcon','.v-belen-figuras','.v-belen-techo'].map(s=>caja(s).right));
          const dentro=[...g.querySelectorAll('.v-portada')].every(v=>{
            const b=v.getBBox(),m=tejado.getScreenCTM().inverse().multiply(v.getScreenCTM());
            return [b.x,b.x+b.width].every(x=>[b.y,b.y+b.height].every(y=>
              tejado.isPointInFill(new DOMPoint(x,y).matrixTransform(m))));
          });
          // El relleno de tejas también colorea macetas de la iglesia.
          // La cubierta personalizable delimita solo la primera casa.
          return {dentro,libre:portal<Math.min(caja('.v-hogar-cubierta').left,caja('.v-hogar').left)};
        });
        assert.deepEqual(fachada,{dentro:true,libre:true},width+' px · placas sobre las tejas y nacimiento a su lado');
        const orden=await escena.evaluate(el=>getComputedStyle(el).zIndex);
        assert.ok(Number(orden)>0,'los zapatos se ven delante del fundido del paisaje');
      }
      if(regalo){
        assert.equal(await escena.getAttribute('data-relato'),'regalos');
        // Un error al abrir la caja dejaba el primer fotograma fijo.
        const antes=await escena.evaluate(el=>el.toDataURL());
        await p.waitForFunction(([selector,anterior])=>{
          const actual=document.querySelector(selector);
          return actual?.dataset.relato==='regalos'&&actual.toDataURL()!==anterior;
        },[selector,antes],{timeout:8000,polling:180});
      }
      assert.deepEqual(errores,[]);
      console.log('332 · Pueblo a la vista desde Resumen',width);
    }finally{await cerrar();}
  }
  // Sin el portal, el tablón desaparecía del teléfono. En pantalla
  // ancha y baja hay que compartir la franja con la fauna.
  for(const [width,height] of [[390,844],[1680,705]]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{
      width,height,muestra:true,dia:'2026-03-02',hora:10,tema:'claro',
    });
    try{
      await abrir('/?motor=svg');
      await p.waitForSelector('#montana .v-chimenea');
      await revisarTablon(p);
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar();}
