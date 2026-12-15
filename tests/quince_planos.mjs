// Espacio libre entre los hombros del grupo de la escuela y la primera
// fila. Incluye los finales de cuento con la familia entera y el barco.
import assert from 'node:assert/strict';
import {sitiosLadera} from '../app/static/arte-valle.js';
import {patio,primerPlano,enLaMesa,escenificar,elenco} from '../app/static/recreo.js';
import {vueloPiscucha} from '../app/static/costumbres-calle.js';
import {programaCalle,coreografia,instante,lucesDelPortal} from '../app/static/calle-viva.js';
import {lugarTaller} from '../app/static/taller-calle.js';
import {reparto} from '../app/static/rafaga.js';

for(const [W,u] of [[320,1.9],[430,2.4],[768,2.5],[844,1.3],[1440,3.44],[1920,4.32]]){
  const H=700,yg=H-22.35*u,centro=46*u;
  const calle={W,H,u,yg,centro,fondo:18.3*u,fuente:[24*u,yg+6.22*u,u],limites:[4,102*u]};
  Object.assign(calle,{iglesia:12*u,kiosko:[32*u,yg,u],puertas:[65*u,92*u]});
  for(const [md,h] of [['12-15',15],['12-25',9],['05-17',16],['04-19',16]]){
    const plan=programaCalle('2026-'+md,h);
    const obra=coreografia(calle,plan);
    for(let i=0;i<620;i++){
      const t=i/10;
      for(const v of instante(obra,t,t)){
        if(v.tipo==='gato'&&plan.navidad&&t<38){
          assert.ok(v.x+3*v.k*u<centro-11*u,'el gato espera al tren fuera de la vía');
        }
        if(v.tipo!=='cometa')continue;
        const {x,y,k}=vueloPiscucha(calle,v,t);
        assert.ok(v.x+(x-4)*k>=0&&v.x+(x+4)*k<W,'la piscucha y las cintas están dentro del cuadro');
        assert.ok(v.y+(y+10)*k<=yg-6*u,'la cola se mece por encima de las caras');
        assert.ok(v.y+(y-4)*k>yg-34*u,'sin cortar la punta de la cometa');
      }
    }
  }
  const fijos=[[0,3.8],[5,2.4],[18,.5],[23,4.7],[28,.5],[33,.5]]
    .map(([x,y])=>({x:centro+x*u,y:yg+y*u,k:u}));
  const portal={puerta:[centro+23*u,yg,u],ventanas:[[centro+18*u,yg-4.3*u,u],[centro+37*u,yg-4.3*u,u]]};
  const [luz]=lucesDelPortal({calle:{umbrales:[portal]},fijos});
  assert.equal(luz.ventana,portal.ventanas[1],'se enciende primero la ventana libre');
  assert.ok(luz.entrada<.35,'suavizar la luz de la entrada junto al osezno');
  const zona=patio({calle,fijos}),base=primerPlano(zona);
  function comprobar(v){
    const unidad=v.k*u;
    const suelo=v.y-(v.salto||0)*unidad;
    assert.ok(suelo<=yg+calle.fondo-u*.8,'patas y sombra sobre los adoquines');
    assert.ok(suelo-8.96*unidad>=yg+3.7*u,`${W} px · ${v.tipo} delante del grupo de la escuela`);
  }
  for(let i=0;i<200;i++){
    const t=i/10;
    for(const id of ['paseo','futbol','siesta','comal','nieve','mapa','chocolate']){
      elenco(id,base,t).forEach(comprobar);
    }
    if(t<16)for(const pieza of ['barco','retrato','molino','farol']){
      for(let j=0;j<7;j++)enLaMesa(escenificar({pieza,i:j,fin:j===6}),base,t).forEach(comprobar);
    }
    if(t<12)for(const nivel of [-2,2])reparto(base,nivel,t).osos.forEach(comprobar);
  }
  for(const id of ['escuela','observatorio','anden','cafe','campana']){
    const sala=lugarTaller({id},base,fijos);
    assert.ok(sala.y<=yg+calle.fondo-1.12*u,'mesa dentro de la plaza');
  }
}
console.log('331 · La primera fila deja sitio al grupo del fondo durante los cuentos, los talleres y la ráfaga');

// En una pantalla de 390 × 664 quedan dos franjas estrechas a ambos
// lados de la primera curva. La de la izquierda está lejos del lago.
const curva=[[55,537],[231,495],[142,454],[242,412],[205,370],[242,329]];
const reservas=[[273,495,386,530],[165,426,281,478],[224,356,339,408],[236,287,351,339]];
const ladera={W:390,H:664,sx:242,sy:322.5,nv:49.8,pts:curva,grabado:true,k:1,cajas:reservas,
  lago:{cx:312,cy:513,rx:62.4,ry:12},
  izq:[[55,549],[84,520],[106,483],[141,456],[159,414],[184,385],[242,322]],
  der:[[270,389],[302,420],[335,472],[367,514],[400,538]]};
const {roca}=sitiosLadera(ladera);
assert.ok(roca,'Nochebuena conserva el grabado en la ladera corta');
const {x,y,k}=roca;
assert.ok(x+31*k<ladera.lago.cx-ladera.lago.rx);
for(const [a,b,c,d] of reservas)assert.ok(x+31*k<a||x-31*k>c||y+13*k<b||y-13*k>d);
assert.equal(sitiosLadera({...ladera,grabado:false}).roca,null);
assert.equal(sitiosLadera({...ladera,cajas:[[0,0,390,664]]}).roca,null);
