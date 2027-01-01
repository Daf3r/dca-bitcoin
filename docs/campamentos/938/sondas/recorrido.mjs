// El mismo cronómetro de cuadros de la 895. El plan solo añade señales al entrar en un cuadro.
export function opciones895(tipo){
  if(tipo==='temporada')return {ventana:17000,activo:5,nombre:'Visita, nieve y fiesta'};
  if(tipo==='pulso')return {ventana:16000,activo:5,nombre:'Portada y cámara de TV'};
  if(tipo==='larga')return {ventana:34000,activo:2,nombre:'Lluvia gradual completa'};
  if(tipo==='golpe'||tipo==='lluvia')
    return {ventana:14000,activo:5,nombre:tipo==='lluvia'?'Primera lluvia gradual':'Primera lluvia brusca'};
  throw Error('Falta el recorrido');
}

export function preparar895(m,tipo,caso){
  const b=caso==='B',pulso=tipo==='pulso',frio=tipo==='temporada';
  const q={tipo,caso,pulso,activado:false,preparaAgua:b&&!pulso&&!frio,goteras:0,frente:0,
    resueltos:0,errores:0,omitidos:0,preparada:false,vivo:false,siguiente:Infinity,n:0,hitos:[],fin:null,apartadas:0};
  const plan=pulso?[[2000,'libre'],[4000,'portada'],[6500,'acerca'],[8000,'plaza'],[9500,'vuelve'],
    [10500,'tele'],[13000,'sala'],[15000,'retira']]:
    frio?[[3500,'reserva'],[5500,'visita'],[7500,'nieve'],[10500,'fiesta'],[13000,'cohetes'],[15500,'salida']]:
    [[6000,'seco'],[8000,'lluvia'],[8500,'continúa'],[10500,'avance']];
  let i=0,v,origen;
  const traza=nombre=>{
    const e=q.estado();
    q.hitos.push({i:q.n,nombre,divisor:e.cada,sitio:e.sitio,llego:e.viaje===1,
      tele:e.tele,lluvia:e.agua,frente:e.frenteHoy,reloj:e.reloj,fiesta:e.fiesta,
      visita:e.visita==='venado',nieve:!!e.nieve,cohetes:e.cohetes>0,usa:e.usa});
  };
  q.entra=(t,tiempo)=>{
    const nombre=plan[i++][1];
    q.siguiente=i<plan.length?origen+plan[i][0]:Infinity;
    traza(nombre);
    switch(nombre){
      case 'libre':q.activado=b;break;
      case 'acerca':v.ve('plaza',0,.65);break;
      case 'vuelve':v.ve('portada',0,.65);break;
      case 'tele':v.tele.pon(true);break;
      case 'retira':q.activado=false;break;
      case 'reserva':if(b)q.apartadas=q.prepara();break;
      case 'visita':v.ponDia({fauna:'venado',andan:true});break;
      case 'nieve':v.ponDia({invierno:{nevada:1,nieva:1,frio:1}});break;
      case 'fiesta':v.ponDia({hoy:'2027-12-24',navidad:true,regalos:true,gala:'navidad'});break;
      case 'cohetes':v.ponDia({cohetes:1});break;
      case 'salida':v.ponDia({hoy:'2027-06-10',navidad:false,regalos:false,gala:'',fauna:'',invierno:{},cohetes:0});break;
      case 'lluvia':
        q.preparada=q.frente>0&&q.goteras>0&&q.resueltos===q.frente&&!q.errores;
        tiempo.pon({lluvia:1,gris:1,charcos:.5,vapor:0},tipo==='golpe');return tipo==='golpe';
    }
    return false;
  };
  q.termina=()=>{
    q.vivo=false;
    traza('final');
    return i===plan.length;
  };
  window.dia895=q;
  return {id:m.id,nombre:m.nombre,cargar(lib,modo){
    const montar=m.cargar(lib,modo);
    return async(canvas,op)=>{
      const alPintar=op.alPintar;
      v=await montar(canvas,{...op,alPintar(){alPintar();q.n++;}});
      origen=performance.now();
      q.siguiente=origen+plan[0][0];q.vivo=true;
      return v;
    };
  }};
}
