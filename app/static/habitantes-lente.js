import {base,caja,en,mancha,punto,repetir,tono,trazo} from './piezas-lente.js';

const ojo=(x,y)=>punto(x,y,2.3,'#281f29')+punto(x-.5,y-.9,.81,'#fff');
const sombra=r=>base(0,0,r,r/4,tono('suelo'));
const pelo='#bc6038',miel='#e99b50',crema='#ffebca',canela='#914533';

function venado() {
  const pata=(x,c)=>en(x,-36,1,trazo('M1-6L-3 12 2 32',c,6)+trazo('M1 32h4','#422b2d',4));
  return `<g class="lv-venado">
    ${sombra(46)}
    ${pata(-17,canela)+pata(12,canela)}
    ${mancha('M-28-49Q-45-59-41-70q18 4 21 19Z',crema)}
    ${mancha('M-28-49Q-41-57-41-70q15 5 18 17Z',pelo)}
    ${base(0,-42,36,18,pelo)}${base(-4,-49,30,13,miel)}
    ${pata(-27,pelo)+pata(24,pelo)}
    ${mancha('M-18-32q10 8 36-2l-2 8-23 2Z',crema)}
    ${repetir(9,i=>punto(-23+i*4,-50+i%2*7,1.9,crema))}
    <g transform="translate(23 -46)">
      <g class="lv-olfatea">
        ${mancha('M-12-6L5-35 17-32 8 9Q0 22-9 12Z',miel)}
        ${mancha('M15-32L10 3 4 9 7-21Z',crema)}
        ${trazo('M5-39Q-20-53-10-70m3 23q-11-3-12-13m13 4-5-5m22 19q13-16 5-25m4 14 6-9','#61392e',3.8)}
        ${mancha('M2-40Q-13-48-20-41Q-10-28 2-32ZM12-41Q23-54 32-48Q26-34 14-33Z',pelo)}
        ${base(9,-32,15,14,miel)}
        ${mancha('M10-36L33-25 25-17Q7-17 3-29',crema)}
        ${base(30,-25,5,3.6,'#342128')+ojo(13,-35)}
      </g>
    </g>
  </g>`;
}
function conejo() {
  return sombra(22)+`<g class="lv-conejo">
    ${punto(-18,-10,7,'#efdfd3')+base(-4,-14,18,13,'#b0a1a1')+base(-8,-13,12,11,'#ddcbbf')}
    ${base(0,-3,15,4,crema)}
    <g transform="translate(10 -22)"><g class="lv-orejas">
      ${mancha('M-6-3Q-26-34-15-34Q-6-35 2-6Q4-39 11-32Q18-27 5-1Z','#decfc6')}
      ${trazo('M-14-29l10 20M9-26 4-11','#d28b81',3)}
    </g></g>
    ${base(12,-21,12,11,crema)+punto(21,-18,6,crema)+punto(26,-19,2,'#74403b')+ojo(16,-24)}
  </g>`;
}
function ardilla() {
  return sombra(22)+`<g class="lv-ardilla">
    <g transform="translate(-5 -9)"><g class="lv-cola">
      ${mancha('M1 2C-46 3-49-48-25-48S-15-23-25-28Q-18-2 3-9Z',pelo)}
      ${mancha('M-33-8Q-57-58-15-44Q-45-49-33-8Z',miel)}
    </g></g>
    ${base(2,-15,13,16,miel)+base(9,-15,7,11,crema)}
    ${mancha('M-4-29Q-6-48 3-39L9-34 15-40 18-27Z',pelo)}
    ${base(9,-28,12,10,miel)+base(17,-24,8,5,crema)+ojo(13,-30)+punto(24,-25,2,'#432d32')}
    ${base(-4,-8,10,8,pelo)+base(0,-3,10,4,pelo)}
    ${punto(19,-12,6,'#d19953')+base(19,-16,7,3,'#653238')}
    ${trazo('M6-17l9 6',pelo,5)}
  </g>`;
}
function ave() {
  return `<g class="lv-ave">
    ${mancha('M-11 1l-43 15 6-10 36-10Z','#165c6a')}
    ${mancha('M-17-2l-38 10 8-6 32-9Z','#18b4bc')}
    ${base(-3,1,24,9,'#157f73')+base(2,4,16,6,'#f3ae52')}
    ${punto(14,-5,10,'#168892')+trazo('M7-7l15-1','#162d42',6)+trazo('M5-12l14-3','#4be0f2',3)}
    ${punto(16,-8,1.6,'#fff')+mancha('M22-8l14 2-14 4Z','#382d43')}
    <g class="lv-ala">${mancha('M4 2Q-19-37-46-33L-14-2Z','#226cab')+mancha('M3 1Q-16-27-39-28L-11-3Z','#27b49a')+trazo('M-15-10l-13-11m23 17-14-13','#65decc',3)}</g>
  </g>`;
}
export const faunaLente={venado,conejo,ardilla,ave};
export function mostrarFauna(s) {
  const descanso=s.noche||s.tormenta;
  return `<g id="lv-habitantes">
    ${en(descanso?509:473,365,.95,venado())}
    ${en(descanso?778:826,410,.88,conejo())}
    ${en(descanso?1167:1125,377,.78,ardilla())}
    ${en(descanso?1096:852,descanso?258:180,.62,ave())}
  </g>`;
}

function persona(p,panadera,brazos) {
  const b=panadera?'#246a72':'#c45937';
  return sombra(26)+trazo('M-6-18L-8-3M5-17 8-4','#363448',8)
    +trazo('M-9-3h5M7-3h5','#473138',5)
    +mancha('M-13-40Q0-52 12-39L15-15Q2-10-15-14Z',b)
    +mancha('M-7-40l6 6 7-6 5 25h-22Z',panadera?crema:'#e99341')
    +trazo(brazos?'M-10-34l-7 12 12 3M10-35l9 11-11 5':'M-11-34l-4 14M10-34l8 6 5-11','#cf8054',7)
    +base(0,-54,17,16,'#462936')+base(0,-50,14,14,'#e69c65')
    +mancha('M-16-50q-7-18 14-20 19-2 17 19L6-59Q2-52-16-50Z','#472d34')
    +ojo(-6,-49)+ojo(6,-49)+trazo('M-3-44q3 3 6-1','#6c3531',1.7)
    +(panadera?base(-6,-68,16,8,crema)+punto(7,-71,10,crema)+caja(-14,-69,29,8,p.muro,3)
    :base(0,-62,25,6,'#e9a652')+mancha('M-16-61l4-12q9-5 24 0l4 12Z','#ffdb80')+trazo('M-14-65h28','#b55437',4));
}
function canasta() {
  return trazo('M-14-9q14-29 28 0','#93522e',3)
    +repetir(4,i=>base(-12+i*8,-14-i%2*4,6,6,i%2?'#f4ad46':'#f5d583'))
    +mancha('M-19-14l5 15h28l5-15Z','#a75a32')
    +trazo('M-16-10h32M-14-6h29M-12-2h25','#de944b',2)
    +mancha('M-20-14H8L-3-4Z','#fff0d0')
    +trazo('M-10-13l5 5 5-5M-9-10h9','#d95c4c',1.9);
}
export function vecinos(p,s,repartiendo) {
  const conPan=repartiendo!=null;
  const paseante=en(0,0,.95,persona(p,false,conPan));
  if(conPan){
    const {x,y,carga}=repartiendo;
    const fin=carga==='entregada';
    return en(1465,332,.94,persona(p,true,false))
      +en(1744,338,.98,persona(p,false,fin))
      +en(x,y,1,paseante)
      +en(fin?1744:x,carga==='horno'?y-36:y-14,1,canasta());
  }
  if(s.hora<5||s.hora>=22)return '';
  return en(1525,330,.78,persona(p,true,false))
    +en(1588,350,.88,`<g class="lv-vecino">${paseante}</g>`)
    +(s.epoca>1976?en(2042,321,.8,persona(p,false,false)):'');
}
