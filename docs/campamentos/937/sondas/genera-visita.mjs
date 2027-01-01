// Dos copias independientes de la misma base. La segunda lleva únicamente cierre.patch.
import {fileURLToPath,pathToFileURL} from 'node:url';
import {dirname,join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {sesionVisita895,vuelta895,leeVisitas895} from './visita-pc.mjs';

const a=resolve(process.env.ANTES||fileURLToPath(new URL('../../../../',import.meta.url)));
assert(process.env.DESPUES&&process.env.SONDAS_895,'Indicar DESPUES y SONDAS_895');
const b=resolve(process.env.DESPUES);
assert.notEqual(a,b);
const marca=process.env.MARCA_895;
assert.match(marca||'',/^[a-f0-9]{8,40}$/);
const lee=(n,s)=>import(pathToFileURL(resolve(process.env.SONDAS_895,'docs','campamentos',n+'','sondas',s+'.mjs')).href);
const {fabrica,avisos}=await lee(894,'generar'),{plantilla}=await lee(894,'pantalla');
const {cuadros895,clasico895,confirma895}=await lee(895,'cuadros');
const {informe895}=await lee(895,'pares');
let entradas=0;
const sonda={name:'reloj-orilla',setup(b){
  b.onLoad({filter:/[/\\]fuente[/\\]montar\.js$/},async({path})=>{
    let contents=await readFile(path,'utf8');
    const pon=(x,y)=>{assert.equal(contents.split(x).length,2,x);contents=contents.replace(x,y);};
    const vuelta='function unCuadro(t) {',primera='pinta(performance.now());';
    pon(vuelta,vuelta+'if(window.__paso895())alumbra();');
    pon(primera,'window.__paso895();'+primera);
    const cuerpo='reflejaAntes(); r.render(e, cam);';
    const zona=contents.slice(contents.indexOf('function pinta(ahora) {'),contents.indexOf('fino?.mira(al * r.getPixelRatio());'));
    assert.equal(zona.split(cuerpo).length,2,'Revisar el reloj');
    pon(zona,zona.replace(cuerpo,'window.__abre895(lago);try{'+cuerpo+'}finally{window.__cierra895();}'));
    entradas++;
    return {contents,loader:'js',resolveDir:dirname(path)};
  });
}};
const solo=process.env.MUNDO||undefined;
const {motores,biblioteca,hilo}=await fabrica(solo,[sonda],a);
const otra=await fabrica(solo,[sonda],b);
assert.equal(motores.length,otra.motores.length);
assert.equal(entradas,2*motores.length);
assert(hilo===otra.hilo&&biblioteca.text===otra.biblioteca.text);
for(const [i,m] of motores.entries()){
  const t=otra.motores[i];
  assert(m!==t&&m.split('cargar(){')[0]===t.split('cargar(){')[0],'Falta el contraste');
}
const lista=ms=>ms.map(m=>{
  assert.equal(m.split('cargar(){').length,2);
  return m.replace('cargar(){','cargar(Biblioteca894){');
}).join(',\n');
let reloj=cuadros895.toString();
for(const [x,y] of [['ventana=0,tren=false','ventana=0,tren=false,alFinal'],['return informe895(d);','alFinal(d);return informe895(d);']]){
  assert.equal(reloj.split(x).length,2);
  reloj=reloj.replace(x,y);
}
const codigo='function nueva895(){'+biblioteca.text+'\nreturn Biblioteca894;}\n'+
 [informe895,confirma895,reloj,vuelta895,leeVisitas895,sesionVisita895].join('\n')+
 '\nsesionVisita895({A:['+lista(motores)+'],B:['+lista(otra.motores)+']},'+JSON.stringify(clasico895(hilo))+','+JSON.stringify(marca)+');';
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
let pagina=plantilla(codigo.replace(/<\/script/gi,'<\\/script').replaceAll('\r\n','\n'),hash);
const css=pagina.match(/<style>([\s\S]+?)<\/style>/)[1];
const nuevo=css+
  '.paisaje #motor,.paisaje canvas{z-index:0}.paisaje .fondo{visibility:hidden}'+
  '.paisaje main{position:relative;z-index:1;align-items:end;padding:14px}'+
  '.paisaje #midiendo{max-width:330px;margin:0;padding:14px 18px;border-radius:15px}'+
  '.paisaje h1{font-size:23px;margin:7px 0}.paisaje p{margin:0 0 6px;font-size:14px}'+
  '@media(max-width:640px){main{padding-top:22px}}';
pagina=pagina.replace(hash(css),hash(nuevo)).replace(css,nuevo)
 .replace('Mapas · Prueba de rendimiento','Orilla · 895')
 .replace(/<section id="inicio">[\s\S]*?<\/section>/,
   '<section id="inicio"><div class="numero">LIBRO DCA &nbsp; / &nbsp; 895 · CIERRE</div><h1 tabindex="-1">De vuelta de la orilla</h1>'+
   '<p>¿Qué queda vivo al apagar el 3D y volver a abrirlo? Cada serie visita dos veces la orilla y comprueba la portada al regresar.</p>'+
   '<label>Mapa<select id="mapa"></select></label><label>Orden de las tres series<select id="modo">'+
   '<option value="ABA">Actual · con cierre · actual</option><option value="BAB">Con cierre · actual · con cierre</option></select></label>'+
   '<button id="iniciar" class="accion">Comprobar un mapa</button><small>Unos dos minutos en PC. Sin conexión, con datos ficticios. A es la versión actual. B prueba el cierre. Mantén la ventana visible y del mismo tamaño.</small></section>')
 .replace('El dibujo se oculta para evitar destellos entre comparaciones. ','')
 .replace('Una señal para repetir requiere otra pasada. Las medidas se solapan y no se suman.',
   'El navegador decide cuándo recoge la memoria. Un objeto que aún se ve no demuestra por sí solo una fuga.');
process.stdout.write(pagina+'\n<!--\n'+avisos.join('\n').replaceAll('--','—')+'\n-->\n');
