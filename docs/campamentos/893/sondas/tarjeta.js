// Campamento 893. Ejecutar en la consola de la portada ya abierta. Escape cancela.
// Solo usa el módulo de la propia página. No lee el libro, no guarda ni envía el resultado.
(async () => {
  'use strict';
  const id = 'sonda-tarjeta-893';
  if (document.getElementById(id)) return 'Cierra la prueba anterior.';
  const enlace = [...document.querySelectorAll('link[rel="modulepreload"]')].find(a => {
    const u = new URL(a.href);
    return u.origin === location.origin && u.pathname === '/tresd.js';
  });
  const orilla = enlace && (await import(enlace.href)).orilla3d;
  const v = orilla?.valle(), puesto = v?.tele?.presta;
  if (!puesto?.r || !v.enPortada || !v.llego || document.hidden || document.querySelector('dialog[open]')) {
    return 'Abre la portada en 3D. Cierra las ventanas de la app y espera a que pare la cámara.';
  }
  const { r, e, cam } = puesto, gl = r.getContext(), lienzo = r.domElement;
  if (!lienzo.isConnected || !gl || gl.isContextLost() || r.xr?.isPresenting || r.getRenderTarget()) {
    return 'Hace falta el lienzo 3D activo en la portada.';
  }
  const inicio = performance.now(), ahora = () => performance.now() - inicio;
  const ctrl = new AbortController(), {signal} = ctrl;
  const panel = document.createElement('div');
  panel.id = id;
  Object.assign(panel.style, {position:'fixed', inset:'0', zIndex:'2147483647', background:'rgba(13,28,37,.98)',
    color:'white', display:'grid', placeContent:'center', justifyItems:'center', textAlign:'center',
    font:'16px/1.5 system-ui', padding:'16px', gap:'14px', overflow:'auto', boxSizing:'border-box'});
  const titulo = document.createElement('strong'), texto = document.createElement('div');
  titulo.textContent = 'Prueba de la tarjeta gráfica';
  const boton = (nombre,alPulsar) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = nombre;
    Object.assign(b.style, {background:'#fcce82', color:'#112633', padding:'10px 20px', borderRadius:'12px', font:'inherit'});
    b.onclick = alPulsar;
    return b;
  };
  const detener = () => ctrl.abort('Cancelada. Puedes volver a probar.');
  const parar = boton('Detener · Esc', detener);
  panel.append(titulo, texto, parar);
  document.body.append(panel);
  texto.textContent = 'Observando el movimiento normal…';
  parar.focus({preventScroll:true});
  const cancelar = () => ctrl.abort('Cambió la ventana o el contexto. Repite en una pestaña visible.');
  const limite = setTimeout(() => ctrl.abort('Se acabó el minuto. Prueba otra vez con la portada estable.'),58000);
  window.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); detener(); }
  }, {capture:true,signal});
  window.addEventListener('resize', cancelar, {signal});
  document.addEventListener('visibilitychange', cancelar, {signal});
  lienzo.addEventListener('webglcontextlost', cancelar, {signal});
  const {ancho,alto,nivel} = v.info;
  const valida = () => {
    if (signal.aborted) throw signal.reason;
    if (!lienzo.isConnected || gl.isContextLost() || orilla.valle() !== v ||
        lienzo.width !== ancho || lienzo.height !== alto || v.info.nivel !== nivel || !v.enPortada || !v.llego) {
      throw 'Cambió el mapa, la vista, la calidad o el tamaño. Espera un momento y repite.';
    }
  };
  function cuadro() {
    valida();
    return new Promise((resolve,reject) => {
      const alParar = () => { cancelAnimationFrame(n); reject(signal.reason); };
      const n = requestAnimationFrame(t => {
        signal.removeEventListener('abort',alParar);
        try { valida(); resolve(t); } catch (error) { reject(error); }
      });
      signal.addEventListener('abort',alParar,{once:true});
    });
  }

  // Una consulta para el cuadro entero, incluidas las pasadas anidadas. Sin esperas de la GPU.
  let ext, disjunta = false, perdidas = 0;
  const cola = [];
  function iniciaGPU() {
    ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    if (ext && gl.getQuery(ext.TIME_ELAPSED_EXT,gl.CURRENT_QUERY)) ext = null;
    if (ext) gl.getParameter(ext.GPU_DISJOINT_EXT);
  }
  function recoge() {
    if (!ext || disjunta) return;
    // GPU_DISJOINT_EXT se comprueba después de la disponibilidad y de nuevo al terminar.
    const fin = cola.length;
    for (let i=0;i<fin;i++) {
      const [q,f] = cola[0];
      if (!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)) break;
      const ns = gl.getQueryParameter(q,gl.QUERY_RESULT);
      if (Number.isFinite(ns) && ns > 0) f.gpu = ns / 1e6;
      else perdidas++;
      gl.deleteQuery(q);
      cola.shift();
    }
    if (gl.getParameter(ext.GPU_DISJOINT_EXT)) disjunta = true;
  }
  function cronometra(f, dibuja) {
    const q = ext && !disjunta && cola.length < 48 && gl.createQuery();
    if (q) gl.beginQuery(ext.TIME_ELAPSED_EXT,q);
    else if (ext && !disjunta) perdidas++;
    try { dibuja(); }
    finally {
      if (q) { gl.endQuery(ext.TIME_ELAPSED_EXT); cola.push([q,f]); }
    }
    f.ll = r.info.render.calls;
    f.tri = r.info.render.triangles;
  }
  const pct = (a,p=.5) => a.length ? a.slice().sort((x,y)=>x-y)[Math.ceil(p*a.length)-1] : NaN;
  const media = a => a.reduce((s,x)=>s+x,0)/a.length;
  const n = (x,d=2) => Number.isFinite(x) ? x.toFixed(d) : '—';
  const tiempos = a => disjunta ? [] : a.map(f=>f.gpu).filter(Number.isFinite);
  const reloj = a => a.map(f=>f.dt).filter(t=>t>0);
  const fps = a => 1000/media(reloj(a));
  const lineas = [], visitas = [], pares = [];
  let pausa = false, lago, refleja, vista, pendiente;
  const render = r.render, enviar = r.renderBufferDirect;
  const sinEspejo = () => {};
  const vacio = [];
  // El primer tramo observa el reloj de la app. Se captura una toma en que sí se renovó el espejo.
  async function observa() {
    let actual;
    r.render = function (escena,camara) {
      if (actual) {
        if (escena === e && camara !== cam && r.getRenderTarget() === lago?.getRenderTarget()) actual.espejo = true;
        return render.apply(this,arguments);
      }
      if (escena !== e || camara !== cam || r.getRenderTarget() || pausa) return render.apply(this,arguments);
      const f = actual = {t:performance.now(), sombra:!!r.shadowMap.needsUpdate, espejo:false};
      try { cronometra(f,()=>render.call(this,escena,camara)); }
      finally { actual = null; }
      visitas.push(f);
      if (ahora() > 2100 && (f.espejo || ahora() > 3600)) {
        // Pausar en la microtarea, una vez que terminó el cuadro real.
        queueMicrotask(() => {
          if (signal.aborted || r.render === render || orilla.valle() !== v) return;
          pausa = true;
          v.pausa(true);
        });
      }
    };
    try {
      while (!pausa && ahora()<5500) { await cuadro(); recoge(); }
    } finally { r.render = render; }
    if (!pausa) throw 'La portada no está dibujando. Comprueba que el 3D está activo y a la vista.';
    for (let i=1;i<visitas.length;i++) visitas[i-1].dt = visitas[i].t - visitas[i-1].t;
  }

  // Se cuenta después del recorte de visible.js. Cada id corresponde a UNA instancia de material.
  function censo() {
    const mapa = new Map(), clima = e.children.find(o=>o.userData?.lejos && o.hoy && typeof o.pon==='function');
    const gotas = new Set();
    for (const i of [0,4]) clima?.children[i]?.traverse(o=>gotas.add(o));
    r.renderBufferDirect = function(c,s,g,m,o) {
      if (c!==cam) return enviar.apply(this,arguments);
      const antes = r.info.render.calls, tri = r.info.render.triangles;
      const res = enviar.apply(this,arguments);
      if (r.info.render.calls === antes) return res;
      if (!mapa.has(m)) {
        const familia = m.isMeshLambertMaterial?'Lambert':m.isShaderMaterial?'Shader':
          m.isMeshBasicMaterial?'Basic':m.isSpriteMaterial?'Sprite':m.isPointsMaterial?'Points':'otro';
        mapa.set(m,{m,familia,ll:0,tri:0,capas:new Set()});
      }
      const f = mapa.get(m), u = m.uniforms || {};
      f.ll += r.info.render.calls - antes;
      f.tri += r.info.render.triangles - tri;
      if (m.transparent) f.capas.add('transparentes');
      if (o===lago) f.capas.add('agua');
      if (u.uNube && (g.attributes.en && g.attributes.dato || m.fragmentShader?.includes('vDato') && m.vertexShader?.includes('vVe'))) {
        f.capas.add(m.transparent?'nubes-velos':'nubes-cuerpo');
      }
      if (gotas.has(o)) f.capas.add('lluvia');
      if (o.isInstancedMesh && m.transparent && (
        (m.isMeshLambertMaterial && m.opacity===.86 && typeof o.mueve==='function') ||
        (u.uNube && o.userData?.pon && m.fragmentShader?.includes('vAlto')))) f.capas.add('humo');
      if (o.userData?.suelo) f.capas.add('suelo');
      return res;
    };
    try { r.info.reset(); render.call(r,e,cam); }
    finally { r.renderBufferDirect = enviar; }
    return [...mapa.values()].sort((a,b)=>b.tri-a.tri || b.ll-a.ll);
  }

  // A y B dibujan la misma toma. Por defecto se reutilizan el espejo y la sombra.
  // Ninguna malla nueva, cambio de tamaño del lienzo ni cambio permanente de calidad.
  function pinta(t,quita,f) {
    const ocultos = quita ? t.lista : vacio;
    const mitad = quita && t.tipo === 'area';
    try {
      for (const a of ocultos) a.m.visible = false;
      if (mitad) r.setViewport(vista[0],vista[1],vista[2]*Math.SQRT1_2,vista[3]*Math.SQRT1_2);
      if (lago) lago.onBeforeRender = t.tipo==='reflejo' && !quita ? refleja : sinEspejo;
      r.shadowMap.needsUpdate = t.tipo==='sombras' && !quita;
      r.info.reset();
      cronometra(f,()=>render.call(r,e,cam));
    } finally {
      for (const a of ocultos) a.m.visible = true; // solo entran los visibles del censo
      if (mitad) r.setViewport(...vista);
      if (lago) lago.onBeforeRender = refleja;
      r.shadowMap.needsUpdate = pendiente;
    }
  }
  async function compara(t,fin) {
    const tam = (fin-ahora())/4;
    const a = [], b = [], bordes = [[],[]], reservas = [];
    let tic = await cuadro();
    for (let i=0;i<4;i++) {
      const quita = i===1 || i===2;
      const hasta = fin - (3-i)*tam;
      // Se descarta el primer intervalo de cada bloque. El resultado de una consulta
      // puede tardar varios cuadros y siempre se asigna al cuadro que la emitió.
      let j = 0;
      while (ahora() < hasta) {
        const f = {};
        pinta(t,quita,f);
        const nuevo = await cuadro();
        f.dt = nuevo-tic;
        tic = nuevo;
        recoge();
        if (f.dt <= 0) continue;
        if (j++ === 0) { reservas[i] = f; continue; }
        (quita ? b : a).push(f);
        if (!quita) bordes[i===0 ? 0 : 1].push(f);
      }
    }
    // Con un solo cuadro por bloque se conserva la consulta individual, nunca su intervalo.
    for (const [i,f] of reservas.entries()) {
      if (!f) continue;
      const control = i===0 || i===3, grupo = control ? bordes[i===0?0:1] : b;
      if (grupo.length < 2) {
        delete f.dt;
        grupo.push(f);
        if (control) a.push(f);
      }
    }
    pares.push({t,a,b,bordes});
  }
  function informe() {
    const mapa = ['valle','reino','remiendo','tortuga','islas'].find(k=>k===(document.documentElement.dataset.mapa || document.documentElement.dataset.mundo || 'valle'));
    const crono = !ext?'no disponible':disjunta?'descartado por discontinuidad': 'EXT (ms)';
    const info = v.info;
    lineas.push('893 v1 · '+(mapa || 'portada')+' · '+ancho+'×'+alto+' px · nivel '+nivel+
      ' · '+info.geometrias+' geometrías · '+info.texturas+' texturas · '+info.programas+' programas',
      'GPU '+crono+' · consultas sin resultado '+(perdidas+cola.length)+' · '+n(ahora()/1000,1)+' s',
      'En vivo · '+visitas.length+' cuadros · '+n(fps(visitas),1)+' cuadros/s · p95 intervalo '+n(pct(reloj(visitas),.95))+' ms',
      'En vivo · clase | n | llamadas | triángulos | GPU p50 / p95 ms');
    for (const s of [false,true]) for (const m of [false,true]) {
      const l = visitas.filter(f=>f.sombra===s && f.espejo===m);
      if (l.length) lineas.push([s ? (m?'sombra+reflejo':'sombra') : m?'reflejo':'normal',l.length,
        pct(l.map(f=>f.ll)),pct(l.map(f=>f.tri)),n(pct(tiempos(l)))+' / '+n(pct(tiempos(l),.95))].join(' | '));
    }
    lineas.push('Toma fija · A completo del ensayo / B sin lo indicado. Los ahorros no se suman.',
      'Capa o id [envíos,tri del censo] | n A/B | llamadas evitadas | tri evitados | GPU A/B ms p50 | ahorro ms | deriva A ms | cuadros/s A/B | p95 intervalo ms A/B | n GPU A/B');
    for (const {t,a,b,bordes} of pares) {
      const g = tiempos(a), h = tiempos(b), [izq,der] = bordes.map(tiempos);
      const ll = pct(a.map(f=>f.ll)) - pct(b.map(f=>f.ll));
      const tri = pct(a.map(f=>f.tri)) - pct(b.map(f=>f.tri));
      const dif = pct(g)-pct(h), deriva = Math.abs(pct(izq)-pct(der));
      const fiable = Math.min(g.length,h.length)>=8 && izq.length>=3 && der.length>=3 && Math.abs(dif)>deriva;
      const cambio = t.tipo==='area' || t.tipo==='sombras' || ll>0;
      const par = (x,y,d) => n(x,d)+'/'+n(y,d);
      lineas.push([t.nombre,a.length+'/'+b.length,n(ll,0),n(tri,0),par(pct(g),pct(h)),
        cambio ? n(dif)+(Number.isFinite(dif) && !fiable?'?':'') : 'sin contraste',n(deriva),
        par(fps(a),fps(b),1),par(pct(reloj(a),.95),pct(reloj(b),.95)),g.length+'/'+h.length].join(' | '));
    }
    lineas.push('— sin medida. ? muestra corta o diferencia dentro de la deriva. GPU ausente ≠ coste cero.',
      'El ritmo de la toma fija incluye el navegador. No equivale a los cuadros/s de la app.');
    return lineas.join('\n');
  }

  async function sesion() {
    iniciaGPU();
    lago = e.children.find(o=>o.isReflector && o.material?.uniforms?.uAgua);
    refleja = lago?.onBeforeRender;
    await observa();
    valida();
    pendiente = r.shadowMap.needsUpdate;
    vista = r.getViewport({copy:q=>q.toArray()});
    if (lago) lago.onBeforeRender = sinEspejo;
    r.shadowMap.needsUpdate = false;
    let materiales;
    try { materiales = censo(); }
    finally {
      if (lago) lago.onBeforeRender = refleja;
      r.shadowMap.needsUpdate = pendiente;
    }
    if (!materiales.length) throw 'El lienzo no envió materiales. Vuelve a la portada y repite.';
    const lista = [];
    const agrega = (nombre,tipo,grupo=[]) => lista.push({nombre,tipo,lista:grupo});
    agrega('renovar sombra en reposo','sombras');
    if (visitas.at(-1)?.espejo) agrega('renovar reflejo','reflejo');
    else lineas.push('Reflejo sin renovación en la captura.');
    agrega('mitad de píxeles del viewport','area');
    for (const tipo of ['nubes-cuerpo','nubes-velos','humo','agua','lluvia','transparentes','suelo']) {
      const grupo = materiales.filter(a=>a.capas.has(tipo));
      if (grupo.length) agrega(tipo,'capa',grupo);
      else lineas.push(tipo+' · sin envío identificado en esta toma.');
    }
    for (const fam of new Set(materiales.map(a=>a.familia))) {
      agrega('familia '+fam,'familia',materiales.filter(a=>a.familia===fam));
    }
    const fases = lista.length;
    // Descarta la primera entrada en cada camino, donde puede haber compilación diferida.
    for (const t of lista.slice(0,3)) { await cuadro(); pinta(t,false,{}); recoge(); }
    materiales.forEach((a,i)=>agrega(['M'+(i+1),a.familia,...a.capas,'['+a.ll+','+a.tri+']'].join(' '),'material',[a]));
    for (let i=0;i<lista.length;i++) {
      if (ahora()>53600) {
        for (const t of lista.slice(i)) lineas.push(t.nombre+' · solo censo, sin tiempo para el contraste.');
        break;
      }
      const t = lista[i];
      if (i<fases || (i-fases)%10===0) texto.textContent = i<fases ? 'Comparando · '+t.nombre :
        'Materiales · '+(1+i-fases)+' de '+materiales.length;
      const plazo = i<fases ? (25400-ahora())/(fases-i) : (53800-ahora())/(lista.length-i);
      await compara(t,ahora()+Math.max(0,plazo));
    }
    while (ext && !disjunta && cola.length && ahora()<55500) { await cuadro(); recoge(); }
    recoge();
    return informe();
  }
  let resultado, bien = false;
  try {
    resultado = await sesion();
    bien = true;
  } catch (error) {
    resultado = typeof error==='string' ? error : 'La medición se interrumpió. Vuelve a la portada y repite.';
  } finally {
    clearTimeout(limite);
    ctrl.abort();
    r.render = render;
    r.renderBufferDirect = enviar;
    if (lago) lago.onBeforeRender = refleja;
    if (!gl.isContextLost()) for (const [q] of cola) gl.deleteQuery(q);
    if (pausa && !puesto.apagado) {
      if (vista && !gl.isContextLost() && lienzo.width===ancho && lienzo.height===alto) {
        r.setViewport(...vista);
        r.shadowMap.needsUpdate = pendiente;
        r.info.reset();
      }
      v.pausa(false);
    }
  }
  parar.remove();
  titulo.textContent = bien ? 'Prueba terminada' : 'Prueba interrumpida';
  texto.textContent = bien ? 'Copia solo este texto. La portada vuelve a moverse.' : resultado;
  if (bien) {
    const caja = document.createElement('textarea');
    caja.value = resultado;
    caja.readOnly = true;
    caja.setAttribute('aria-label','Resultado de la prueba de la tarjeta');
    Object.assign(caja.style,{display:'block',width:'min(85vw, 880px)',height:'40vh',font:'13px monospace',
      background:'#f6fbfe',color:'#14262f',padding:'10px'});
    const copiar = boton('Copiar resultado',async () => {
      caja.focus(); caja.select();
      try { await navigator.clipboard.writeText(caja.value); copiar.textContent = 'Copiado'; }
      catch { copiar.textContent = 'Pulsa Ctrl+C o ⌘C'; }
    });
    panel.append(caja,copiar);
  }
  panel.append(boton('Cerrar',()=>panel.remove()));
  console.log(resultado);
  return resultado;
})();
