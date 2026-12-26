// Cómo se mueven los del mundo remendado, sin navegador: andan juntos en fila, al paso del cartero, con los topes de `movimiento.mjs --fino` (que solo mide los momentos de la app).
// Además, que la capa no entre en las botas. Uso: node remendado-fino.mjs rey inventor visor martillo armadura trepa   (con `cartero panadera`, para comparar)
import { writeFile, mkdtemp, rm } from 'node:fs/promises'; import { tmpdir } from 'node:os'; import { dirname, join } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const aqui = dirname(fileURLToPath(import.meta.url)), valle = join(aqui, '../../../valle3d'); const { conGente, enchufe } = await import('./remendado-osos.mjs'); const { build } = await import(pathToFileURL(join(valle, 'node_modules/esbuild/lib/main.js')).href);
const V=conGente({}); const { outputFiles } = await build({ plugins:[enchufe(V)], stdin:{contents:"export { oso } from './osos.js'; export * as T from 'three';",resolveDir:join(valle,'fuente')}, write:false,bundle:true,format:'esm',platform:'node',logLevel:'error'});
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const casa=await mkdtemp(join(tmpdir(),'fino-')), f=join(casa,'m.mjs'); await writeFile(f,outputFiles[0].text); const { oso, T } = await import(pathToFileURL(f).href); await rm(casa,{recursive:true});
const TOPE={ salto: 0.1, estira: 1.31, tuerce: 34 }, PARTES = { cabeza: 2, 'patita izq.': 11, 'patita der.': 12, 'pie izq.': 13, 'pie der.': 14 }, pos=new T.Vector3();
const quienes=process.argv.slice(2), PASO=1/30, sm=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)};
const raiz=new T.Group(), L=quienes.map((q,i)=>{const o=oso(q,{alto:3.4,fase:i*.7}); raiz.add(o.obj); return o;});
const malo=new Map(), antes=new Map(); const ap=(c,x,t,tope)=>{const m=malo.get(c)??{peor:0,t:0,n:0,tope}; if(x>tope)m.n++; if(x>m.peor){m.peor=x;m.t=t} malo.set(c,m)};
const M4=()=>new T.Matrix4(); let mide=0;
for(let n=0;n<14/PASO;n++){ const t=n*PASO, da=sm(1,1.8,t)*(1-sm(10.4,11.4,t)), v=1.75; mide+=da*v*PASO;
  L.forEach((o,i)=>{ o.obj.position.set((i-2.5)*2.6,0,mide); o.anima(5+t,{ anda:da, zanco: mide/2 , viento:.15, ...(o.quien==='hechicero'?{vuela:1}:{}) }); });
  raiz.updateMatrixWorld(true);
  L.forEach((o,i)=>{ const talla=3.4/3.55;
    for(const [que,b] of Object.entries(PARTES)){ o.huesos[b].getWorldPosition(pos); const c=`${o.quien} · ${que} salta (m)`, l=antes.get(c)??[]; if(l.length===2) ap(c,Math.hypot(...pos.toArray().map((p,k)=>p-2*l[1][k]+l[0][k]))/talla,t,TOPE.salto); antes.set(c,[...l,pos.toArray()].slice(-2)); }
    for(const [que,cod,man] of [['brazo izq.',9,11],['brazo der.',10,12]]){ const g=o.huesos[man].getWorldQuaternion(new T.Quaternion()), w=o.quien+man, a=antes.get(w); if(a) ap(`${o.quien} · ${que} gira (°)`,a.angleTo(g)*180/Math.PI,t,TOPE.tuerce); antes.set(w,g); const Lc=o.huesos[cod].position.length(), k=o.quien+'L'+cod, L0=antes.get(k)??Lc; antes.set(k,Math.min(L0,Lc)); ap(`${o.quien} · ${que} se estira (veces)`,Lc/Math.min(L0,Lc),t,TOPE.estira); }
    // La capa (huesos 35 a 39) contra las botas (13 y 14): en medidas de oso, cuántos puntos de la capa caen dentro de la bota, y lo más cerca que pasa.
    if(n%3===0){ const sk=o.obj.children.find(c=>c.isSkinnedMesh), g=sk.geometry, {position:PO,skinIndex:I,skinWeight:W}=g.attributes, B=sk.skeleton.bones, inv=o.obj.matrixWorld.clone().invert();
      if(B.length>17){ o.capa??=[...Array(PO.count).keys()].filter(k=>I.getX(k)>=35); const M=B.map((h,j)=>M4().multiplyMatrices(h.matrixWorld,sk.skeleton.boneInverses[j]).premultiply(inv)); let cerca=1e9; const v=new T.Vector3(), r=new T.Vector3(), q=new T.Vector3();
        const pies=[13,14].map(b=>[M[b].clone().invert(), b===13?-1:1]);
        for(const k of o.capa){ r.set(0,0,0); for(const [h,w] of [[I.getX(k),W.getX(k)],[I.getY(k),W.getY(k)],[I.getZ(k),W.getZ(k)]]) if(w) r.addScaledVector(v.fromBufferAttribute(PO,k).applyMatrix4(M[h]),w);
          for(const [mi,l] of pies){ q.copy(r).applyMatrix4(mi); const x=(q.x-10*l)/10.4, z=(q.z-3)/13, d=Math.hypot(x,z)-1; if(q.y<16&&q.y>-1) cerca=Math.min(cerca,d*11); } }
        const c=`${o.quien} · la capa entra en la bota (medidas de oso)`; o.cerca=Math.min(o.cerca??1e9,cerca); ap(c,Math.max(0,-cerca),t,0.5); } }
  });
}
let mal=0; for(const o of L) if(o.capa?.length) console.log(o.quien,'capa: lo más cerca de una bota,',o.cerca.toFixed(1));
for(const [c,m] of malo) if(m.n){ mal++; console.log('PASA DEL TOPE',c,m.peor.toFixed(2),'de',m.tope,'en',m.t.toFixed(2),'s,',m.n,'cuadros'); }
const top=(re)=>[...malo].filter(([c])=>re.test(c)).sort((a,b)=>b[1].peor-a[1].peor)[0]; for(const re of [/salta/,/gira/,/estira/]){ const [c,m]=top(re); console.log('lo peor:',c,m.peor.toFixed(3),'de',m.tope); }
console.log(mal?`${mal} fallas`:'todo dentro de los topes finos');
