// Los talleres trabajan sobre un dibujo ya agrupado. No guardan estados
// en el libro ni en el aparato. Al regresar solo entregan un índice.
import { entero, fechaCorta, fechasDeMes } from './lib.js';
import { arbol, campanas, cielo, corte, ESTACIONES, fotoDelCielo, imagen, piedras, semanaEnTelar, telar } from './arte-taller.js';
import { estacionDe } from './arte-viajes.js';
import { emblemaHistoria } from './arte-historia.js';
import { destelloRio } from './arte-piedras.js';
import { R } from './estado.js';
import { proyectar } from './proyeccion.js';
import { tocarPasos } from './sonido.js';
import { alIrse } from './ventanas.js';

const suma = (lista, campo) => lista.reduce((t,x)=>t+x[campo],0);
const fecha = f => fechaCorta(f)+' '+f.slice(0,4);
const cuando = s => s.desde === s.hasta ? fecha(s.desde) : fecha(s.desde)+' – '+fecha(s.hasta);
const cuenta = n => entero(n)+(n===1?' compra':' compras');
const sats = n => entero(n)+' sats';
const signo = n => (n>0?'+':'')+sats(n);
const tope = (i,n) => Math.max(0,Math.min(n-1,i));
const talleres = { tronco:semilla, constelacion:trazar, torre:apilar, manta:tejer, estratos:compararMeses, partitura:dueto };

export function explorar(vista, obra, elegido, ancla, volver) {
  const d = document.createElement('dialog');
  d.id = 'dv-taller';
  d.dataset.taller = vista;
  d.setAttribute('aria-labelledby','dv-nombre');
  d.setAttribute('aria-describedby','dv-guia');
  d.innerHTML = `<div class="dv-cab"><div><span class="dv-k">Galería del valle</span><h2 id="dv-nombre"></h2></div>
    <button type="button" id="dv-cerrar" autofocus aria-label="Cerrar taller"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path stroke="currentColor" stroke-linecap="round" stroke-width="2" d="m3 3 12 12M15 3 3 15"/></svg></button></div>
    <div id="dv-escena"><svg viewBox="0 0 640 480" aria-hidden="true" focusable="false"></svg></div>
    <div id="dv-mesa">
      <section id="dv-ficha" aria-live="polite" aria-atomic="true"><span class="dv-k" id="dv-periodo"></span>
        <strong id="dv-grande"></strong><span id="dv-cifra"></span></section>
      <div id="dv-elecciones"></div>
      <div id="dv-campos"></div>
      <div id="dv-acciones"></div>
      <p id="dv-guia"></p>
      <div id="dv-pie"><button type="button" id="dv-volver"></button>
        <button type="button" id="dv-otra" aria-controls="dv-destinos" aria-expanded="false">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.8" fill="none"/><path fill="currentColor" d="M18 6 14 14 6 18 10 10Z"/></svg>Otra obra
        </button>
      </div>
      <div id="dv-destinos" hidden><span id="dv-dia" class="dv-k"></span></div>
    </div>`;
  const el = id=>d.querySelector('#dv-'+id);
  const svg = el('escena').firstElementChild;
  const anunciar = (periodo,grande,cifra) => {
    el('periodo').textContent = periodo;
    el('grande').textContent = grande;
    el('cifra').textContent = cifra;
  };
  // La foto de la escena se queda puesta mientras cambia el dibujo de encima.
  const pintar = dibujo => { svg.innerHTML = dibujo; };
  const escena = cual => { svg.setAttribute('class','foto foto-gal-'+cual+(svg.classList.contains('dv-tactil')?' dv-tactil':'')); };
  const boton = (id,texto,accion,grupo='acciones') => {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'dv-'+id;
    b.textContent = texto;
    b.addEventListener('click', accion);
    el(grupo).append(b);
    return b;
  };
  const opciones = (nombre,etiquetas,accion) => {
    const grupo = el('elecciones');
    grupo.setAttribute('role','group');
    grupo.setAttribute('aria-label',nombre);
    const botones = etiquetas.map((t,i)=>boton('op-'+i,t,()=>accion(i),'elecciones'));
    return i=>botones.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  };
  const campo = (id,nombre,n,accion) => {
    const fila = document.createElement('label');
    fila.className = 'dv-campo';
    const texto = document.createElement('span'), valor = document.createElement('b');
    texto.textContent = nombre;
    const r = document.createElement('input');
    r.type = 'range';
    r.id = 'dv-'+id;
    r.min = '1';
    r.max = String(n);
    r.disabled = n===1;
    r.setAttribute('aria-label',nombre);
    r.addEventListener('input',()=>accion(Number(r.value)-1));
    fila.append(texto,valor,r);
    el('campos').append(fila);
    return (i,leyenda)=>{
      valor.textContent = leyenda;
      r.value = String(i+1);
      r.setAttribute('aria-valuetext',leyenda);
      r.style.setProperty('--avance', (n===1 ? 100 : 100*i/(n-1))+'%');
    };
  };
  const toque = f => {
    svg.classList.add('dv-tactil');
    svg.addEventListener('click', e=>{
      const matriz = svg.getScreenCTM();
      if (matriz) f(new DOMPoint(e.clientX,e.clientY).matrixTransform(matriz.inverse()),e.target);
    });
  };
  let destino = elegido, pausa = ()=>{}, salio = false;
  // 162 · Un día de compra real, también al cambiar entre meses, semanas
  // y piedras agrupadas. El comienzo de la semana puede caer en otro año.
  let periodo, dia;
  const obraOriginal = (i,texto,parte=obra.lista[i]) => {
    destino = i;
    el('volver').textContent = texto;
    periodo = parte;
    el('otra').hidden = !(parte.n || parte.nCompras);
    el('otra').setAttribute('aria-expanded','false');
    el('destinos').hidden = true;
  };
  el('otra').onclick = ()=>{
    if (!el('destinos').hidden) {
      el('otra').setAttribute('aria-expanded','false');
      el('destinos').hidden = true;
      return;
    }
    pausa();
    const {desde,hasta} = typeof periodo.mes==='string'?fechasDeMes(periodo.mes):periodo;
    dia = ancla && ancla>=desde && ancla<=hasta ? ancla : null;
    if (!dia) {
      for (const c of R.items) {
        if (c.tipo!=='venta' && c.fecha>=desde && c.fecha<=hasta && (!dia||c.fecha<dia)) dia=c.fecha;
      }
    }
    if (!dia) return;
    if (!el('destinos').querySelector('button')) {
      const nombres = {tronco:'Cámara',constelacion:'Constelación',torre:'Piedras',manta:'Manta',estratos:'Río',partitura:'Partitura'};
      for (const [id,nombre] of Object.entries(nombres)) {
        if (id===vista) continue;
        const b=boton('ir-'+id,nombre,()=>salir(destino,id),'destinos');
        b.insertAdjacentHTML('afterbegin',emblemaHistoria(id));
      }
    }
    el('dia').textContent = 'Seguir el '+fecha(dia);
    el('destinos').hidden=false;
    el('otra').setAttribute('aria-expanded','true');
    el('destinos').scrollIntoView({block:'nearest'});
  };
  function suspender() { if (document.hidden) pausa(); }
  function salir(i,otra) {
    if (salio) return;
    salio = true;
    document.removeEventListener('visibilitychange',suspender);
    pausa();
    d.close();
    alIrse(d,()=>d.remove());
    volver(i,otra,dia);
  }
  const cerrar = ()=>salir(null);
  el('cerrar').onclick = cerrar;
  el('volver').onclick = ()=>salir(destino);
  d.addEventListener('cancel',e=>{ e.preventDefault(); cerrar(); });
  d.addEventListener('close',cerrar);
  d.addEventListener('click',e=>{
    if (e.target!==d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) cerrar();
  });
  const titulo = (nombre,guia)=>{
    el('nombre').textContent = nombre;
    el('guia').textContent = guia;
  };
  talleres[vista]({obra,lista:obra.lista,elegido,ancla,titulo,anunciar,pintar,escena,boton,opciones,campo,toque,obraOriginal,el,svg,
    alPausar:f=>{ pausa = f; }});
  document.body.append(d);
  document.addEventListener('visibilitychange',suspender);
  d.showModal();
  return cerrar;
}

// Recorrido explícito y finito. Las pausas y los cambios con el dedo
// cancelan también el siguiente paso programado.
function secuencia(ui, nombre, leer, mover, ultimo) {
  let alarma = null;
  const reproducir = ui.boton('reproducir',nombre,()=>{
    if (alarma!==null) { parar(); return; }
    if (leer()===ultimo) mover(0);
    reproducir.textContent='Pausar';
    alarma = setTimeout(avanzar,600);
  });
  reproducir.hidden = ultimo===0;
  function parar() {
    clearTimeout(alarma);
    alarma = null;
    reproducir.textContent=nombre;
  }
  function avanzar() {
    mover(Math.min(ultimo,leer()+Math.ceil((ultimo+1)/60)));
    if (leer()===ultimo) parar();
    else alarma = setTimeout(avanzar,Math.max(260,Math.min(850,10000/ultimo)));
  }
  ui.alPausar(parar);
  return parar;
}

function semilla(ui) {
  const {lista:meses,elegido} = ui;
  let activos = 0;
  const actividad = meses.map(m=>{ if (m.nCompras) activos++; return activos; });
  let i = elegido<0 ? meses.length-1 : elegido;
  if (ui.ancla) {
    const origen = meses.findIndex(m=>m.mes===ui.ancla.slice(0,7));
    if (origen>=0) i=origen;
  }
  // Las cuatro estaciones, pedidas de antemano: al recorrer los meses no parpadea ninguna.
  for (const e of ESTACIONES) new Image().src = imagen('foto-gal-'+e);
  const pico = meses.reduce((a,b)=>a.comprados>=b.comprados?a:b);
  ui.titulo('El árbol de las estaciones','La copa gana ramas cada mes con compras. Los frutos dorados son extras, hasta doce por mes.');
  const actualizar = ui.campo('mes','Mes',meses.length,j=>{ parar(); ir(j); });
  const parar = secuencia(ui,'Ver crecer',()=>i,ir,meses.length-1);
  const max = ui.boton('pico','Mes con más sats',()=>{ parar(); ir(pico.i); });
  max.hidden = meses.length===1;
  function ir(j) {
    i = j;
    const m = meses[i], vivos = actividad[i];
    const estacion = estacionDe(m.mes);
    ui.escena(estacion);
    ui.pintar(arbol(m,estacion,(i+1)/meses.length,vivos/activos));
    actualizar(i,m.nombre);
    ui.anunciar(cuenta(m.nCompras)+' en el mes',sats(m.comprados),`${vivos} de ${i+1} meses con compras · ${m.nExtras} extra en este mes`);
    ui.obraOriginal(i,'Ver este mes en la cámara',m);
  }
  ir(i);
}

// La pantalla grande recibe únicamente la forma elegida, sin magnitudes,
// fechas ni el resto de las estrellas. No hay un trazo guardado en la tele.
function proyectarCielo(puntos) {
  const indices=puntos.map((_,i)=>i);
  proyectar({
    n:puntos.length, aumento:true,
    dibujar(i,zoom) {
      const [x,y]=puntos[i];
      const marco=zoom ? `${tope(x-160,321)} ${tope(y-120,241)} 320 240` : '0 0 640 480';
      return { titulo:'Un cielo propio',svg:`<svg viewBox="${marco}" focusable="false">${cielo(puntos,indices,i,true)}</svg>` };
    },
  });
}

function trazar(ui) {
  const {lista,elegido} = ui;
  // Historia ya dimensiona la espiral. El taller solo traduce el círculo al cielo de la foto, por encima de la cumbre.
  const puntos = lista.map(e=>[Math.round(320+(e.x-.5)*540),Math.round(122+(e.y-.5)*196),e.mag]);
  ui.escena('cielo');
  let i = Math.max(0,elegido);
  const dibujo = elegido<0?[]:[i];
  const brillantes = lista.slice().sort((a,b)=>b.sats-a.sats).slice(0,7).map(x=>x.i).sort((a,b)=>a-b);
  ui.titulo('Un cielo propio','Toca estrellas para unirlas o elige una con la barra. Cada estrella se cuenta una sola vez.');
  const actualizar = ui.campo('estrella','Estrella',lista.length,j=>{ i=j; pintar(); });
  function unir() {
    if (!dibujo.includes(i)) dibujo.push(i);
    pintar();
  }
  const anadir = ui.boton('unir','Unir',unir);
  const deshacer = ui.boton('deshacer','Deshacer',()=>{ dibujo.pop(); i=dibujo.at(-1)??0; pintar(); });
  ui.boton('brillo','Más brillantes',()=>{ dibujo.splice(0,dibujo.length,...brillantes); i=dibujo.at(-1); pintar(); });
  const limpiar = ui.boton('limpiar','Borrar trazo',()=>{ dibujo.length=0; pintar(); });
  const tv = ui.boton('tv','Ver en TV',()=>proyectarCielo(dibujo.map(j=>[puntos[j][0],puntos[j][1],.5])));
  const postal = ui.boton('postal','Guardar cielo sin cifras',async()=>{
    const datos = await fotoDelCielo(puntos,dibujo.slice());
    if (!datos) return;
    const url = URL.createObjectURL(datos);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cielo-del-valle.jpg';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  });
  ui.toque(({x,y})=>{
    let menor = 42**2, j = -1;
    puntos.forEach(([a,b],k)=>{ const d=(a-x)**2+(b-y)**2; if (d<menor) { menor=d; j=k; } });
    if (j<0) return;
    i=j;
    unir();
  });
  function pintar() {
    const grupo = dibujo.map(j=>lista[j]);
    ui.pintar(cielo(puntos,dibujo,i));
    actualizar(i,`${i+1} / ${lista.length} · ${cuando(lista[i])}`);
    ui.anunciar(dibujo.length ? 'En el trazo · '+cuenta(suma(grupo,'n')) : 'Elige el primer punto',sats(dibujo.length?suma(grupo,'sats'):lista[i].sats),
      'Estrella '+(i+1)+' · '+cuenta(lista[i].n)+' · '+sats(lista[i].sats));
    deshacer.disabled = limpiar.disabled = tv.disabled = postal.disabled = !dibujo.length;
    anadir.disabled = dibujo.includes(i);
    ui.obraOriginal(i,'Ver esta estrella');
  }
  pintar();
}

function apilar(ui) {
  const {lista,elegido} = ui;
  let i = elegido<0 ? lista.length-1 : elegido;
  let acumulado = 0;
  const avances = lista.map(p=>acumulado+=p.sats);
  const marcas = [25,50,75,100];
  const cruces = marcas.map(m=>avances.findIndex(s=>100*s>=acumulado*m));
  ui.titulo('La torre del río','Elige una piedra o un porcentaje. El total suma las compras sin descontar salidas.');
  const marcar = ui.opciones('Porción de los sats comprados',marcas.map(m=>m+'%'),k=>{ parar(); ir(cruces[k],k); });
  ui.el('elecciones').hidden = lista.length===1;
  if (lista.length===1) ui.el('guia').textContent='La primera piedra marca el comienzo de la torre.';
  const actualizar = ui.campo('piedra','Piedra',lista.length,j=>{ parar(); ir(j); });
  const parar = secuencia(ui,'Construir',()=>i,ir,lista.length-1);
  const poner = ui.boton('poner','Añadir piedra',()=>{ parar(); ir(i+1); });
  const quitar = ui.boton('quitar','Quitar piedra',()=>{ parar(); ir(i-1); });
  poner.hidden = quitar.hidden = lista.length===1;
  const {sitios}=ui.obra;
  ui.escena('piedras');
  ui.pintar(piedras(lista,sitios));
  const piezas=Array.from(ui.svg.querySelectorAll('.rio-canto'));
  const cima=ui.svg.querySelector('.rio-marca');
  let anterior;
  ui.toque((_,objetivo)=>{
    parar();
    const indice=piezas.indexOf(objetivo.closest('.rio-canto'));
    ir(indice<0?(i+1)%lista.length:indice);
  });
  function ir(j,k=cruces.lastIndexOf(j)) {
    i = tope(j,lista.length);
    const p = lista[i];
    marcar(k);
    // Sólo cambia el tramo añadido o retirado. El río conserva su fase.
    const desde=anterior==null?0:Math.min(i,anterior)+1;
    const hasta=anterior==null?lista.length-1:Math.max(i,anterior);
    for(let t=desde;t<=hasta;t++) {
      if (t<=i) piezas[t].removeAttribute('display');
      else piezas[t].setAttribute('display','none');
    }
    if (anterior!=null) piezas[anterior].firstElementChild.classList.remove('dv-cae');
    if (anterior==null || i>anterior) piezas[i].firstElementChild.classList.add('dv-cae');
    anterior=i;
    cima.innerHTML=k>=0?destelloRio(sitios[i]):'';
    actualizar(i,`${i+1} / ${lista.length} · ${cuando(p)}`);
    ui.anunciar(`${Math.floor(100*avances[i]/acumulado)}% del total comprado`,sats(avances[i]),`Esta piedra · ${cuenta(p.n)} · ${signo(p.sats)}`);
    poner.disabled = i===lista.length-1;
    quitar.disabled = !i;
    ui.obraOriginal(i,'Ver esta piedra');
  }
  ir(i);
}

// Las semanas están ordenadas de lunes a domingo. El corte entre años
// (también la semana 53) no rompe un hilo. Una pausa no es una racha.
function tejer(ui) {
  const {lista,elegido} = ui;
  const tramos = ui.obra.grupos.filter(t=>t.tipo==='racha');
  const mejor = tramos.reduce((a,b)=>a.b-a.a>=b.b-b.a?a:b);
  let i;
  ui.escena('telar h-manta');
  ui.titulo('El hilo dorado','El hilo une semanas seguidas con compras. Toca un rombo para ver su racha o una raya para visitar una pausa.');
  const actualizar = ui.campo('semana','Semana',lista.length,ir);
  // Se puede tejer también cuando el libro solo tiene una racha.
  let alarma=null, fin=-1;
  const seguir = ui.boton('tejer','Tejer racha',()=>{
    if (alarma!==null) { ir(i); return; }
    const tramo=tramos.find(t=>t.a<=i && t.b>=i)??mejor;
    fin=tramo.b;
    ir(tramo.a,true);
    if (i===fin) return;
    seguir.textContent='Pausar';
    const salto=Math.ceil((fin-i)/48);
    const paso = ()=>{
      ir(Math.min(fin,i+salto),true);
      if (i<fin) alarma=setTimeout(paso,240);
      else pausa();
    };
    alarma=setTimeout(paso,320);
  });
  function pausa() {
    clearTimeout(alarma);
    alarma=null;
    seguir.textContent='Tejer racha';
  }
  ui.alPausar(()=>{ if (alarma!==null) ir(i); });
  const racha = ui.boton('racha','Racha más larga',()=>ir(mejor.b));
  racha.hidden = tramos.length===1;
  seguir.hidden = mejor.a===mejor.b;
  const ultima = ui.boton('reciente','Más reciente',()=>ir(tramos.at(-1).b));
  ultima.hidden = tramos.at(-1)===mejor;
  const anterior = ui.boton('antes','Anterior',()=>ir(tramos.findLast(t=>t.b<i).b));
  const siguiente = ui.boton('despues','Siguiente',()=>ir(tramos.find(t=>t.a>i).a));
  anterior.hidden = siguiente.hidden = tramos.length===1;
  ui.toque(p=>{
    const indice = semanaEnTelar(lista.length,i,p);
    if (indice>=0) ir(indice);
  });
  function ir(j,tejiendo=false) {
    if (!tejiendo) pausa();
    i = j;
    const hilo = tramos.find(t=>t.a<=i && t.b>=i);
    const a=hilo?.a??i, b=hilo?.b??i, n=b-a+1;
    anterior.disabled = tramos[0].b>=a;
    siguiente.disabled = tramos.at(-1).a<=b;
    ui.pintar(telar(lista,hilo?a:-1,hilo?(tejiendo?i:b):-1,i));
    actualizar(i,cuando(lista[i]));
    if (tejiendo && i<fin) {
      ui.anunciar('En el telar',(i-a+1)+' de '+n+' semanas',cuenta(lista[i].n)+' · '+sats(lista[i].sats));
    } else if (hilo) ui.anunciar(hilo===mejor?'Racha más larga':hilo===tramos.at(-1)?'Última racha':'Racha',n+(n===1?' semana':' semanas')+' · '+sats(hilo.sats),
      fecha(lista[a].desde)+' – '+fecha(lista[b].hasta)+' · '+cuenta(hilo.n));
    else if(ui.obra.grupos.at(-1)?.tipo==='curso' && i===lista.length-1)ui.anunciar('En curso','Semana abierta',cuando(lista[i]));
    else ui.anunciar('Pausa','Semana sin compras',cuando(lista[i]));
    ui.obraOriginal(i,'Ver esta semana');
  }
  ir(elegido<0?mejor.b:elegido);
}

function compararMeses(ui) {
  const {lista,elegido} = ui;
  let b = elegido<0?lista.length-1:elegido, a = b>0?b-1:0, modo = 0;
  if (!b && lista.length>1) a=1;
  const solo = lista.length===1;
  const cero = {nombre:'Inicio',comprados:0,vendidos:0,satsExtra:0,saldoFin:0};
  const variables = ['comprados','vendidos','saldoFin'];
  ui.escena('muelles');
  ui.titulo(solo?'El primer muelle':'Entre dos muelles','');
  const marcar = ui.opciones('Qué comparar',['Compras','Ventas','Saldo'],j=>{ modo=j; pintar(); });
  const desde = ui.campo('izquierda','Izquierda',lista.length,j=>{ a=j; pintar(); });
  const hasta = ui.campo('derecha','Derecha',lista.length,j=>{ b=j; pintar(); });
  if (!solo) {
    ui.boton('extremos','Primer y último mes',()=>{ a=0; b=lista.length-1; pintar(); });
    ui.boton('invertir','Intercambiar',()=>{ [a,b]=[b,a]; pintar(); });
  }
  function pintar() {
    const izq = solo?cero:lista[a], der = lista[b], campo = variables[modo];
    const diferencia = der[campo]-izq[campo];
    marcar(modo);
    ui.el('guia').textContent = ['Verde y oro suman las compras del mes. El oro distingue las extra.','El coral muestra las ventas. A su lado aparecen las compras.','Cada columna representa el saldo al cierre de ese mes o el saldo actual si el mes sigue en curso.'][modo];
    ui.pintar(corte(izq,der,modo));
    desde(a,izq.nombre+' · '+sats(izq[campo]));
    hasta(b,der.nombre+' · '+sats(der[campo]));
    ui.anunciar(['Cambio en compras','Cambio en ventas','Cambio en saldo'][modo],signo(diferencia),
      `${der.nombre} frente a ${izq.nombre}${der.enCurso||izq.enCurso?' · mes en curso':''}`);
    ui.obraOriginal(b,'Ver '+der.nombre+' en el río');
  }
  pintar();
}

function dueto(ui) {
  const {lista,elegido} = ui;
  const max = Math.max(...lista.map(n=>n.sats)), min = Math.min(...lista.map(n=>n.sats));
  const voces = ['precio','sats','eco'];
  const notas = lista.map(n=>({precio:n.paso,sats:max===min?6:Math.round(12*(n.sats-min)/(max-min))}));
  let a = Math.max(0,elegido), b = Math.min(lista.length-1,a+7), voz = 2;
  let detener = null;
  ui.escena('atril h-partitura');
  ui.titulo('Eco del valle','El oro canta el precio de BTC. El turquesa responde con los sats. En Eco oyes ambas voces por turnos.');
  const marcar = ui.opciones('Melodía',['Precio','Sats','Eco'],j=>{ voz=j; pintar(); });
  const desde = ui.campo('inicio','Desde',lista.length,j=>{ a=j; b=Math.min(a+15,Math.max(a,b)); pintar(); });
  const hasta = ui.campo('fin','Hasta',lista.length,j=>{ b=j; a=Math.max(b-15,Math.min(a,b)); pintar(); });
  const tocar = ui.boton('tocar','Escuchar',()=>{
    if (detener) { parar(); return; }
    const fragmento = notas.slice(a,b+1);
    const brotes = (voz===2 ? voces.slice(0,2) : [voces[voz]]).flatMap(v=>fragmento.map((nota,i)=>({v,i,paso:nota[v]})));
    let previa, fin = false, inicio = false;
    tocar.textContent = 'Detener';
    ui.svg.classList.add('dv-musica');
    const cancelar = tocarPasos(brotes.map(p=>p.paso),{
      alNota:k=>{
        inicio = true;
        const {v,i} = brotes[k];
        previa?.classList.remove('dv-suena');
        previa = ui.svg.querySelector(`[data-voz="${v}"][data-nota="${i}"]`);
        previa?.classList.add('dv-suena');
        const etiqueta = v==='precio'?'Precio':'Sats';
        if (!i) ui.el('periodo').textContent = 'Suena · '+etiqueta;
      },
      alFin:()=>{
        previa?.classList.remove('dv-suena');
        ui.svg.classList.remove('dv-musica');
        fin = true;
        detener = null;
        tocar.textContent = 'Escuchar';
        ui.el('periodo').textContent = inicio ? 'Fragmento elegido' : 'Audio no disponible';
      },
    });
    if (!fin) detener = cancelar;
  });
  const proximo = ui.boton('otro','Otro fragmento',()=>{
    a=b===lista.length-1?0:b+1;
    b=Math.min(lista.length-1,a+7);
    pintar();
  });
  proximo.hidden = lista.length<=8;
  function parar() { detener?.(); }
  ui.alPausar(parar);
  function pintar() {
    parar();
    marcar(voz);
    ui.pintar(campanas(notas.slice(a,b+1),voces[voz]));
    const grupo = lista.slice(a,b+1);
    const n = grupo.length;
    desde(a,(a+1)+' · '+fecha(lista[a].desde));
    hasta(b,(b+1)+' · '+fecha(lista[b].hasta));
    ui.anunciar('Fragmento elegido',n+(n===1?' nota':' notas'),cuenta(suma(grupo,'n'))+' · '+sats(suma(grupo,'sats')));
    ui.obraOriginal(a,'Volver a la nota '+(a+1));
  }
  pintar();
}
