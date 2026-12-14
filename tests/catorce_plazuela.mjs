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
    assert.match(svg,/v-pila-agua/);
    assert.match(svg,/v-pila-cal/);
    assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|style=/);
  }
}
const fila=['vecino','osezno','delantal','campesino'].map((t,i)=>({t,x:i*14,y:65,k:2,r:i}));
const retrato=svgVecinos(fila);
assert.match(retrato,/v-vo-chapa/);
assert.equal(retrato.match(/class="v-vo-chapa"/g).length,1);
assert.ok((retrato.match(/<path/g)||[]).length<=11,'tinta compartida por toda la calle');
console.log('310–311 · pila entre iglesia y kiosco, puerta libre y colores compartidos');
