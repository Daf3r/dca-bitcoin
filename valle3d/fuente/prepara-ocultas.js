// (936) Solo para la tanda que se atiende después del primer dibujo.
// compileAsync elige la variante del programa en la llamada, antes de devolver
// la promesa. El destino se restaura en el acto, sin dibujar ni esperar.
export function preparaOcultas(lista, r, cam, lago, compila) {
  let ojo, espejo;
  for (const o of lista) {
    o.userData.antesDeCompilar?.();
    if (!o.userData.preparaEspejo) continue;
    ojo ??= lago.getReflectionCamera(cam);
    if (o.layers.test(ojo.layers)) (espejo ??= []).push(o);
  }
  if (espejo && !r.getRenderTarget()) {
    try {
      r.setRenderTarget(lago.getRenderTarget());
      compila(espejo, ojo);
    } finally { r.setRenderTarget(null); }
  }
  compila(lista);
}
