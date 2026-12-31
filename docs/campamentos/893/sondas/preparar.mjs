// Desde la raíz, con las dependencias de desarrollo de valle3d. Imprime un solo HTML por stdout.
// Se entrega fuera del árbol de la app. El HTML no necesita servidor, permisos de consola ni Internet.
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {delMundo} from '../../../../valle3d/mundos.mjs';
const base = fileURLToPath(new URL('../../../../',import.meta.url));
const raiz = join(base,'valle3d');
const deps = createRequire(join(raiz,'package.json'));
const {build} = deps('esbuild');
const paquetes = dirname(dirname(dirname(deps.resolve('three'))));
const avisos = await Promise.all(['three','delaunator','robust-predicates'].map(async nombre =>
  nombre+'\n'+await readFile(join(paquetes,nombre,'LICENSE'),'utf8')));
const sonda = await readFile(new URL('./tarjeta.js',import.meta.url),'utf8');
const obrero = await readFile(join(base,'app/static/detalle-3d.js'),'utf8');
const fuente = sonda.replace(/const enlace =[\s\S]*?const v = orilla\?\.valle\(\),/, 'const orilla = {valle:()=>paisaje}; const v = orilla.valle(),')
  .replace("'893 v1 · '","'893 v1 local · '+clima.value+' · '");
if (fuente.includes('import(enlace') || !fuente.includes('valle:()=>paisaje')) throw Error('Comprobar la entrada de la sonda');
const entrada = `
import {montar} from './montar.js';
const $ = id => document.getElementById(id);
const c = $('vista'), accion = $('accion'), estado = $('estado'), clima = $('clima');
let paisaje, listo = false, enPrueba = false;
const consulta = () => ${fuente}
const url = URL.createObjectURL(new Blob([${JSON.stringify(obrero)}], {type:'text/javascript'}));
const dia = () => ({
  hoy:'2027-06-10', turno:'', deUna:true, hora:11,
  pueblo:{n:16,parte:null,nuevo:'',recien:'',obras:6,lleva:0,arbol:12},
  tiempo:clima.value==='lluvia'?{lluvia:1,gris:1,charcos:.5}:{lluvia:0,gris:0,charcos:0}
});
function avisa(s) { estado.textContent = s; }
function disponible(si) { accion.disabled = !si; clima.disabled = !si; }
function listoParaMedir() {
  if (!paisaje.llego || !paisaje.enPortada || document.hidden || !paisaje.info.triangles) {
    return requestAnimationFrame(listoParaMedir);
  }
  listo = true;
  disponible(true);
  avisa('Listo. Mantén esta ventana visible durante la prueba.');
}
async function inicia() {
  const principio = performance.now();
  paisaje = await montar(c,{
    caja:()=>[c.clientWidth,c.clientHeight],altitud:.6,hora:'dia',fijo:true,
    doce:()=>39600+(performance.now()-principio)/1000, dia:dia(),
    hilo:()=>new Worker(url,{type:'module'})
  });
  c.classList.add('visible');
  avisa('Estabilizando la vista…');
  setTimeout(listoParaMedir,2300);
}
clima.onchange = () => {
  disponible(false);
  avisa('Cambiando el tiempo…');
  paisaje.ponDia(dia());
  setTimeout(listoParaMedir,1800);
};
accion.onclick = async () => {
  if (!listo || enPrueba) return;
  enPrueba = true;
  disponible(false);
  try {
    const salida = await consulta();
    avisa(salida?.includes('893 v1')?'Medición terminada. Puedes repetir con otro tiempo.':salida);
  } finally { enPrueba = false; disponible(true); }
};
window.addEventListener('resize',()=>{if(paisaje) paisaje.mide()});
c.addEventListener('webglcontextlost',()=>{disponible(false);avisa('Se perdió la imagen. Vuelve a abrir el archivo.');});
inicia().catch(()=>avisa('No se pudo abrir el 3D. Comprueba que el navegador admita WebGL 2.'));
`;
const {outputFiles:[js]} = await build({
  stdin:{contents:entrada,resolveDir:join(raiz,'fuente')},
  plugins:[delMundo('')], nodePaths:[paquetes],
  bundle:true,write:false,minify:true,format:'iife',target:'es2022',legalComments:'inline',
});
const script = js.text.replace(/<\/script/gi,'<\\/script').replaceAll('\r\n','\n');
const hash = s => "'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const css = `
*{box-sizing:border-box}body{margin:0;background:#102c39;color:#fff7e8;font:16px/1.45 system-ui,sans-serif}
#vista{position:fixed;inset:0;display:block;width:100%;height:100%;opacity:0;transition:opacity .6s}
#vista.visible{opacity:1}
main{position:fixed;bottom:clamp(12px,5vw,60px);left:clamp(12px,5vw,64px);width:min(432px,100% - 24px);
background:#102a38f7;border:1px solid #ffffff40;box-shadow:0 16px 40px #00172048;border-radius:24px;
padding:clamp(18px,3vw,30px);max-height:calc(100% - 24px);overflow:auto}
small{font-size:12px;letter-spacing:.13em;font-weight:700;color:#f6c57e}h1{font:600 34px/1.12 Georgia,serif;margin:12px 0}
p{margin:12px 0;color:#d6e4e6}label{display:flex;align-items:center;gap:12px}
select,button{font:inherit;border:1px solid #aac2cd80;color:inherit;background:#173a4d;
padding:12px 15px;min-height:48px;border-radius:12px;cursor:pointer}
select{flex:1}#accion{margin-top:12px;width:100%;background:#ffbe6d;color:#2d1c0f;font-weight:740}
:disabled{opacity:.65;cursor:wait} :focus-visible{outline:3px solid #ffe1a8;outline-offset:4px}
#estado{display:block;font-size:14px;color:#c4d8de;margin-top:14px}body:has(#sonda-tarjeta-893) main{visibility:hidden}
@media(prefers-reduced-motion:reduce){#vista{transition:none}}
`;
process.stdout.write(`<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${hash(script)}; style-src ${hash(css)}; worker-src blob:; img-src data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'">
<title>El Valle · Prueba de la tarjeta</title><style>${css}</style></head>
<body><canvas id="vista" aria-hidden="true"></canvas><main><small>EL VALLE &nbsp; / &nbsp; PRUEBA LOCAL</small>
<h1>Un minuto en el Valle</h1>
<p>Usa el mapa 3D con datos ficticios. Funciona sin conexión y el resultado se queda aquí.</p>
<label>Tiempo<select id="clima" disabled><option value="lluvia">Con lluvia</option><option value="seco">Despejado</option></select></label>
<button type="button" id="accion" disabled>Medir la tarjeta · 54 s</button>
<span id="estado" role="status">Preparando el mapa…</span></main><script>${script}</script></body></html>\n<!--\n${avisos.join('\n\n').replaceAll('--','- -')}\n-->\n`);
