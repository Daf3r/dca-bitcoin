// node docs/campamentos/894/sondas/generar.mjs > ../Mapas.html
// El HTML se genera fuera del repositorio, sin servidor ni conexión en el equipo que mide.
import {createHash} from 'node:crypto';
import {existsSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {dirname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {LISTOS} from '../../../../app/static/mapa.js';
import {delMundo,MUNDOS,cocidoDe} from '../../../../valle3d/mundos.mjs';
import {plantilla} from './pantalla.mjs';
import {banco} from './banco.mjs';
import {pruebas} from './pruebas.mjs';
import {censo} from './materiales.mjs';

const raiz=fileURLToPath(new URL('../../../../',import.meta.url));
const valle=join(raiz,'valle3d'),deps=createRequire(join(valle,'package.json'));
const {build}=deps('esbuild'), paquetes=dirname(dirname(dirname(deps.resolve('three'))));
export const avisos=await Promise.all(['three','delaunator','robust-predicates'].map(async n=>n+'\n'+await readFile(join(paquetes,n,'LICENSE'),'utf8')));
export async function fabrica(solo,sondas=[],base=raiz) {
  // Para comparar dos revisiones locales con el mismo medidor. Ambas usan la misma versión de Three.
  const motor=join(base,'valle3d');
  const mapas=base===raiz?{LISTOS}:await import(pathToFileURL(join(base,'app/static/mapa.js')).href);
  const mundos=base===raiz?{MUNDOS,delMundo,cocidoDe}:await import(pathToFileURL(join(motor,'mundos.mjs')).href);
  if(base!==raiz) {
    const version=async d=>JSON.parse(await readFile(join(d,'package.json'),'utf8')).dependencies.three;
    if(await version(motor)!==await version(valle))throw Error('Las revisiones deben usar la misma versión de Three');
  }
  const hilo=await readFile(join(base,'app/static/detalle-3d.js'),'utf8');
  // Una copia de Three para todos. Cada fábrica mantiene sus materiales y su estado de mundo.
  // Los imports nominales siguen pasando por esbuild, que avisa si falta un export.
  const publico=Object.keys(await import(pathToFileURL(join(paquetes,'three','build','three.module.js')).href)).filter(k=>/^[A-Za-z_$][A-Za-z_$0-9]*$/.test(k));
  const unaVez={name:'three-comun',setup(b) {
    b.onResolve({filter:/^three$/},()=>({path:'three',namespace:'motor'}));
    b.onLoad({filter:/.*/,namespace:'motor'},()=>({
      contents:'export const '+publico.map(k=>k+'=Biblioteca894.'+k).join(',')+';',loader:'js'
    }));
  }};
  const {outputFiles:[biblioteca]}=await build({
    stdin:{contents:"export * from 'three';",resolveDir:valle},nodePaths:[paquetes],
    bundle:true,write:false,format:'iife',globalName:'Biblioteca894',target:'es2022',minify:true,legalComments:'none'
  });
  const motores=[], ids=new Set();
  for (const {id,nombre} of mapas.LISTOS) {
    if (solo && solo!==id) continue;
    const m=id==='valle'?'':id;
    if (!/^[a-z][a-z0-9-]*$/.test(id) || ids.has(id) || (m && !mundos.MUNDOS.includes(m))) throw Error('Revisar el catálogo de mapas y mundos.mjs para '+id);
    ids.add(id);
    const cocido=m && existsSync(mundos.cocidoDe(m)) ? 'dentro':'crudo';
    const {outputFiles:[js]}=await build({
      stdin:{contents:"export {montar} from './montar.js';",resolveDir:join(motor,'fuente')},
      plugins:[unaVez,...sondas,mundos.delMundo(m,{cocido})],nodePaths:[paquetes],bundle:true,write:false,format:'iife',
      globalName:'MotorDelMapa',target:'es2022',minify:true,legalComments:'none'
    });
    // La fábrica se ejecuta sólo al elegir ese mapa. El siguiente empieza con sus propios módulos.
    motores.push('{id:'+JSON.stringify(id)+',nombre:'+JSON.stringify(nombre)+',cargar(){'+js.text+'\nreturn MotorDelMapa.montar;}}');
  }
  if (!ids.size) throw Error('No hay mapas disponibles');
  return {biblioteca,motores,hilo};
}

if (process.argv[1]===fileURLToPath(import.meta.url)) {
  const {biblioteca,motores,hilo}=await fabrica();
  const codigo = biblioteca.text+'\n'+[censo,pruebas,banco].map(f=>f.toString()).join('\n')+
    '\nbanco(['+motores.join(',\n')+'],'+JSON.stringify(hilo)+');';
  const script=codigo.replace(/<\/script/gi,'<\\/script').replaceAll('\r\n','\n');
  const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
  process.stdout.write(plantilla(script,hash)+'\n<!--\n'+avisos.join('\n\n').replaceAll('--','- -')+'\n-->\n');
}
