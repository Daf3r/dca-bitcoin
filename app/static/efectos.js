// Cuánta animación quiere esta persona, aplicado ANTES de pintar (script clásico y bloqueante en <head>, como tema.js).
// Tres niveles efectivos, que el CSS y los módulos leen de `html[data-efectos]`:
//   «todos»       todo: los efectos ambientales (estrellas, niebla, parallax…) y los de la acción;
//   «esenciales»  solo lo que acompaña a una acción (la subida de «Tú», la celebración, el conteo), sin adornos;
//   «ninguno»     sin animación: se ve el estado final.
// La preferencia se recuerda por dispositivo: «auto» (por defecto) decide sola —«ninguno» si el sistema pide movimiento
// reducido, «esenciales» si el teléfono es modesto o pidió ahorrar datos, «todos» si no—, o una de las tres a mano.
// Además se pausa lo que no se ve: con la pestaña oculta (`data-oculta`) o con la escena fuera de la pantalla
// (`data-escena-fuera`), el CSS pone en pausa las animaciones, que retoman donde iban; y, mientras se desliza, el ambiente de la
// escena (`data-desliza`, ver abajo).
(() => {
  const CLAVE = 'libro.efectos';
  const NIVELES = ['todos', 'esenciales', 'ninguno'];
  const raiz = document.documentElement;
  // (Rendimiento iPhone) Para medir en el aparato técnica por técnica: `/medir?sin=capas,velo,pausa,bruma` apaga esas técnicas
  // (`html[data-sin]`): «capas», la escena en capas (montana.js); «velo», el velo como capa propia (CSS); «pausa», el ambiente quieto
  // al deslizar (abajo). «Bruma» devuelve el desenfoque de la sierra lejana en el teléfono (CSS).
  // «Nativo» mantiene las capas pero calcula el movimiento con JavaScript. Solo en /medir y solo en esta
  // pestaña (lo guarda sessionStorage: «Medir otra vez» lo conserva; `/medir?sin=` lo quita). «Medir este aparato» lo dice en el
  // texto del aparato. La app normal nunca lo lee.
  try {
    if (location.pathname === '/medir') {
      const q = new URLSearchParams(location.search);
      if (q.has('sin')) sessionStorage.setItem('libro.sin', q.get('sin') || '');
      const sin = (sessionStorage.getItem('libro.sin') || '').split(',').map((x) => x.trim()).filter((x) => ['capas', 'velo', 'pausa', 'bruma', 'nativo'].includes(x));
      if (sin.length) raiz.dataset.sin = sin.join(' ');
    }
  } catch { /* sin almacenamiento: se mide con todo */ }
  // (Campamento 17) La app sale con `<html data-pestanas>` ya puesto (es lo normal: por pestañas) para que la escena tenga su alto
  // definitivo desde el primer pintado; quien eligió «Todo junto» lo quita aquí, antes de pintar (pestanas.js lo mantiene después).
  // `data-boton`: en este dispositivo flota el botón «Anotar» (la última cuenta que entró aquí era la de quien anota; lo guarda
  // cuenta.js en `libro.rol`). Es solo una pista para el alto de la escena; quién puede escribir lo decide siempre el servidor.
  try {
    const visita = raiz.hasAttribute('data-visita');
    if (!visita && localStorage.getItem('libro.pestanas') === 'todo') raiz.removeAttribute('data-pestanas');
    const rol = visita ? null : localStorage.getItem('libro.rol');
    if (rol === 'admin') raiz.setAttribute('data-boton', '');
    // `data-lector`: aquí entró por última vez alguien que solo mira; la página le habla «del libro» desde el primer pintado.
    if (rol === 'lector') raiz.setAttribute('data-lector', '');
  } catch { /* sin almacenamiento: por pestañas y sin pista */ }
  // (Campamento 21B) La app abierta con `#tv` entra directo en la tele: se marca antes de pintar (si no, se vería un instante la página
  // normal). Solo en la app: la entrada (`/login#tv`, adonde lleva una sesión caducada) no es la tele.
  if (location.pathname === '/' && location.hash === '#tv') raiz.dataset.tv = '1';
  const sistema = matchMedia('(prefers-reduced-motion: reduce)');
  const ahorro = matchMedia('(prefers-reduced-data: reduce)');

  const preferencia = () => {
    try {
      const v = localStorage.getItem(CLAVE);
      return NIVELES.includes(v) ? v : 'auto';
    } catch {
      return 'auto';
    }
  };
  /** Teléfono modesto: poca memoria o pocos núcleos, o la persona pidió ahorrar datos. Es una pista, no una certeza: la preferencia manda. */
  const ligero = () => {
    const c = navigator.connection;
    return Boolean(
      c?.saveData || ahorro.matches ||
      (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2),
    );
  };
  const efectivo = () => {
    // La pantalla compartida puede tener varios espectadores. Respetar
    // el ajuste del sistema sin modificar el del libro en este aparato.
    if (sistema.matches && (raiz.hasAttribute('data-solo-paisaje') || raiz.hasAttribute('data-visita'))) return 'ninguno';
    const pref = preferencia();
    if (pref !== 'auto') return pref;
    if (sistema.matches) return 'ninguno';
    return ligero() ? 'esenciales' : 'todos';
  };
  function aplicar() {
    const nivel = efectivo();
    const antes = raiz.dataset.efectos;
    raiz.dataset.efectos = nivel;
    if (ligero()) raiz.dataset.ligero = '1'; else delete raiz.dataset.ligero;
    if (antes && antes !== nivel) window.dispatchEvent(new CustomEvent('efectos', { detail: nivel }));
  }
  function fijar(pref) {
    try {
      if (NIVELES.includes(pref)) localStorage.setItem(CLAVE, pref);
      else localStorage.removeItem(CLAVE);
    } catch { /* sin almacenamiento: vale solo para esta visita */ }
    aplicar();
  }
  sistema.addEventListener('change', aplicar);
  ahorro.addEventListener('change', aplicar);
  // La red también emite cambios de latencia. Solo el ahorro de datos
  // altera los permisos de descarga y la preferencia automática.
  const conexion = navigator.connection;
  let ahorraDatos = Boolean(conexion?.saveData);
  conexion?.addEventListener?.('change', () => {
    if (Boolean(conexion.saveData) === ahorraDatos) return;
    ahorraDatos = !ahorraDatos;
    aplicar();
  });
  aplicar();
  // (499) ¿Hay tarjeta gráfica? El valle en 3D viene encendido, y sin ella se queda el dibujo. Se mira una vez y el sí se recuerda en el
  // aparato: tresd.js vuelve a mirar (`tarjeta(true)`) antes de montar, por si ya no la hay.
  let hay = null;
  function tarjeta(otraVez = false) {
    if (hay !== null && !otraVez) return hay;
    let recordada = false;
    try { recordada = !otraVez && localStorage.getItem('libro.tarjeta') === '1'; } catch { /* sin almacenamiento: se mira cada vez */ }
    if (recordada) { hay = true; return hay; }
    try {
      const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
      const info = gl?.getExtension('WEBGL_debug_renderer_info');
      hay = Boolean(gl) && !(info && /SwiftShader|llvmpipe|softpipe|Software Rasterizer|Basic Render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)));
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch { hay = false; }
    try {
      if (hay) localStorage.setItem('libro.tarjeta', '1');
      else localStorage.removeItem('libro.tarjeta');
    } catch { /* se volverá a mirar */ }
    return hay;
  }
  /** Lo que se eligió en este aparato: «3d», «2d» o nada (lo de siempre: 3D si se puede). `?valle=` vale para una visita, y `?motor=` pide el dibujo. */
  function valleElegido() {
    const q = new URLSearchParams(location.search);
    if (q.has('valle') || q.has('motor')) return q.get('valle') ?? '2d';
    try { return localStorage.getItem('libro.tresd'); } catch { return null; }
  }
  // (650, 656) Qué mapa se ve en 3D: el que diga el servidor (`data-mundo`; sin él, el valle de siempre) o, en esta pestaña, el que se pidió con `?mundo=`, que
  // sigue al pasar al Modo ambiental o a la tele. Cada mapa es otro archivo, con su nombre, y solo se baja el que toca.
  const mapa = (() => {
    const pide = new URLSearchParams(location.search).get('mundo');
    let cual = raiz.dataset.mundo ?? 'valle';
    try {
      if (pide === cual) sessionStorage.setItem('libro.mundo', cual);
      else if (pide) sessionStorage.removeItem('libro.mundo'); // ese mapa no existe
      cual = sessionStorage.getItem('libro.mundo') ?? cual;
    } catch { /* sin memoria, lo que diga la página */ }
    if (cual === 'valle') return undefined;
    raiz.dataset.mapa = cual; // para los estilos: su montaña no empieza donde la del valle
    return { valle: `valle-3d-${cual}`, mallas: cual === 'tortuga' || cual === 'islas' ? '' : `/${cual}.bin` }; // (830, 901) ni la tortuga ni las islas traen mallas esculpidas
  })();
  /** (656) El mapa al que se acaba de cambiar en esta pestaña, o nada. La página se pinta ya con las nubes cerradas; las abre nubes.js. */
  const cambio = (() => {
    try {
      const [cual, hace] = (sessionStorage.getItem('libro.cambio') ?? '').split(' ');
      sessionStorage.removeItem('libro.cambio');
      return cual && Date.now() - Number(hace) < 20_000 ? cual : '';
    } catch { return ''; }
  })();
  if (cambio && raiz.dataset.efectos !== 'ninguno') {
    raiz.style.setProperty('--nb-fase', `${-(Date.now() % 10_000)}ms`);
    raiz.dataset.nubes = 'cerradas';
  }
  /** El módulo del valle en 3D (`montar`), con la versión de quien lo pide. @param {string} de su `import.meta.url` */
  function moduloDelValle(de) {
    const url = new URL(`./${mapa?.valle ?? 'valle-3d'}.js`, de);
    url.search = new URL(de).search;
    return url.href;
  }
  // Mientras el valle en 3D llega se ve su foto, desde el primer pintado, y no el dibujo: `data-espera3d` (la quita tresd.js).
  /** ¿Se va a ver el valle en 3D en este aparato? En la entrada lo pregunta el portón, y solo cuando ya se está escribiendo (648). */
  function enTresD() {
    const elegido = valleElegido();
    return raiz.dataset.efectos === 'todos' && !ahorraDatos && !raiz.dataset.sin && elegido !== '2d' && (elegido === '3d' || tarjeta());
  }
  /** (656) Donde no hay 3D, un mapa se ve en su foto y no en el dibujo, que es de la montaña del valle. `?motor=` y `?valle=2d` sí piden el dibujo, y uno en obra no tiene la suya. */
  const enlace = new URLSearchParams(location.search);
  const conFoto = Boolean(raiz.dataset.mundo) && raiz.dataset.mundo === raiz.dataset.mapa && !raiz.hasAttribute('data-obra') && !enlace.has('motor') && enlace.get('valle') !== '2d';
  if (location.pathname !== '/login' && conFoto && !enTresD()) raiz.dataset.fija = raiz.dataset.espera3d = '';
  if (location.pathname !== '/login' && enTresD()) {
    raiz.dataset.espera3d = '';
    // (506) El valle se va bajando desde ya, detrás de lo demás: antes no se pedía hasta tener la portada entera, y pesa.
    const v = new URL(document.currentScript.src).search;
    const valle = mapa?.valle ?? 'valle-3d', adelanta = (que) => document.head.append(Object.assign(document.createElement('link'), { fetchPriority: 'low', ...que }));
    for (const n of raiz.hasAttribute('data-solo-paisaje') ? [valle] : [valle, 'paisaje-3d', 'dia-3d', 'fechas-3d', 'en-el-pueblo']) adelanta({ rel: 'modulepreload', href: `/${n}.js${v}` });
    if (mapa?.mallas) adelanta({ rel: 'preload', as: 'fetch', crossOrigin: 'anonymous', href: mapa.mallas + v });
  }
  // Una carga costosa puede ocupar más que la duración de la transición.
  // Esperar solo las entradas de este panel. Las animaciones ambientales
  // duran indefinidamente y los cambios rápidos cancelan la entrada previa.
  function alTerminar(panel, nombres, fin) {
    if (raiz.dataset.efectos === 'ninguno' || !panel.getAnimations) { fin(); return; }
    requestAnimationFrame(() => {
      const entradas = panel.getAnimations({ subtree:true }).filter(a => nombres.includes(a.animationName));
      Promise.allSettled(entradas.map(a => a.finished)).then(fin);
    });
  }
  window.libroEfectos = { preferencia, efectivo, ligero, fijar, alTerminar, tarjeta, sinTarjeta: () => hay === false, valleElegido, enTresD, conFoto, cambio, moduloDelValle };

  // Pausar lo que no se ve.
  const alVisibilidad = () => {
    if (document.visibilityState === 'hidden') raiz.dataset.oculta = '1'; else delete raiz.dataset.oculta;
  };
  document.addEventListener('visibilitychange', alVisibilidad);
  alVisibilidad();
  document.addEventListener('DOMContentLoaded', () => {
    const escena = document.querySelector('.escena');
    // Solo los cambios de hojas pueden cubrir o destapar otra ilustración.
    // Los cambios de texto, dibujos y animaciones del libro no intervienen.
    if (document.getElementById('dh-postal')) {
      const pausarTapados=()=>{
        const tapa=(id,selector)=>document.getElementById(id)?.toggleAttribute('data-tras-dialogo',!!document.querySelector(selector));
        tapa('dh-postal','body > dialog[open]');
        tapa('m-laguna','#d-fauna[open]');
        tapa('pu-paisaje','#d-fauna[open],#d-tiempo[open],#d-almanaque[open]');
        tapa('dv-taller','#proyeccion[open]');
      };
      new MutationObserver(cambios=>{
        if(cambios.some(c=>c.target.localName==='dialog'))pausarTapados();
      }).observe(document.body,{attributeFilter:['open'],subtree:true});
      // La proyección y el paseo crean y quitan su propio dialog.
      new MutationObserver(cambios=>{
        if(cambios.some(c=>[...c.addedNodes,...c.removedNodes].some(e=>e.localName==='dialog')))pausarTapados();
      }).observe(document.body,{childList:true});
      pausarTapados();
    }
    if (!escena || !('IntersectionObserver' in window)) return;
    // 145 · En el dock, subirAlInicio deja 56 px del valle bajo la
    // minicabecera opaca. Usar el mismo margen que scroll-padding-top
    // evita animar toda la ladera por esa rendija. El mirador de visitas
    // no lleva cabecera. Sin medir el layout al desplazar.
    const margen = document.getElementById('minicab') ? '-60px 0px 0px' : '0px';
    new IntersectionObserver((entradas) => {
      if (entradas.at(-1).isIntersecting) delete raiz.dataset.escenaFuera; else raiz.dataset.escenaFuera = '1';
    }, {rootMargin:margen}).observe(escena);
    // El Diario y la galería tienen pequeñas animaciones que solo viven a la vista.
    const ilustraciones = new IntersectionObserver(entradas => {
      for (const e of entradas) e.target.toggleAttribute('data-visible', e.isIntersecting);
    });
    for (const panel of document.querySelectorAll('#dia-grabado,#dh-objeto,#dh-peli')) ilustraciones.observe(panel);
    // Entrada única por tarjeta. El contenido sigue visible sin JavaScript.
    const tarjetas = new IntersectionObserver((entradas) => {
      for (const { target, isIntersecting } of entradas) {
        if (!isIntersecting) continue;
        tarjetas.unobserve(target);
        if (raiz.dataset.efectos !== 'todos' || target.matches(':focus-within')) continue;
        target.toggleAttribute('data-aparece', true);
        alTerminar(target, ['pagina-llega','dh-sube','dh-rotulo'], () => target.removeAttribute('data-aparece'));
      }
    });
    for (const tarjeta of document.querySelectorAll('.tramo, .diario, .rep-ganancia, .rep-const, .dh-hoy, .capsulas, .rep-anios, #dh-cifras, #dh-cordillera')) tarjetas.observe(tarjeta);
    // (Rendimiento iPhone) Mientras se desliza con la escena a la vista, el ambiente que se repite sin fin (estrellas, nubes,
    // luciérnagas, humo…) se queda quieto (`data-desliza` en la escena; la lista está en styles.css) y retoma donde iba 200 ms después
    // del último desplazamiento. Safari pinta esas animaciones en el procesador: cada una repinta su trozo de la escena, y en cada
    // fotograma del desplazamiento eso se sumaba al resto. Lo que acompaña a una acción (la subida de «Tú», la celebración) no se pausa.
    let quieta = 0;
    const soltar = () => { delete escena.dataset.desliza; };
    addEventListener('scroll', () => {
      if (raiz.dataset.escenaFuera && !escena.dataset.desliza) return; // fuera de la vista ya está en pausa
      if (raiz.dataset.sin?.includes('pausa')) return; // (para medir: /medir?sin=pausa)
      if (!escena.dataset.desliza) escena.dataset.desliza = '1';
      clearTimeout(quieta);
      quieta = setTimeout(soltar, 200);
    }, { passive: true });
  });
})();
