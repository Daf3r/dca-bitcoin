// El paso lento de la cámara por una postal: se acerca y vuelve. Con Web Animations, para poder detenerla desde el mando.
// Solo cambia `transform`, y nunca enseña un borde: siempre hay más foto que marco.
export function animarPostal(lienzo) {
  const foto=lienzo.querySelector('image');
  const paso=foto?.animate?.([{transform:'none'},{transform:'translate(-4%,-5%) scale(1.09)'}],
    {duration:24000,iterations:Infinity,direction:'alternate',easing:'ease-in-out'});
  return {
    pausar:si=>{if(si)paso?.pause();else paso?.play();},
    soltar:()=>paso?.cancel(),
  };
}
