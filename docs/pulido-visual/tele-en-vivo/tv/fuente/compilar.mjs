/**
 * Boceto local, al margen de la aplicación.
 * Ejecutar en la carpeta del proyecto con Node 24 y las dependencias de valle3d instaladas.
 */
import {resolve, dirname, join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
const aqui = dirname(fileURLToPath(import.meta.url)), destino=resolve(aqui,'..');
const R=process.cwd(), V=join(R,'valle3d/fuente');
const lee=nombre=>readFileSync(resolve(aqui,nombre),'utf8');
const {transform}=await import(pathToFileURL(join(R,'valle3d/node_modules/esbuild/lib/main.js')));
const {build}=await import(pathToFileURL(join(R,'valle3d/mundos.mjs')));
const {resumen,historia,altitud,escalaMontana,satsEn,semanasManta}=await import(pathToFileURL(join(R,'app/static/lib.js')));
const {movs, hoy, datos}=JSON.parse(lee('../../demo.json'));
assert.equal(datos,'Escenario anio del servidor de prueba');
const libro=resumen(movs,null,hoy), escala=escalaMontana(libro.sats);
const memoria=historia(libro,hoy).eventos.find(e=>e.clase==='hito'&&e.fecha<hoy&&movs.some(m=>m.fecha===e.fecha&&m.tipo==='compra'));
assert.equal(memoria?.fecha,'2026-01-14');
assert.equal(memoria?.m,100000);
const fecha=memoria.fecha;
const diaAnterior=new Date(Date.parse(fecha)-86400000).toISOString().slice(0,10);
assert(satsEn(movs,diaAnterior)<memoria.m && satsEn(movs,fecha)>=memoria.m);
const semanas=f=>semanasManta(movs.filter(m=>m.fecha<=f),f).celdas.map(c=>Number(Boolean(c.n)));
const ensayo={
  hoy, fecha, actual:altitud(libro.sats,escala),antes:altitud(satsEn(movs,fecha),escala), campos:escala.campos.length,
  semanas:semanas(hoy), vinieron:semanas(fecha), frase:'Llegaste al primer campamento',
  fechaLarga:new Intl.DateTimeFormat('es-SV',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(fecha))
};
assert.equal(ensayo.antes,0.34812895603222077);
assert.equal(ensayo.vinieron.length,5);
assert.equal(ensayo.semanas.length,52);
const mapas=process.argv.slice(2);if (!mapas.length) mapas.push('valle','reino','remiendo');
const prueba=process.env.ESTUDIO==='1';
const carpeta=resolve(destino,process.env.CARPETA||(prueba?'taller':'prototipo'));
mkdirSync(carpeta,{recursive:true});
const remplaza=(texto,a,b)=>{if(!texto.includes(a))throw Error('Se esperaba '+a);return texto.replace(a,b);};
const mod={
 name:'estudio-de-tele',setup(b){
 b.onLoad({filter:/fuente\/montar\.js$/},({path})=>{
   // Abrir los interruptores de rodaje, sin escribir ningún cambio en el original.
   let contents=readFileSync(path,'utf8');
   contents=remplaza(contents,'op.alArmar?.({ e, osos, vec, r, cam })','op.alArmar?.({ e, osos, r, cam, linternas, enc, her, veg })');
   contents=remplaza(contents,'espejo = 0;\n      if (ligera)','espejo = op.conEspejo?.()===false?1:0;\n      if (ligera)');
   contents=remplaza(contents,'r.shadowMap.needsUpdate = sombras && !aplaza;','r.shadowMap.needsUpdate = sombras;');
   return {contents};
 });
 // La peana de Tú permanece al final del rastro, no bajo la luz en movimiento.
 b.onLoad({filter:/fuente\/faroles\.js$/},({path})=>({contents:remplaza(readFileSync(path,'utf8'),'hasta(s, t) {\n      aparta(s);','hasta(s, t, peana=s) {\n      aparta(peana);')}));
 b.onLoad({filter:/fuente\/letrero-tele\.js$/},({path})=>({contents:readFileSync(path,'utf8')+'\nexport {farolito};'}));
 }
};
const fuenteCielo='((localStorage)=>{\n'+readFileSync(join(R,'app/static/cielo.js'),'utf8')+'\n})({getItem(){return null},setItem(){},removeItem(){}});';
const cielo=(await transform(fuenteCielo,{minify:true,legalComments:'inline'})).code;
for(const mapa of mapas){
  const mundo=mapa==='valle'?'':mapa;
  process.env.MUNDO=mundo;
  const opt=JSON.parse(lee('../encuadres/'+mapa+'.json')).opt;
  assert.equal(opt.altitud,ensayo.actual);
  const titulo={valle:'Valle',reino:'Reino',remiendo:'Remendado'}[mapa];
  const puente=mapa==='remiendo'?"import {CUELGA} from './remiendo/forma.js';":"const CUELGA=[];";
  const guion=puente+'const datos='+JSON.stringify({...ensayo,mapa})+';\n'+['anclajes.js','letrero.js','destellos.js','fundido.js','trayectoria.js','programa.js'].map(lee).join('\n');
  const {outputFiles}=await build({stdin:{contents:guion,sourcefile:'camara-del-tiempo.js',resolveDir:V},plugins:[mod],bundle:true,write:false,format:'iife',minify:true,logLevel:'error',legalComments:'inline'});
  const font=readFileSync(join(R,'app/static/fonts/bricolage.woff2')).toString('base64');
  // El calendario se ejecuta con un almacén vacío y no consulta las preferencias del aparato.
  const codigo=cielo+'\n'+outputFiles[0].text;
  const avisos=['valle3d/node_modules/three/LICENSE','app/static/fonts/OFL-Bricolage.txt'].map(f=>readFileSync(join(R,f),'utf8')).join('\n');
  const html=lee('molde.html').replace('__AVISOS__',()=>avisos).replaceAll('__MUNDO__',mundo).replaceAll('__NOMBRE__',titulo).replace('__FUENTE__',font).replace('__PROGRAMA__',()=>codigo.replaceAll('</script','<\\/script'));
  const archivo=join(carpeta,mapa+'.html');
  writeFileSync(archivo,html);
  console.log(archivo, Math.round(html.length/1024)+' KiB',Math.round(gzipSync(html).length/1024)+' KiB gzip');
}
