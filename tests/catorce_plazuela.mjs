import assert from 'node:assert/strict';
import {lugaresPueblo,pueblo,sitiosPueblo} from '../app/static/arte-pueblo.js';
import {svgVecinos} from '../app/static/arte-vecinos.js';
const pts=[[55,600],[232,540],[120,470],[242,327]];
for(const [forma,W,H,by,bx] of [['tel',390,764,600,55],['tel',320,606,514,50],
  ['tab',768,826,670,88],['esc',1360,768,697,412],['acostado',844,378,283,350]]){
  for(const sol of [-1,1]){
    const s=sitiosPueblo({W,H,forma,by,bx,pts:forma==='tel'?pts:[],techo:156,sol,alza:true});
    const lug=lugaresPueblo(s);
    if(!s.plaza||!s.iglesia)continue;
    const {fuente}=lug;
    assert.ok(fuente,forma);
    const [x,y,k]=fuente;
    // La taza deja paso al atrio, el árbol y los faroles de las casas.
    assert.ok(y+2.6*k<H&&y>s.yg);
    assert.ok(x-8*k>lug.atrio[3][0]+2*k,forma+' atrio');
    assert.ok(x+8*k<lug.pino.x0);
    const svg=pueblo(s);
    const trazo=c=>svg.split('class="v-'+c+'" d="')[1].split('"')[0];
    const borde=trazo('calle');
    assert.ok((borde.match(/[QC]/g)||[]).length>=4,'dos esquinas redondeadas, con salida al camino');
    // (437) Losas en perspectiva, en tres grosores: «Mx yh ancho». Todas dentro de la tierra de la plaza.
    const losas=[0,1,2].flatMap(n=>(svg.split(`class="v-losa v-losa-${n}" d="`)[1]??'"').split('"')[0].split('M').filter(Boolean));
    assert.ok(losas.length>=8,'losas en perspectiva');
    for(const d of losas){
      const [,y]=d.match(/-?[\d.]+/g).map(Number);
      assert.ok(y>s.yg&&y<=s.yg+s.fondoCalle+.1,'solo sobre la tierra');
    }
    assert.ok((trazo('ig-vitrales').match(/M/g)||[]).length>=6,'azulejos a ambos lados del atrio');
    assert.equal((svg.match(/class="v-persiana"/g)||[]).length,1,'jardineras y postigos comparten trazo');
    const agua=svg.split('class="v-ig-vitrales" d="')[1].split('"')[0];
    const espuma=svg.split('class="v-calado" d="')[1].split('"')[0];
    assert.ok(agua.includes(`M${(x-8.15*k).toFixed(1)} ${(y-1.1*k).toFixed(1)}`));
    assert.ok(espuma.includes(`M${x.toFixed(1)} ${(y-8*k).toFixed(1)}`));
    assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|style=/);
  }
}
const fila=['vecino','osezno','delantal','campesino'].map((t,i)=>({t,x:i*14,y:65,k:2,r:i}));
const retrato=svgVecinos(fila);
const sombra=retrato.split('class="v-vo-som" d="')[1].split('"')[0];
assert.ok((sombra.match(/a0.8 0.4/g)||[]).length>=8,'dos mejillas por retrato');
assert.equal(retrato.match(/class="v-vo-som"/g).length,1);
assert.ok((retrato.match(/<path/g)||[]).length<=10,'tinta compartida por toda la calle');
console.log('310–311 y 315 · atrio, calle, pila entre iglesia y kiosco, puerta libre y colores compartidos');
