// Cuatro controles numéricos con las funciones que usa la aplicación.
// VILLA_897=../referencia node docs/campamentos/897/sondas/ritmos.mjs
import assert from 'node:assert/strict';
import {join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const raiz=resolve(process.env.VILLA_897||fileURLToPath(new URL('../../../../',import.meta.url)));
const {referenciaDeRitmo,resumenFotogramas}=await import(pathToFileURL(join(raiz,'app/static/lib.js')).href);

// Período sintético. Distribuir las pausas de forma reproducible.
const uniforme=Array(100).fill(4.2), desigual=uniforme.map((dt,i)=>{
 const k=(37*i)%100;
 return k<84?dt:k<98?37.5:41.7;
});
const pares=[
 ['parejo',uniforme,uniforme],
 ['idéntico con pausas',desigual,desigual],
 ['solo en la segunda ventana',uniforme,desigual],
 ['vuelta',uniforme,uniforme]
];
for(const [nombre,antes,despues] of pares){
 const a=referenciaDeRitmo(antes,despues),b=referenciaDeRitmo(despues,antes);
 const mide=v=>resumenFotogramas(v,{intervalo:a.intervalo});
 const inicio=mide(antes),fin=mide(despues);
 assert(a.probable&&b.probable);
 assert.equal(a.hz,238);assert.equal(b.hz,238);
 assert.equal(inicio.fps,antes===uniforme?238.1:104);
 assert.equal(fin.fps,despues===uniforme?238.1:104);
 if(antes===despues)assert.deepEqual(inicio,fin);
 console.log(JSON.stringify({nombre,referenciaInicial:a.hz,referenciaFinal:b.hz,
   mediaInicial:inicio.fps,mediaFinal:fin.fps,diferencia:Number((fin.fps-inicio.fps).toFixed(1))}));
}
