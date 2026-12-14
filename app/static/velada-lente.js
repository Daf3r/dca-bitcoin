import {actividades,agendaOsa,capitulo,elegirCapa,familia,vestuario} from './familia-lente.js';
import {encuentro} from './arte-familia.js';

const nombres=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const lista=(datos,tipo,etiqueta)=>datos.map(d=>`<button type="button" data-${tipo}="${d.id}">${etiqueta(d)}</button>`).join('');
export function menuFamiliar() {
  return `<div id="lv-reparto" role="group" aria-label="Saludar a un oso" class="lv-opciones" hidden>
      ${lista(familia,'actor',o=>o.oficio)}
    </div>
    <div id="lv-actividades" role="group" aria-label="Pasar el día" class="lv-opciones" hidden>
      ${lista(actividades,'juego',o=>o.nombre)}
    </div>
    <div id="lv-prendas" role="group" aria-label="Prendas de temporada" class="lv-opciones" hidden>
      ${lista(vestuario,'ropa',o=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="${o.color}" d="M4 4q6 4 16 0l1 7-6 2 4 7-6 2-2-9H4Z"/><path d="M5 8q6 2 14 0" stroke="#553731" stroke-width="2"/></svg>${o.nombre}`)}
    </div>
    <button class="lv-primario" type="button" id="lv-usar" hidden>Usar en la montaña</button>
    <div id="lv-dias" role="group" aria-label="Capítulos de la semana" class="lv-opciones" hidden>
      ${nombres.map((n,i)=>`<button type="button" data-cap="${i}" aria-label="${n}">${n.charAt(0)+(i===2?'i':'')}</button>`).join('')}
    </div>`;
}
const prenda=id=>vestuario.find(o=>o.id===id);
export const deFamilia=id=>['armario','cuento','familia'].includes(id);
export function velada({$,marcar,texto,ambiente,montura,abrigo,alUsar}) {
  let actor='',i=0,juego='',prueba=abrigo||'auto',puesto=prueba;
  function iniciar(s,plan) {
    actor=plan==='armario'?'guia':'';
    juego=plan==='armario'?'armario':plan==='cuento'?'cuento':agendaOsa(s).id;
    i=capitulo(s.dia).i;
    prueba=puesto;
  }
  function mensaje(plan,s) {
    if(plan==='cuento'){
      const c=capitulo(s.dia,i);
      texto('paso',`${nombres[i]} · ${i+1} de 7`);
      $('anterior').disabled=i===0;
      $('siguiente').disabled=c.fin;
      return c.texto;
    }
    if(plan==='armario') {
      const modo=prueba==='auto'?'Automático · ':'';
      const nombre=prenda(elegirCapa(s,prueba)).nombre;
      texto('usar',prueba===puesto?'En uso':prueba==='auto'?'Volver al automático':'Usar en la montaña');
      $('usar').disabled=puesto===prueba;
      return modo+nombre+(ambiente?' · Para este paseo.':' · El equipo del campamento se conserva.');
    }
    const frase=actividades.find(j=>j.id===juego).texto;
    if(!actor)return frase;
    if(actor==='guia'&&juego==='nieve')return '¡Listo! El guía coloca la nariz. Ahora el muñeco también mira al valle.';
    if(juego==='siesta')return 'Ni una patita se mueve. ¡Hoy toca dormir un ratito más!';
    return familia.find(o=>o.id===actor).voz;
  }
  function controles(plan) {
    $('reparto').hidden=$('actividades').hidden=plan!=='familia';
    $('prendas').hidden=plan!=='armario';
    $('usar').hidden=plan!=='armario'||ambiente;
    $('dias').hidden=plan!=='cuento';
    if(!deFamilia(plan))return;
    marcar('actor',actor);marcar('juego',juego);marcar('cap',i);marcar('ropa',prueba);
  }
  function titulo(plan,dia) {
    return plan==='cuento'?capitulo(dia,i).titulo:plan==='armario'?'Guardarropa':actividades.find(a=>a.id===juego).nombre+' en familia';
  }
  function elegir(k,v) {
    if(k==='cap')i=Math.min(6,Math.max(0,Number(v)));
    if(k==='juego'&&actividades.some(a=>a.id===v)){juego=v;actor='';}
    if(k==='actor'&&familia.some(o=>o.id===v))actor=v;
    if(k==='ropa'&&prenda(v))prueba=v;
    if(k==='usar'&&!ambiente&&prenda(prueba)){
      puesto=prueba;
      alUsar(puesto);
    }
  }
  return {
    iniciar,mensaje,controles,elegir,titulo,
    fecha:dia=>capitulo(dia,i).fecha,
    avanzar:n=>elegir('cap',i+n),
    firma:()=>[actor,i,juego,prueba].join('.'),
    escena:(s,w)=>encuentro(s,w,{actividad:juego,protagonista:actor,abrigo:prueba,montura,cap:juego==='cuento'?capitulo(s.dia,i):null}),
  };
}
