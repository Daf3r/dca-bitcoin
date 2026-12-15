import assert from 'node:assert/strict';
import {reparto,cajaVecino} from '../app/static/arte-vecinos.js';
import {alBordeDelPueblo,cajasArbol,escalaValle} from '../app/static/arte-valle.js';
import {arbolDelPrimerDia} from '../app/static/lib.js';
import {viajePosada} from '../app/static/costumbres-calle.js';
import {coreografia,programaCalle} from '../app/static/calle-viva.js';
import {lugaresPueblo,piezasCasa,pueblo,sitiosPueblo} from '../app/static/arte-pueblo.js';

// 353 · En la terraza alternan las casas de corredor, de hastial y
// de cuatro aguas. La misma parcela y las mismas aberturas que antes.
const perfiles=new Set();
for(const sol of [-1,1])for(let i=0;i<7;i++){
  const args=[30,120,.7,i,2,sol];
  const calle=piezasCasa(...args),alta=piezasCasa(...args,null,true);
  for(const parte of ['frente','puerta','ventanas','alerosCordel','sombra'])
    assert.deepEqual(alta[parte],calle[parte],parte+' en la misma parcela');
  const [izq,der,a,b]=alta.techo;
  assert.equal(a[1],calle.techo[2][1],'misma altura bajo el sendero');
  assert.deepEqual(alta.techoS[0],a,'las dos pendientes se unen en la cumbrera');
  assert.ok((a[0]-b[0])*sol>0,'cumbrera sin invertir');
  if(alta.cuatroAguas){
    assert.equal(alta.lado.length,4,'sin punta de pared en el faldón lateral');
    assert.deepEqual(alta.techoS.at(-1),der,'el faldón cierra la esquina');
    assert.ok((b[0]-izq[0])*sol>alta.k&&(der[0]-a[0])*sol>alta.k,'los dos extremos se recogen');
    assert.equal(alta.fogon,false);
    perfiles.add('cuatro aguas');
  }else{
    assert.equal(alta.lado.length,5);
    assert.deepEqual(alta.techo,calle.techo);
    perfiles.add(alta.corredor?'corredor':'hastial');
  }
}
assert.equal(perfiles.size,3,'la terraza tiene tres perfiles distintos con el mismo espacio');
console.log('353 · 7 viviendas al sol de mañana y de tarde');

// Se leen los reflejos del SVG terminado. Sus tres vértices deben
// caber en el mismo faldón, aun al invertir la luz de la tarde.
let reflejos=0,reflejosAltos=0;
function revisarTejas(calado,techos,caso){
  const dentro=([a,b,c,d],x,y)=>{
    const t=(y-a[1])/(d[1]-a[1]);
    const izq=a[0]+t*(d[0]-a[0]),der=b[0]+t*(c[0]-b[0]);
    // El trazo relativo y la posición se redondean a una décima.
    return t>=-.01&&t<=1.01&&x>=Math.min(izq,der)-.15&&x<=Math.max(izq,der)+.15;
  };
  const luces=[...calado.matchAll(/M([-\d.]+) ([-\d.]+)l([-\d.]+) 0L([-\d.]+) ([-\d.]+)Z/g)];
  for(const trazo of luces){
    const [x,y,dx,px,py]=trazo.slice(1).map(Number);
    assert.ok(techos.some(t=>dentro(t,x,y)&&dentro(t,x+dx,y)&&dentro(t,px,py)),caso+' reflejo fuera de la teja '+trazo[0]);
  }
  return luces.length;
}

// 352 · Una puerta de la terraza quedaba detrás de la chimenea al
// desmontar el portal. Medir hasta la boca del humo, no solo la pared.
let puertasAltas=0;
function revisarTerraza(sit,casas,{pts,techo},caso){
  const {u,sol,yg,forma}=sit;
  const cimas=casas.map(q=>{
    const c=piezasCasa(q.x,yg,q.s,q.i,u,sol);
    return c.fogon?c.humo[1]:c.techo[2][1];
  });
  const frente=Math.min(...cimas);
  for(const a of sit.atras){
    const c=piezasCasa(a.x,a.y,a.s,a.i,u,sol,null,true);
    assert.ok(c.puerta[0][1]+u<=frente,caso+' puerta entera sobre los fogones');
    const cubierta=c.techo[2][1];
    assert.ok(cubierta>=techo+(forma==='esc'?30:14)-.01,caso+' deja sitio al saldo');
    const xs=[...c.techo,...c.techoS].map(p=>p[0]),desde=Math.min(...xs),hasta=Math.max(...xs);
    for(let j=1;j<pts.length;j++){
      const [x,y]=pts[j-1],[dx,dy]=[pts[j][0]-x,pts[j][1]-y];
      const n=Math.ceil(Math.hypot(dx,dy)/4);
      for(let k=0;k<=n;k++){
        const px=x+dx*k/n;
        if(px<desde||px>hasta)continue;
        assert.ok(cubierta>=y+dy*k/n+7-.01,caso+' tejado bajo el sendero');
      }
    }
    puertasAltas++;
  }
}

const encuadres=[
  ['tel',430,776,611,58],['tel',320,606,514,50],['tel',360,670,570,59],['tel',390,764,600,55],
  ['tab',768,826,670,88],['acostado',844,378,283,350],['esc',1360,768,697,412],
  ['esc',1920,940,810,560],['esc',2560,1290,1000,610],
];
let portales=0,placas=0,noches=0;
for(const [forma,W,H,by,bx] of encuadres)for(const sol of [-1,1]){
  const pts=forma==='tel'?[[55,by],[232,by-81],[120,by-191],[242,by-304]]:[];
  for(const lago of forma==='tel'?[{cx:.82*W,rx:.16*W},null]:[null]){
    const opts={W,H,forma,by,bx,pts,lago,techo:156,sol,alza:true,patio:true};
    const base=sitiosPueblo(opts);
    for(const navidad of [true,false]){
      const sit=sitiosPueblo({...opts,navidad}),lug=lugaresPueblo(sit);
      const caso=[W,sol,lago?'lago':'llano',navidad?'Navidad':'verano'].join(' ');
      const casas=sit.piezas.filter(q=>q.tipo==='casa');
      assert.equal(casas.length,base.piezas.filter(q=>q.tipo==='casa').length,caso+' conserva las viviendas');
      const escena=pueblo(sit,{tienda:lug.umbrales,aportes:8,ventanas:6});
      assert.doesNotMatch(escena,/NaN|undefined|Infinity/);
      const tejas=casas.map(q=>piezasCasa(q.x,sit.yg,q.s,q.i,sit.u,sol).techo);
      const frente=revisarTejas(escena.match(/class="v-calado" d="([^"]+)"/)[1],tejas,caso);
      assert.ok(frente>=casas.length*3,caso+' cada tejado del frente recibe luz');
      reflejos+=frente;
      if(sit.atras.length){
        const techos=sit.atras.map(a=>piezasCasa(a.x,a.y,a.s,a.i,sit.u,sol,null,true).techo);
        const calado=escena.match(/class="v-calado v-calado-atras" d="([^"]+)"/)[1];
        reflejosAltos+=revisarTejas(calado,techos,caso+' terraza');
      }
      revisarTerraza(sit,casas,opts,caso);
      const tarde=lugaresPueblo(sitiosPueblo({...opts,sol:-sol,navidad}));
      const oficios=l=>l.umbrales.map(q=>q.aula?'aula':q.horno?'horno':'');
      assert.deepEqual(oficios(lug),oficios(tarde),caso+' cada oficio conserva su casa');
      const horno=lug.umbrales.find(q=>q.horno),aula=lug.umbrales.find(q=>q.aula);
      if(horno&&lug.fuente&&lug.pino){
        const calle={W,H,yg:sit.yg,u:lug.kiosko[2],fondo:sit.fondoCalle,centro:(lug.pino.x0+lug.pino.x1)/2,
          puertas:lug.umbrales.map(q=>q.puerta[0]),umbrales:lug.umbrales,fuente:lug.fuente,kiosko:lug.kiosko,limites:lug.borde};
        if(navidad){
          calle.portal=lug.nacimiento;
          for(let dia=16;dia<=23;dia++){
            const obra=coreografia(calle,programaCalle('2026-12-'+dia,19));
            const casa=lug.umbrales.find(c=>c.lucero===obra.lucero);
            assert.ok(casa,caso+' el vitral pertenece a una casa');
            if(dia===16)assert.equal(casa,horno,caso+' recibe Alba');
            if(dia===18&&aula)assert.equal(casa,aula,caso+' recibe Celia');
            assert.equal(obra.destino[0],casa.puerta[0],caso+' los faroles llegan a esa puerta');
            const [x,y,k]=casa.lucero;
            const [a,b,r]=lug.nacimiento;
            const fuera=([u,v,z])=>{
              for(const local of [horno,aula]){
                if(!local)continue;
                const [px,py,s]=local.distintivo;
                assert.ok(Math.abs(px-u)>3.4*s+z||Math.abs(py-v)>2.23*s+z,
                  caso+' el lucero del '+dia+' tapa una placa');
              }
            };
            fuera([x,y,1.94*k]);
            const inicio=viajePosada(obra,26),fin=viajePosada(obra,33);
            assert.deepEqual(inicio.slice(0,2),[x,y]);
            assert.ok(Math.hypot(fin[0]-a,fin[1]-(b-13.3*r))<.001,caso+' llega al portal');
            for(let i=0;i<=140;i++)fuera(viajePosada(obra,26+i/20));
            noches++;
          }
        }
        for(const [h,local] of [[8,horno],[12,lug.umbrales.findLast(q=>!q.aula)],[14,aula]]){
          const obra=coreografia(calle,programaCalle('2026-12-14',h));
          assert.equal(obra.puesto,local.puerta,caso+' abre en su fachada a las '+h);
        }
      }
      for(const v of reparto(lug,'manana',{dia:navidad?'2026-12-14':'2027-02-08',hora:9})){
        if(!v.t.startsWith('tendedero'))continue;
        const c=cajaVecino(v);
        for(const {puerta:[x,y,k]} of lug.umbrales){
          assert.ok(c.y1<=y-6.8*k||c.x0>=x+4.7*k||c.x1<=x-4.7*k,caso+' tendedero fuera de los puestos');
        }
      }
      // Las dos curvas del humo se desvían hasta +5 px. El tendedero
      // de la terraza queda fuera incluso cuando el horno está abierto.
      for(const q of casas){
        const casa=piezasCasa(q.x,sit.yg,q.s,q.i,sit.u,sol);
        if(!casa.fogon)continue;
        for(const [x,,k,largo] of lug.tendales){
          const radio=(largo?7.2:3.96)*k;
          const boca=casa.humo[0],humo=2.38*2.2*casa.k;
          assert.ok(x+radio<boca-humo||x-radio>boca+5+humo,caso+' tendal fuera del humo');
        }
      }
      let borde=-Infinity;
      if(navidad&&lug.pino){
        const [x,,k]=lug.nacimiento;
        borde=x+12.1*k;
        assert.ok(x-12.1*k>lug.pino.x1,caso+' sitio para los regalos');
        assert.ok(borde<(lago?lago.cx-.95*lago.rx:W),caso+' portal dentro de la plaza');
        portales++;
      }
      for(const [i,q] of casas.entries()){
        const c=piezasCasa(q.x,sit.yg,q.s,q.i,sit.u,sol);
        const xs=[...c.techo,...c.techoS].map(([x])=>x);
        assert.ok(Math.min(...xs)>borde,caso+' el nacimiento no invade el alero de la casa '+i);
        borde=Math.max(...xs);
        const umbral=lug.umbrales[i];
        if(!umbral.aula&&!umbral.horno)continue;
        const [x,y,k]=umbral.distintivo;
        const [a,b,f,d]=c.techo;
        const t=(y-a[1])/(d[1]-a[1]);
        const dt=2.23*k/(a[1]-d[1]);
        assert.ok(t>dt&&t+dt<1,caso+' placa entre alero y cumbrera');
        for(const r of [t-dt,t+dt]){
          const xs=[a[0]+(d[0]-a[0])*r,b[0]+(f[0]-b[0])*r];
          assert.ok(x-3.4*k>Math.min(...xs)&&x+3.4*k<Math.max(...xs),caso+' placa en su tejado');
        }
        if(c.fogon)assert.ok(Math.abs(c.humo[0]-x)>4.46*k,caso+' chimenea libre');
        placas++;
      }
    }
  }
}
// Incluso si el saldo solo deja 24 unidades hasta la calle, conservar
// las dos filas, el árbol y los tendederos. Cambia el tamaño, no el solar.
for(const sol of [-1,1])for(const navidad of [true,false]){
  const opts={W:430,H:667,forma:'tel',bx:60,by:541,sol,navidad,pts:[],alza:true,patio:true};
  const {u,yg}=sitiosPueblo(opts);
  const estrecho={...opts,techo:yg-24*u-14};
  const sit=sitiosPueblo(estrecho),casas=sit.piezas.filter(q=>q.tipo==='casa');
  assert.equal(casas.length,6);
  assert.deepEqual(sit.atras.map(a=>a.i),[5,1,4,3,5]);
  assert.ok(sit.maqui&&lugaresPueblo(sit).tendales.length>=2);
  for(const a of sit.atras){
    const c=piezasCasa(a.x,a.y,a.s,a.i,sit.u,sol,null,true);
    const xs=[...c.frente,...c.lado].map(p=>p[0]);
    assert.ok(Math.abs(Math.min(...xs)+Math.max(...xs)-a.inicio-a.fin)<.01,'centrada en su solar');
  }
  revisarTerraza(sit,casas,estrecho,'franja estrecha');
}
assert.ok(reflejosAltos>0);
console.log('353 ·',reflejosAltos,'reflejos en la terraza');
assert.ok(puertasAltas>=336);
console.log('352 ·',puertasAltas,'puertas por encima de las chimeneas');
assert.ok(portales>=20&&placas>=60&&noches>=144);
console.log('348 ·',reflejos,'reflejos dentro de la teja');
console.log('348 ·',portales,'portales y',placas,'distintivos y',noches,'posadas');

// De retoño a árbol grande. El conacaste comparte suelo con el último
// puesto en las pantallas anchas. El horno y la escuela deben seguir ahí.
let copas=0;
for(const [W,H,bx,escala] of [[1120,757,291,1],[1360,660,530,1],[1440,774,466,1],
    [1680,880,533,1],[1920,880,653,1.2],[1920,1080,576,1.35],[2560,880,1173,1.2]]){
  const k=escalaValle(W,H,'esc'),ra=34*k,by=.92*H;
  for(const sol of [-1,1])for(const navidad of [true,false]){
    const opts={forma:'esc',W,H,bx,by,escala,sol,navidad,patio:true,techo:H*.42};
    const fila=sitiosPueblo(opts).piezas.filter(q=>q.tipo==='casa');
    assert.ok(fila.length>=2,W+' dos fachadas también sin árbol');
    for(const edad of [0,.99,1,2,4,6]){
      const arbol=alBordeDelPueblo({x:bx-ra-10,y:by+3,k,ra,...arbolDelPrimerDia(edad)},'esc',bx);
      const limites=cajasArbol(arbol);
      const sit=sitiosPueblo({...opts,linde:arbol.linde}),lug=lugaresPueblo(sit);
      assert.ok(lug.umbrales.some(c=>c.aula)&&lug.umbrales.some(c=>c.horno),W+' conserva ambos oficios');
      assert.ok(lug.umbrales.length>=fila.length,W+' caben todas las casas');
      assert.ok(limites.every(c=>c[2]<bx-12),W+' la copa deja ver la salida');
      const fin=Math.min(...limites.map(c=>c[0]));
      for(const q of sit.piezas.filter(q=>q.tipo==='casa')){
        const c=piezasCasa(q.x,sit.yg,q.s,q.i,sit.u,sol);
        assert.ok([...c.techo,...c.techoS].every(([x])=>x<fin-2),W+' alero libre a los '+edad+' años');
      }
      if(navidad)assert.ok(sit.plaza.pesebre,W+' conserva el portal');
      copas++;
    }
  }
}
console.log('348 ·',copas,'distribuciones de la calle junto al conacaste');
