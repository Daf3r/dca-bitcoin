// Candidato aislado. Fuera de la aplicación. Solo para la opción de comparación en PC.
// Cada llamada recibe el tiempo de rAF y el del último dibujo, ambos en ms.
export function cadencia() {
  const pulsos = new Float64Array(96);
  let ultimo, n, estable, periodo, saltos, ventana, tardios;
  function reinicia() {
    ultimo = -1;
    n = estable = periodo = saltos = ventana = tardios = 0;
  }
  reinicia();
  function observa() {
    // El percentil inferior rechaza picos. Una alternancia de pulsos completos y dobles
    // debe encajar en una única frecuencia real. El tiempo medio solo no basta.
    pulsos.sort();
    const candidato = pulsos[19];
    if (candidato >= 8 || candidato < 1.5) return 0;
    let simples = 0, tiempo = 0, compatibles = 0;
    for (const dt of pulsos) {
      const ticks = Math.round(dt / candidato);
      if (ticks > 0 && ticks <= 6 && Math.abs(dt - ticks * candidato) <= candidato * 0.12) compatibles++;
      if (ticks === 1 && Math.abs(dt - candidato) <= candidato * 0.12) {
        simples++;
        tiempo += dt;
      }
    }
    return simples >= 30 && compatibles >= 92 ? tiempo / simples : 0;
  }
  function pinta(ahora, antes, habilitado) {
    const dt = ahora - ultimo;
    if (!habilitado || ultimo < 0 || !antes || ahora < antes || dt <= 0 || dt > 64) {
      reinicia();
      if (habilitado) ultimo = ahora;
      return true;
    }
    ultimo = ahora;
    if (saltos) {
      const cuantos = dt / periodo, enteros = Math.round(cuantos);
      tardios = enteros > 1 ? tardios + 1 : 0;
      // Si cambió la pantalla, el antiguo divisor puede hacer perder un pulso
      // incluso cuando los intervalos medidos son múltiplos exactos.
      if (Math.abs(cuantos - enteros) > 0.15 || (enteros > 1 && enteros < saltos) || tardios >= 4) {
        reinicia();
        ultimo = ahora;
        return true;
      }
    }
    pulsos[n++] = dt;
    ventana += dt;
    if (n === pulsos.length) {
      const t = observa();
      // Solo un divisor que dé entre 100 y 120. Las pequeñas tolerancias
      // absorben la precisión del reloj y las frecuencias fraccionarias.
      const k = t ? Math.ceil((1000 / t - 0.45) / 120) : 0;
      const puede = k >= 2 && t * k <= 10.015 && ventana / n < 0.94 * t * k;
      const coincide = puede && Math.abs(t - periodo) < 0.04 * t;
      estable = puede ? (coincide ? Math.min(2, estable + 1) : 1) : 0;
      periodo = puede ? t : 0;
      saltos = estable >= 2 ? k : 0;
      n = ventana = 0;
    }
    return !saltos || ahora - antes >= (saltos - 0.35) * periodo;
  }
  return { pinta, reinicia, get cada() { return saltos; } };
}
