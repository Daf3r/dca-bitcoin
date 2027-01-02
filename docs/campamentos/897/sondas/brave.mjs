// node docs/campamentos/897/sondas/brave.mjs > /tmp/Leer-897.html
import {createHash} from 'node:crypto';
import {promedios897} from './promedios.mjs';
import {leeArchivo897,pagina897} from './lee-archivo.mjs';
const hash=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const js=[promedios897,leeArchivo897,pagina897].map(f=>f.toString()).join('\n').replaceAll('\r\n','\n')+'\npagina897();';
const css=`*{box-sizing:border-box}
:root{color:#1c3435;background:#f4f3ed;font:16px/1.55 system-ui,sans-serif;--verde:#0a6053;--linea:#cdd5cc}
body{margin:0}main{max-width:960px;margin:30px auto;padding:0 25px 40px}
header,.sub{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
header{padding-bottom:16px;border-bottom:1px solid var(--linea);text-transform:uppercase;letter-spacing:.11em;font-size:.76rem;font-weight:700}
header span{color:var(--verde);background:#d9e9df;border-radius:5px;padding:6px 11px}
h1,h2{font:500 clamp(2.1rem,6.4vw,3.75rem)/1.04 Georgia,serif;letter-spacing:-.037em;text-wrap:balance;margin:.7em 0 .38em}
h2{font-size:clamp(1.85rem,5vw,2.38rem)}p{max-width:74ch;margin:10px 0 16px}
button,label{cursor:pointer;display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:10px 18px;border:1px solid var(--verde);background:var(--verde);color:white;font:600 1rem system-ui,sans-serif;border-radius:7px}
button:focus-visible,summary:focus-visible,input:focus-visible+label{outline:3px solid #9a5208;outline-offset:4px}
button:hover,label:hover{filter:brightness(.93)}button+button{color:var(--verde);background:#fff}
#limpiar{border:0;background:none;color:var(--verde);text-decoration:underline}
input{position:absolute;opacity:0;width:1px;height:1px}
input:disabled+label{opacity:.65;cursor:wait}
.caja{background:#fffefa;border:1px solid var(--linea);border-radius:14px;margin:24px 0 14px;padding:22px clamp(16px,4vw,32px)}
.drop{display:flex;align-items:center;gap:14px 18px;flex-wrap:wrap}
.drop span,small,footer{color:#506465;font-size:.88rem}
small{display:block;margin:13px 0 0}summary{font-weight:650;color:var(--verde);cursor:pointer}
li+li{margin-top:.45em}
#estado{font-weight:600;color:#573814;margin:15px 0 4px}
dl{background:#103f3e;color:#eff8f3;display:grid;gap:1px;grid-template-columns:repeat(3,1fr);border-radius:12px;padding:22px 12px;margin:0 0 24px}
dl div{padding:0 14px}dl div+div{border-left:1px solid #467671}dt{font-size:.9rem;color:#ceebe3}
dd{font:600 clamp(1.4rem,4vw,2.35rem)/1.3 system-ui,sans-serif;margin:4px 0 0;font-variant-numeric:tabular-nums}
.tabla{overflow:auto;background:white;border:1px solid var(--linea);border-radius:10px;margin:20px 0}
table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:.91rem}
th,td{text-align:right;white-space:nowrap;padding:9px 15px;border-bottom:1px solid #e3e8e3}
th:first-child{text-align:left}th[scope=row],thead th:first-child{background:white;position:sticky;left:0}
thead th,thead th:first-child,th[colspan]{background:#e0eae4;color:#204d45}th[colspan]{white-space:normal}
tr:last-child>*{border-bottom:none}td:nth-child(3){background:#f5faf7;font-weight:600}
textarea{width:100%;resize:vertical;margin-top:10px;color:inherit;font-size:.9rem}
footer{border-top:1px solid var(--linea);margin-top:27px;padding-top:17px}
@media(max-width:610px){main{margin:18px auto;padding:0 16px 25px}dl{grid-template-columns:1fr;padding:8px 18px}dl div,dl div+div{display:flex;justify-content:space-between;align-items:center;border:0;padding:7px 0}dl div+div{border-top:1px solid #467671}th,td{padding:8px}ol{padding-left:20px}header{font-size:.7rem}.drop>*:not(input){width:100%}}
`;
const csp="default-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; script-src "+hash(js)+"; style-src "+hash(css);
process.stdout.write(`<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>897 · Lectura local de rendimiento</title><style>${css}</style></head>
<body><main>
<header><b>Libro DCA &nbsp; / &nbsp; 897</b><span>Lectura sin conexión</span></header>
<h1>¿Qué cambia al deslizar?</h1>
<p>Compara el reposo y el recorrido con el mismo cálculo. La traza se queda en esta pestaña. El resumen solo contiene medidas y etiquetas fijas.</p>
<div class="caja">
<div class="drop"><input type="file" id="archivo" accept=".gz,.json,application/gzip,application/json"><label for="archivo">Elegir traza local</label>
<span>o arrastra aquí un archivo .json o .json.gz</span></div>
<small>La traza puede incluir información privada. Nunca la envíes ni la subas al repositorio.</small>
<p id="estado" role="status"></p>
</div>
<details><summary>Cómo grabar un recorrido en Brave</summary>
<ol>
<li>En una ventana de escritorio abre la pantalla <b>/medir</b> de la app. Mantén el mismo mapa, tamaño, zoom y nivel. Usa un libro de prueba. Al terminar, la propia app puede registrar la medición en su servidor.</li>
<li>Abre Rendimiento en las herramientas de desarrollo, en una ventana aparte. Desactiva las capturas y las limitaciones de CPU y de red. Espera a que el paisaje esté listo.</li>
<li>Empieza a grabar. En la app pulsa Empezar una sola vez y deja que transcurran la cuenta atrás y los siete segundos completos de bajada y vuelta. Evita tocar la página. Puedes conservar el tramo de tele en la traza. El lector solo toma la portada.</li>
<li>Detén la grabación en Rendimiento. Guarda la traza local de esa pestaña. Este lector necesita los nombres de las funciones y distingue <code>paso</code> de <code>medir.js</code>. El archivo se analiza aquí mismo.</li>
<li>Para repetir, conserva la ventana y las condiciones de la primera grabación. La propia grabación añade trabajo. Evita comparar una pasada grabada con otra sin grabar.</li>
</ol></details>
<section id="resultado" hidden>
<div class="sub"><h2 id="titulo" tabindex="-1">Llamadas por segundo</h2><button id="limpiar">Borrar la lectura</button></div>
<dl><div><dt>Reposo</dt><dd id="reposo"></dd></div><div><dt>Recorrido</dt><dd id="gesto"></dd></div><div><dt>Cambio</dt><dd id="cambio"></dd></div></dl>
<p>El tiempo se toma a la entrada de la función de animación. Puede diferir del instante que le comunica el navegador. El compositor y la tarjeta trabajan también por separado.</p>
<div class="drop"><button id="guardar">Guardar resumen</button><button id="copiar">Copiar cifras</button></div>
<div class="tabla" tabindex="0" role="region" aria-label="Medidas por tramo"><table>
<thead><tr><th>Medida</th><th>Reposo</th><th>Recorrido</th><th>Bajada</th><th>Fondo</th><th>Vuelta</th></tr></thead><tbody id="cuenta"></tbody>
</table></div>
<p>P95 es el tiempo que incluye el 95 % de los intervalos. El recorrido incluye la bajada, la parte más baja y la vuelta. Se dejan márgenes entre tramos para separar los cruces.</p>
<p>Un guion indica que falta una señal fiable. <code>DrawFrame</code> cuenta solicitudes del compositor para el proceso. Los milisegundos indican tiempo cubierto por eventos, sin duplicar solapamientos dentro de cada fila. Una fila puede incluir a otra. El ráster agrupa los hilos del proceso. Estos valores no miden potencia ni tiempo de GPU.</p>
<details id="detalle"><summary>Revisar el texto que se comparte</summary><textarea id="texto" readonly rows="12" aria-label="Resumen sin información de la página"></textarea></details>
</section>
<footer>Solo se interpreta el desplazamiento automático de la app. Una traza por sí sola permite buscar pistas. Para demostrar la causa hay que repetir la comparación cambiando un único factor y retirándolo después.</footer>
</main><script>${js}</script></body></html>`);
