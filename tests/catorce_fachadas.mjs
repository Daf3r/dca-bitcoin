import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {lugaresPueblo,pueblo,sitiosPueblo} from '../app/static/arte-pueblo.js';
import {coreografia,programaCalle} from '../app/static/calle-viva.js';

const lamina=await readFile(new URL('../app/static/tiendas.svg',import.meta.url),'utf8');
const pts=[[55,600],[232,540],[120,470],[242,327]];
let aulas=0,hornos=0;
for(const [forma,W,H,by,bx] of [['tel',390,764,600,55],['tel',320,606,514,50],
    ['tab',768,826,670,88],['esc',1360,768,697,412],['acostado',844,378,283,350]]){
  for(const sol of [-1,1]){
    const s=sitiosPueblo({W,H,forma,by,bx,pts:forma==='tel'?pts:[],techo:156,sol,alza:true,patio:true});
    if(forma==='tel'&&H<=640)assert.ok(H-s.yg>=29,'plaza por encima de la franja del menú');
    const lug=lugaresPueblo(s);
    if(!lug.umbrales.length||!lug.kiosko||!lug.fuente)continue;
    const calle={
      W,H,yg:s.yg,u:lug.kiosko[2],centro:(lug.pino.x0+lug.pino.x1)/2,
      iglesia:lug.atrio[3]?.[0],kiosko:lug.kiosko,puertas:lug.umbrales.map(c=>c.puerta[0]),
      umbrales:lug.umbrales,fuente:lug.fuente,escuela:lug.escuela?.lado,portal:lug.nacimiento,
      limites:lug.borde,pino:(lug.pino.x1-lug.pino.x0)/18.8,
    };
    const v=pueblo(s,{tienda:lug.umbrales});
    const horno=lug.umbrales.filter(a=>a.horno),aula=lug.umbrales.filter(a=>a.aula);
    assert.equal(aula.length,1);
    const dos=lug.umbrales.length>1;
    assert.equal(horno.length,+dos,forma+' un tejado por oficio');
    assert.equal(v.split('#portada-aula').length,2);
    assert.equal(v.split('#portada-pan').length,1+Number(dos));
    assert.ok(v.indexOf('#portada-aula')<v.indexOf('class="v-vecinos"'));
    assert.doesNotMatch(v,/NaN|undefined|Infinity/);
    aulas++;hornos+=Number(dos);
    const obra=coreografia(calle,programaCalle('2026-10-12',10));
    assert.equal(obra.puesto,(horno[0]??aula[0]).puerta,'Alba abre en el lugar señalizado');
    assert.equal(coreografia(calle,programaCalle('2026-10-12',14)).puesto,aula[0].puerta);
    if(dos)assert.ok(Math.abs(aula[0].puerta[0]-horno[0].puerta[0])>11*calle.u);
  }
}
assert.ok(aulas>=4&&hornos>=2);
for(const id of ['aula','pan'])assert.ok(lamina.includes('id="portada-'+id+'"'));
console.log('319 · La escuela y el horno se reconocen a ambos lados del tejado',aulas,hornos);
