export function plantilla(script,hash) {
  const css=`
  *{box-sizing:border-box}
  :root{font:16px/1.5 system-ui,sans-serif;color:#163a42;color-scheme:light}
  body{margin:0;isolation:isolate;background:#0f3640}
  #motor,canvas,.fondo{position:fixed;inset:0;width:100%;height:100%;z-index:-3}
  .fondo{z-index:-2;pointer-events:none}
  main{display:grid;align-items:center;min-height:100vh;min-height:100svh;padding:clamp(14px,5vw,88px)}
  section{width:min(100%,490px);min-width:0;background:#fffcf4;box-shadow:0 16px 60px #04202a48;border-radius:23px;padding:clamp(18px,3vw,38px)}
  h1{margin:14px 0;font:600 clamp(30px,4vw,42px)/1.06 Georgia,serif;letter-spacing:-1px;outline:none}
  .numero{letter-spacing:2px;color:#80512f;font-weight:760;font-size:12px}
  p{margin:0 0 23px;color:#456066}label{display:block;font-size:14px;font-weight:650;margin:11px 0}
  select,button{font:600 16px/1.25 system-ui,sans-serif;display:block;width:100%;border:1px solid #baa98f;
    border-radius:13px;padding:13px;min-height:50px;background:#fff;color:#163a42;cursor:pointer}
  select{margin-top:5px;font-weight:500}button:hover{filter:brightness(.965)}
  button:disabled{opacity:.5;cursor:default}button:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid #358e99;outline-offset:3px}
  .accion{background:#ffb45a;color:#3c230b;border:none}small{display:block;font-size:14px;color:#49636a;margin:15px 0 0}
  progress{display:block;width:100%;height:13px;accent-color:#167366;margin:30px 0}
  .acciones{display:flex;gap:12px;margin:15px 0 0;flex-wrap:wrap}.acciones button{flex:1 1 155px}
  #fin{width:min(100%,920px)}textarea{background:#142e36;color:#f5f7ed;font:13px/1.55 ui-monospace,monospace;
    border:0;border-radius:12px;padding:16px;resize:vertical;width:100%;height:clamp(190px,39vh,560px);white-space:pre}
  [hidden]{display:none}section:not([hidden]){position:relative}
  @media(max-width:640px){main{padding-top:14vh}section{margin:auto}}
  `;
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src ${hash(script)}; style-src ${hash(css)}; worker-src blob:; img-src data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'">
  <title>Mapas · Prueba de rendimiento</title><style>${css}</style></head><body><div id="motor"></div>
  <svg class="fondo" viewBox="0 0 1440 940" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="c" x2="0" y2="1"><stop stop-color="#10404e"/><stop offset=".56" stop-color="#5d9198"/>
    <stop offset="1" stop-color="#ffcb85"/></linearGradient>
    <pattern id="mar" width="180" height="76" patternUnits="userSpaceOnUse"><path d="M0 9h112m22 24h25M17 42h54m30 16h27M47 70h60" stroke="#9ac9b1" opacity=".23" stroke-width="2" stroke-linecap="round"/></pattern></defs>
  <rect width="1440" height="940" fill="url(#c)" opacity=".96"/>
  <circle cx="1070" cy="316" r="141" fill="#ffe6ac" opacity=".08"/><circle cx="1070" cy="316" r="110" fill="#ffe6ac" opacity=".14"/>
  <circle cx="1070" cy="316" r="81" fill="#ffe1a0"/>
  <g fill="none" stroke="#ffefcb" stroke-width="3" stroke-linecap="round"><path d="M900 216q15 1 20 12q12-12 23-8M878 245q11 1 16 10q7-8 17-5M1212 352q14-7 26 3q7-12 20-15"/></g>
  <path d="M0 565L213 317 496 518 629 374 755 474 809 412 914 339 1038 462 1114 407 1236 489 1440 322V940H0Z" fill="#426e77"/>
  <path d="M784 450L914 339 987 411 945 394 928 406 885 386 872 411 847 413Z" fill="#e7d8af"/>
  <path d="M0 660L295 405 618 580 802 494 969 561 1176 489 1336 354 1440 407V940H0Z" fill="#315961"/>
  <path d="M0 695Q298 590 730 610Q984 638 1295 543L1440 499V940H0Z" fill="#153e49"/>
  <path d="M0 661Q744 619 1131 636T1440 612V940H0Z" fill="#2b6069"/>
  <path d="M0 664Q744 625 1131 642T1440 619V940H0Z" fill="url(#mar)"/>
  <path d="M923 646h236m-166 13h99m-70 18h63m-102 22h139m-101 25h67m-40 33h11" fill="none" stroke="#e6bc75" stroke-linecap="round" stroke-width="4" opacity=".6"/>
  <path d="M0 940V655Q580 604 832 772Q1164 945 1440 701V940Z" fill="#0c323e"/>
  <path d="M1195 678l40 2 18-3-7 10h-43Z" fill="#092c34"/><path d="M1225 675l-23-4 23-36ZM1229 675l19-3-19-25Z" fill="#ffe4ab"/>
  </svg>
  <main>
  <section id="inicio"><div class="numero">LIBRO DCA &nbsp; / &nbsp; 894</div><h1 tabindex="-1">Los mapas a prueba</h1>
  <p>Compara el día despejado y la lluvia en la misma portada. La prueba usa datos ficticios y funciona sin conexión.</p>
  <label>Recorrido<select id="modo"></select></label><label id="cual" hidden>Mapa<select id="mapa"></select></label>
  <button id="iniciar" class="accion">Empezar la prueba</button><small id="duracion"></small></section>
  <section id="midiendo" hidden><div class="numero" id="contador"></div><h1 id="nombre" tabindex="-1"></h1>
  <div id="etapa" role="status"></div><progress id="avance" value="0" max="1" aria-label="Avance"></progress>
  <p>El dibujo se oculta para evitar destellos entre comparaciones. Mantén esta pestaña visible y del mismo tamaño.</p>
  <button id="cancelar">Detener · Esc</button></section>
  <section id="fin" hidden><div class="numero">INFORME LOCAL</div><h1 tabindex="-1" id="resultado"></h1><p id="resumen"></p>
  <textarea id="texto" readonly aria-label="Informe de los mapas"></textarea>
  <div class="acciones"><button id="copiar" class="accion">Copiar resultado</button><button id="guardar">Guardar texto</button><button id="volver">Volver al inicio</button></div>
  <small>Una señal para repetir requiere otra pasada. Las medidas se solapan y no se suman.</small></section>
  </main><script>${script}</script></body></html>`;
}
