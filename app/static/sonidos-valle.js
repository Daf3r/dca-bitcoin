// Paisaje sonoro local. Un único búfer de ruido y notas cortas, sin muestras externas.
// Solo se construyen al pulsar el altavoz. Nada se recuerda en el dispositivo.
export function sonidoValle() {
  let ctx, agua, brisa, latido, paso = 0;
  const activo = () => Boolean(ctx);

  function nota(inicio, desde, hasta, duracion, volumen, forma = 'sine') {
    const onda = ctx.createOscillator(), g = ctx.createGain();
    const t = ctx.currentTime + inicio;
    onda.type = forma;
    onda.frequency.setValueAtTime(desde, t);
    onda.frequency.exponentialRampToValueAtTime(hasta, t + duracion);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volumen, t + Math.min(.025, duracion * .18));
    g.gain.exponentialRampToValueAtTime(.00001, t + duracion);
    onda.connect(g).connect(ctx.destination);
    onda.start(t);
    onda.stop(t + duracion + .01);
  }
  function sonido(timbre) {
    if (!ctx) return;
    if (timbre === 'campana') {
      [587, 880, 1175, 1481].forEach((hz, i) => nota(.01, hz, hz * .996, 2.4 - i * .32, .05 / (i + 1)));
    } else if (timbre === 'tren') {
      for (const hz of [392, 494]) {
        nota(0, hz * .94, hz, .25, .015);
        nota(.36, hz, hz * .92, .63, .016);
      }
    } else if (timbre === 'perro') {
      nota(0, 260, 140, .15, .026, 'triangle');
      nota(.29, 305, 182, .12, .017, 'triangle');
    } else if (timbre === 'aves') {
      const f = 1560 + Math.random() * 440;
      nota(0, f, f * 1.5, .19, .018);
      nota(.18, f * 1.3, f * .85, .26, .015);
      nota(.53, f, f * 1.18, .13, .012);
    } else if (timbre === 'grillos') {
      for (let i = 0; i < 8; i++) nota(i * .073, 3040, 3160, .055, .004);
    } else if (timbre === 'fiesta') {
      [392, 494, 587, 784, 659, 494].forEach((hz, i) => nota(i * .22, hz, hz, .5, .021, 'triangle'));
    } else if (timbre === 'fogata') {
      for (let i = 0; i < 6; i++) nota(Math.random() * .9, 260 + Math.random() * 460, 70, .025 + Math.random() * .05, .016, 'triangle');
    } else if (timbre === 'lago') {
      [0, .08, .2].forEach((t, i) => nota(t, 310 + 76 * i, 970, .13, .025));
    }
  }

  function cambiar() {
    if (!ctx) return;
    clearTimeout(latido);
    const c = window.libroCielo, h = c.hora(), noche = h >= 18.5 || h < 5.5;
    const lluvia = c.llueveLaTarde(c.dia()) && h >= 14 && h < 18;
    agua.frequency.setTargetAtTime(lluvia ? 4200 : 1180, ctx.currentTime, .8);
    brisa.frequency.setTargetAtTime(190 + Math.random() * 180, ctx.currentTime, 1.3);
    if (paso % 7 === 5 && c.festivo(c.dia())) sonido('fiesta');
    else if (h >= 12 && h < 12.1 && paso % 8 === 0) sonido('campana');
    else if (noche) sonido(paso % 3 === 2 ? 'fogata' : 'grillos');
    else if (!lluvia && paso % 3 !== 2) sonido('aves');
    paso++;
    latido = setTimeout(cambiar, 4400 + Math.random() * 5600);
  }

  async function empezar() {
    if (ctx) return;
    const c = new (window.AudioContext ?? window.webkitAudioContext)();
    ctx = c;
    await c.resume();
    if (ctx !== c) return;
    const ruido = c.createBuffer(1, Math.floor(c.sampleRate * 2.7), c.sampleRate);
    const muestras = ruido.getChannelData(0);
    for (let i = 0; i < muestras.length; i++) muestras[i] = Math.random() * 2 - 1;
    const fondo = (tipo, hz, volumen) => {
      const fuente = c.createBufferSource(), filtro = c.createBiquadFilter(), g = c.createGain();
      fuente.buffer = ruido;
      fuente.loop = true;
      filtro.type = tipo;
      filtro.frequency.value = hz;
      filtro.Q.value = .68;
      g.gain.setValueAtTime(0, c.currentTime);
      g.gain.linearRampToValueAtTime(volumen, c.currentTime + .7);
      fuente.connect(filtro).connect(g).connect(c.destination);
      fuente.start(0, Math.random());
      return filtro;
    };
    agua = fondo('bandpass', 1180, .024);
    brisa = fondo('lowpass', 280, .105);
    paso = 0;
    cambiar();
  }
  function parar() {
    clearTimeout(latido);
    ctx?.close().catch(() => {});
    ctx = agua = brisa = null;
  }
  return { activo, cambiar, empezar, parar, sonido };
}
