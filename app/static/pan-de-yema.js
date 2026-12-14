// 316 · La hornada en la calle. El horno abre en una puerta libre y
// Lino recorre la plaza con el pan de Alba hasta la mesa de la maestra.
// Tiempos del mismo compás de los paseantes, sin otro reloj ni lienzo.
const limitar=(n,a,b)=>Math.max(a,Math.min(b,n));
const suave=t=>{t=limitar(t,0,1);return t*t*(3-2*t);};
const interpolar=(a,b,u)=>a+(b-a)*u;

export function hornada(calle,fijos,sitio){
  if(!calle.fuente||!calle.umbrales?.length)return null;
  const {u:k,centro:c,fuente:[agua],umbrales}=calle;
  const escuela=umbrales.find(u=>u.aula)??umbrales[0];
  const puertas=umbrales.filter(u=>u!==escuela);
  // En calles largas usamos la panadería del barrio. En calles con
  // una sola casa, el puesto está en la fachada y la mesa en su patio.
  const horno=puertas.find(u=>u.puerta[0]>c+25*k)??puertas[0]??escuela;
  const aula=escuela.puerta,puesto=horno.puerta;
  const borde=Math.min(calle.W-5*k,calle.limites[1]-3*k);
  const origen=sitio(puesto[0],.3),fin=sitio(aula[0],.3);
  const aqui=sitio(agua+11.7*k,4.69);
  // Buscamos sitio para la pareja evitando las caras que ya hay en
  // el corredor. Se conserva el lado de la escuela al cambiar el sol.
  function par(x){
    let mejor=Infinity,derecha;
    for(const d of [1,4,-2,7,-5,9,-8]) {
      const a=limitar(x+d*k,aqui[0]+16*k,borde);
      const peso=fijos.reduce((p,v)=>p+Math.max(0,5.6-Math.min(Math.abs(a-v.x),Math.abs(a-8*k-v.x))/k),0)+.24*Math.abs(d);
      if(peso<mejor){mejor=peso;derecha=a;}
    }
    return [sitio(derecha-8*k,5.14),sitio(derecha,5.31)];
  }
  const [lino,alba]=par(origen[0]),[patio,maestra]=par(fin[0]);
  const salida=sitio(c-5.8*k,3.4),banco=sitio(calle.kiosko[0],.5);
  const patioAlba=sitio(c+6.18*k,5.76);
  const actores=[
    {tipo:'alba',rol:0,k:1.16,guion:[
      [0,origen,-1],[3.72,alba,-1],[7,alba,-1,'espera'],[11,alba,-1,'saludo'],
      [14.3,origen,1],[47,origen,-1],[51,patioAlba,-1],[55,patioAlba,-1,'saludo'],[60,origen,1],[62,origen,-1],
    ]},
    {tipo:'lino',rol:1,k:1.08,guion:[
      [0,salida,1],[7,lino,1],[11,lino,1,'saludo'],
      [18,aqui,-1],[21.8,aqui,-1,'espera'],
      [30,patio,1],[34,patio,1,'espera'],[35.7,patio,1,'saludo'],
      [44,banco,-1],[48,banco,1,'espera'],[52,salida,1],[56,salida,1,'saludo'],[60,banco,-1],[62,banco,1],
    ]},
    {tipo:'docente',rol:2,k:1.14,guion:[
      [0,fin,-1],[22,fin,-1],[26,maestra,-1],[29,maestra,-1,'saludo'],
      [35,maestra,-1,'espera'],[44.5,maestra,-1,'saludo'],[46.97,fin,1],[62,fin,-1],
    ]},
  ];
  return {actores,puesto,mesa:maestra};
}

// Un solo objeto. Las manitas y la cesta van juntas, también durante
// la entrega. El arco queda debajo de las caras en ambos sentidos.
export function lugarDeLaCanasta(vecinos,t,k){
  if(t<.01||t>=44.5)return null;
  const alba=vecinos.find(o=>o.tipo==='alba');
  const lino=vecinos.find(o=>o.tipo==='lino');
  const maestra=vecinos.find(o=>o.tipo==='docente');
  const a=t<9.96?alba:t<33.4?lino:maestra;
  if(!a)return null;
  const primero=t<9.96;
  const b=(primero?lino:t<33.4?maestra:null)??a;
  const u=primero?suave((t-7.45)/2.51):suave((t-30.84)/2.56);
  const baja=suave((t-35.2)/1.6);
  const giro=1-2*suave((t-10.65)/.72)+2*suave((t-21.44)/.72);
  const mano=v=>v.x+(v===lino?giro:-1)*v.k*k*.65;
  const x=interpolar(mano(a),mano(b),u)-baja*3.98*k;
  const y=interpolar(a.y-2.72*k*a.k,b.y-2.72*k*b.k,u)-k*(1.05*Math.sin(Math.PI*u)+.3*baja);
  const paso=t<9.96?'alba':t<33.4?t>=18&&t<=21.8?'fuente':'lino':t<36.8?'maestra':'mesa';
  return {x,y,paso,op:Math.min(a.luz,suave((44.5-t)/2.25)),baja};
}
