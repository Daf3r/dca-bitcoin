// Lo que los módulos necesitan saber del nivel de efectos (ver efectos.js, que lo deja en `html[data-efectos]`).
/** «todos», «esenciales» o «ninguno». */
export const nivelEfectos = () => document.documentElement.dataset.efectos ?? 'todos';
/** Sin animación: se muestra directamente el estado final. */
export const sinMovimiento = () => nivelEfectos() === 'ninguno';
/** Adornos de ambiente (estrellas, niebla, parallax…): solo con «todos». */
export const conAmbiente = () => nivelEfectos() === 'todos';
/**
 * (642) Los tiempos y las curvas de la interfaz, en milisegundos: lo corto (irse, un botón), lo medio (llegar) y lo largo (una hoja entera).
 * Son los mismos que `--m-corto`, `--m-medio`, `--m-largo`, `--m-llega`, `--m-va`, `--m-cambia` y `--m-asoma` de styles.css. La escena tiene los suyos (`--t-…`).
 */
export const CORTO = 160, MEDIO = 260, LARGO = 340, LLEGA = 'cubic-bezier(0.2, 0.9, 0.2, 1)', VA = 'cubic-bezier(0.3, 0, 0.7, 1)', CAMBIA = 'cubic-bezier(0.4, 0, 0.2, 1)', ASOMA = 'cubic-bezier(0.3, 1.4, 0.5, 1)';
/**
 * Cambia la pantalla con la transición nativa del navegador (`document.startViewTransition`) donde existe y hay movimiento;
 * donde no, simplemente la aplica. `fn` es lo que cambia la pantalla (puede correr un instante después de la llamada).
 */
export function conTransicion(fn) {
  if (typeof document.startViewTransition !== 'function' || sinMovimiento() || document.visibilityState !== 'visible') { fn(); return; }
  let cambio;
  try { cambio = document.startViewTransition(fn); } catch { fn(); return; }
  // Un segundo toque cancela la animación anterior, no su actualización.
  // No repetir fn (puede guardar) ni ocultar errores de la actualización.
  // Tampoco es un error girar el teléfono o cambiar el tamaño a mitad del paso (InvalidStateError).
  cambio.ready.catch(error => { if (error.name !== 'AbortError' && error.name !== 'InvalidStateError') throw error; });
}

// Dejar al navegador un fotograma antes de continuar. Si la pestaña
// pasa a segundo plano, el temporizador evita que se quede esperando.
export function dejarPintar() {
  return new Promise((fin) => {
    const cuadro = requestAnimationFrame(() => {
      clearTimeout(limite);
      setTimeout(fin, 0);
    });
    const limite = setTimeout(() => { cancelAnimationFrame(cuadro); fin(); }, 100);
  });
}

// Viajar al mismo paisaje desde el libro o desde una invitación. El módulo
// diferido y la hoja no conocen la URL de la página ni sus datos.
let cargaLente;
export async function abrirLente(boton, opciones={}) {
  if (boton.hasAttribute('aria-busy') || document.querySelector('#d-lente[open]')) return;
  // (501) Con el valle en 3D no se abre el panorama dibujado: se va al valle, a la plaza o a la cumbre con su día entero.
  if (document.documentElement.hasAttribute('data-tresd') && !opciones.ambiente) {
    location.assign(opciones.iniciar === 'familia' ? '/ambiente?lugar=cumbre&pasa=1' : `/ambiente?lugar=${opciones.zona === 'plaza' ? 'plaza' : 'cumbre'}`);
    return;
  }
  boton.setAttribute('aria-busy','true');
  if (!cargaLente) {
    const recurso=nombre=>{
      const url=new URL(nombre,import.meta.url);
      url.search=new URL(import.meta.url).search;
      return url.href;
    };
    const estilo=document.createElement('link');
    estilo.rel='stylesheet';
    estilo.href=recurso('./lente.css');
    const hoja=new Promise((ok,fallo)=>{
      estilo.onload=ok;
      estilo.onerror=fallo;
      document.head.append(estilo);
    });
    cargaLente=Promise.all([import(recurso('./lente.js')),hoja]).catch(e=>{
      estilo.remove();
      cargaLente=null;
      throw e;
    });
  }
  try {
    const [camara]=await cargaLente;
    if (!document.hidden && boton.isConnected && !boton.closest('[hidden],dialog:not([open])') &&
        !document.documentElement.matches('[data-discreto],[data-reposo]')) camara.abrir(boton,opciones);
  } catch {
    const aviso=document.createElement('span');
    aviso.setAttribute('role','status');
    aviso.textContent='No se pudo abrir la cámara. Vuelve a intentarlo.';
    boton.after(aviso);
    setTimeout(()=>aviso.remove(),4800);
  } finally {boton.removeAttribute('aria-busy');}
}

// La cubierta puede pedir el turno al entregar el libro. El valle decide
// de nuevo cuando ya está en pantalla, también si cambió la preferencia.
export const quietudCalle=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
export function modoCalle(host) {
  const raiz=document.documentElement;
  const {turno}=raiz.dataset;
  const descansa=raiz.hasAttribute('data-reposo')||turno==='ss-silencio'||turno==='d-velitas';
  return turno==='d-vacio'||descansa&&host.closest('[hidden]')?'fuera':
    conAmbiente()&&!quietudCalle?.matches&&!descansa?'calle-viva':'calle-quieta';
}
// Si la descarga sigue en curso, WebKit puede repetirla en cada import().
// Compartir también la espera. Una vez cargado, el montaje vuelve a ser
// síncrono al girar o al cambiar de turno.
const talleresCalle=new Map();
export function tallerCalle(modo) {
  if(talleresCalle.has(modo))return talleresCalle.get(modo);
  const url=new URL('./'+modo+'.js',import.meta.url);
  url.search=new URL(import.meta.url).search;
  const taller={modulo:null,pendiente:null};
  taller.pendiente=import(url.href).then(modulo=>{
    taller.modulo=modulo;
    return modulo;
  },error=>{
    talleresCalle.delete(modo);
    throw error;
  });
  talleresCalle.set(modo,taller);
  return taller;
}
/** (642) Lo que se corre de un sitio a otro en la interfaz (ventanas, avisos, lo que se despliega): quieto también si el sistema lo pide, aunque aquí se haya elegido «todos». */
export const interfazQuieta = () => sinMovimiento() || Boolean(quietudCalle?.matches);
