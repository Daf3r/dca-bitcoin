// El cielo de la escena según la hora real de El Salvador, aplicado ANTES de pintar (script clásico y bloqueante en
// <head>, como tema.js y efectos.js). Deja en `html` los colores de la escena como variables CSS y dos marcas:
//   data-cielo  = noche | amanecer | dia | atardecer   (la franja, para elegir sol o luna, estrellas…)
//   data-tinta  = clara | oscura                        (el color de los textos que van sobre el cielo)
// Los colores se mezclan poco a poco entre franjas (ventanas de 30 a 60 minutos) y se actualizan cada 5 minutos.
// Sin dependencias: lo usan la app, la entrada y las pruebas. Para probar a otra hora: localStorage `libro.hora` = 14.5.
(() => {
  const raiz = document.documentElement;
  const ZONA = 'America/El_Salvador';
  const hex = (h) => [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16));

  // Una paleta por franja. Las capas del cielo (c0 arriba … c4 en el horizonte) y la montaña.
  const P = {
    noche: {
      c: ['#0a1322', '#111d39', '#192d52', '#364373', '#815f92'], astro: '#f1e8d6', halo: [241, 232, 214, 0.1], estrellas: 0.75, nube: [150, 170, 200, 0.16],
      lejos: '#344071', medio: '#1d3459', monte: '#193655', sombra: '#09182c', nieve: '#d2eaff', pino0: '#071f2e', pino1: '#040f1e', luz: '#8ea6d8',
    },
    amanecer: {
      c: ['#fbe8cc', '#f8d9b2', '#f5c597', '#f1af7f', '#ec976a'], astro: '#fff7e8', halo: [255, 247, 232, 0.45], estrellas: 0, nube: [255, 240, 225, 0.6],
      lejos: '#c87d69', medio: '#815369', monte: '#29576a', sombra: '#172f48', nieve: '#fff7ea', pino0: '#1b3832', pino1: '#10241f', luz: '#fff7e8',
    },
    dia: {
      c: ['#80ced5', '#9fdee0', '#bfe8df', '#ffe2af', '#ffb269'], astro: '#fff3b0', halo: [255, 243, 176, 0.5], estrellas: 0, nube: [255, 255, 255, 0.85],
      lejos: '#729ea7', medio: '#417b85', monte: '#14687a', sombra: '#10354c', nieve: '#fff8e5', pino0: '#114b50', pino1: '#082f3a', luz: '#fff3b0',
    },
    atardecer: {
      c: ['#241b4a', '#442661', '#6b3167', '#e76461', '#ffb156'], astro: '#ffd9a0', halo: [255, 217, 160, 0.35], estrellas: 0.3, nube: [255, 205, 190, 0.4],
      lejos: '#a55568', medio: '#653960', monte: '#43355d', sombra: '#211b3e', nieve: '#ffe3c6', pino0: '#211b3e', pino1: '#0f0a1a', luz: '#ffd9a0',
    },
  };
  // Tinta del texto sobre cada franja (los textos no se mezclan: cambian de golpe donde el cielo pasa de claro a oscuro).
  const TINTA = {
    clara: { txt: '#fff6df', txt2: '#d7e4ec', sube: '#6fd8a0', baja: '#ff958a', marca: '#ffa04a', sombra: 'rgb(5 10 20 / 0.55)' },
    oscura: { txt: '#082c35', txt2: '#163b40', sube: '#10592f', baja: '#93231a', marca: '#9c4a05', sombra: 'rgb(255 244 225 / 0.55)' },
  };
  // Horas (El Salvador): [desde, franja]; entre una y la siguiente, la mezcla ocupa la ventana indicada.
  const TRAMOS = [
    { h: 4.75, f: 'noche' }, { h: 5.25, f: 'amanecer' }, { h: 6.75, f: 'amanecer' }, { h: 7.25, f: 'dia' },
    { h: 16.25, f: 'dia' }, { h: 16.75, f: 'atardecer' }, { h: 18.25, f: 'atardecer' }, { h: 19.25, f: 'noche' },
  ];

  /** Hora decimal de El Salvador (0 a 24). Con `libro.hora` en localStorage, la que se pida (para probar). */
  let horaTemporal = null; // la hora que pide la tele durante su atardecer acelerado (`fijarHora`)
  const dfHora = new Intl.DateTimeFormat('en-GB', { timeZone: ZONA, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  function hora(ahora = new Date()) {
    if (horaTemporal !== null) return horaTemporal;
    try {
      const forzada = Number.parseFloat(localStorage.getItem('libro.hora'));
      if (forzada >= 0 && forzada < 24) return forzada;
    } catch { /* sin almacenamiento */ }
    const partes = dfHora.formatToParts(ahora);
    const n = (t) => Number(partes.find((p) => p.type === t).value);
    return n('hour') + n('minute') / 60;
  }
  /** Fecha AAAA-MM-DD de El Salvador. Con `libro.dia` en localStorage, la que se pida (para probar fiestas y épocas). */
  const dfDia = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA });
  let diaTemporal = null; // (472) el día al que se viaja en el Modo ambiental (`fijarDia`): vive solo en esta página
  function dia(ahora = new Date()) {
    if (diaTemporal !== null) return diaTemporal;
    try {
      const f = localStorage.getItem('libro.dia');
      if (/^\d{4}-\d{2}-\d{2}$/.test(f)) return f;
    } catch { /* sin almacenamiento */ }
    return dfDia.format(ahora);
  }
  /** Fiestas que adornan la escena (papel picado): agostinas (1–6 ago), patrias (13–15 sep) y navidad (20–26 dic); si no, ''. */
  function fiesta(f) {
    const md = f.slice(5);
    if (md >= '08-01' && md <= '08-06') return 'agostinas';
    if (md >= '09-13' && md <= '09-15') return 'patrias';
    if (md >= '12-20' && md <= '12-26') return 'navidad';
    return '';
  }
  /** Época del año en El Salvador: lluviosa de mayo a octubre, seca el resto. */
  const epoca = (f) => (Number(f.slice(5, 7)) >= 5 && Number(f.slice(5, 7)) <= 10 ? 'lluviosa' : 'seca');
  /** Cohetes de Nochebuena y de fin de año: del 24 (y del 31) de diciembre a las 23:50 hasta las 0:30 del día siguiente. */
  function cohetes(f, h) {
    const md = f.slice(5);
    return ((md === '12-24' || md === '12-31') && h >= 23 + 50 / 60) || ((md === '12-25' || md === '01-01') && h < 0.5);
  }
  /**
   * (Campamento 39, idea 125) Los cohetes se dibujan solo en su hora: se ponen a las 23:40 del 24 y del 31 y se quitan a las 0:40 del 25 y
   * del 1 (diez minutos antes y después de que se vean, en un momento quieto). El resto de esos cuatro días, su grupo va vacío.
   */
  function cohetesPuestos(f, h) {
    const md = f.slice(5);
    return ((md === '12-24' || md === '12-31') && h >= 23 + 40 / 60) || ((md === '12-25' || md === '01-01') && h < 40 / 60);
  }
  // Campamento 22 · el valle vivo. Lo que sigue al calendario de aquí; la escena lo dibuja siempre y el CSS enseña lo que toca.
  /** Navidad en el valle: del 1 de diciembre al 6 de enero (luces en los ranchos, el nacimiento y el pino con luces). */
  const navidad = (f) => f.slice(5) >= '12-01' || f.slice(5) <= '01-06';
  /** Piscuchas: con los vientos de octubre y noviembre. */
  const piscuchas = (f) => f.slice(5) >= '10-01' && f.slice(5) <= '11-30';
  /** La milpa del valle: se siembra el 1 de mayo, jilotea en julio, se dobla el 15 de agosto, se tapisca en noviembre y queda el rastrojo de diciembre a abril. */
  function milpa(f) {
    const md = f.slice(5);
    if (md >= '05-01' && md < '07-01') return 'siembra';
    if (md >= '07-01' && md < '08-15') return 'jilote';
    if (md >= '08-15' && md < '11-01') return 'doblada';
    if (md >= '11-01' && md < '12-01') return 'tapisca';
    return 'rastrojo';
  }
  /** El fogón de leña: humo de la cocina a la hora del café (5 a 7) y de la cena (18 a 20). */
  const fogon = (h) => (h >= 5 && h < 7) || (h >= 18 && h < 20);
  /** Noche de luna llena: con la luna iluminada al 97 % o más. */
  const lunaLlena = (fase) => (1 - Math.cos(2 * Math.PI * fase)) / 2 >= 0.97;
  // Campamento 22B · el valle vivo, parte 2.
  /**
   * Verde de invierno y dorado de verano (idea 54): 1 = el verde de la lluviosa, 0 = el dorado de la seca; la misma partición que
   * `epoca`, con la mezcla día a día del 1 al 14 de mayo (del dorado al verde) y del 1 al 14 de noviembre (del verde al dorado).
   */
  function verdor(f) {
    const m = Number(f.slice(5, 7)), d = Number(f.slice(8, 10));
    if (m === 5 && d <= 14) return d / 15;
    if (m === 11 && d <= 14) return 1 - d / 15;
    return m >= 5 && m <= 10 ? 1 : 0;
  }
  /**
   * (530) Lo seco que está el zacate del valle en 3D, de 0 (verde) a 1 (dorado). A diferencia de `verdor`, va con los meses: empieza a
   * secarse en noviembre, en Navidad va por la mitad, está dorado de marzo a abril y reverdece en mayo, con las primeras lluvias. En la
   * canícula se le nota un poco.
   */
  const SEQUIA = [['01-01', 0.54], ['02-01', 0.8], ['03-01', 1], ['05-01', 1], ['05-12', 0.72], ['06-01', 0.08], ['06-10', 0], ['07-15', 0], ['07-28', 0.12], ['08-20', 0], ['11-01', 0], ['12-01', 0.24], ['12-32', 0.54]];
  function sequia(f) {
    const dia1 = (md) => Number(md.slice(0, 2)) * 31 + Number(md.slice(3)), d = dia1(f.slice(5)), i = Math.max(1, SEQUIA.findIndex(([md]) => dia1(md) > d)), [a, va] = SEQUIA[i - 1], [b, vb] = SEQUIA[i];
    return va + ((vb - va) * (d - dia1(a))) / (dia1(b) - dia1(a));
  }
  /**
   * La neblina (idea 55; campamento 53B: otro ritmo), de 0 a 1. De mañana: se forma despacio de 5:00 a 6:30, llena el valle hasta las
   * 7:00 y se levanta poco a poco hasta las 9:00. Al caer la tarde vuelve fina (hasta `NIEBLA_TARDE`), si se da el día `f`: en la
   * lluviosa, de 16:30 a 18:30; en la seca, de 17:30 a 19:00 (se va antes de la noche: a las 19:00 se encienden las luces del valle,
   * que se pintan debajo de ella). Sin día, solo la de la mañana.
   */
  const NIEBLA_TARDE = 0.4;
  function marNiebla(h, f) {
    // Espesa pronto y aguanta: lo que falta para estar llena, al cuadrado (a medias es un velo turbio; así dura poco).
    if (h >= 5 && h < 9) return 1 - (h < 6.5 ? (6.5 - h) / 1.5 : h <= 7 ? 0 : (h - 7) / 2) ** 2;
    if (!f) return 0;
    const [a, b] = verdor(f) >= 0.5 ? [16.5, 18.5] : [17.5, 19];
    return h > a && h < b ? NIEBLA_TARDE * Math.min(1, (h - a) / 0.75, (b - h) / 0.75) : 0;
  }
  /** Árboles de aquí en flor (idea 56): el maquilishuat en febrero y el árbol de fuego en abril; si no, ''. */
  const flor = (f) => ({ '02': 'maquilishuat', '04': 'fuego' })[f.slice(5, 7)] ?? '';
  /** Los azacuanes pasan del 10 al 31 de octubre (al sur: se acaban las lluvias) y del 1 al 20 de abril (de vuelta al norte). */
  const azacuanes = (f) => (f.slice(5) >= '10-10' && f.slice(5) <= '10-31') || (f.slice(5) >= '04-01' && f.slice(5) <= '04-20');
  /** Zompopos de mayo: la semana del 15 al 21 de mayo, con las primeras lluvias fuertes. */
  const zompopos = (f) => f.slice(5) >= '05-15' && f.slice(5) <= '05-21';
  /**
   * Lo que se mueve en el valle y en el cielo (ideas 57, 60 y 61, con el torogoz y las luciérnagas de antes): **nunca más de un animal o
   * bandada a la vez**, ni los relámpagos junto a ellos. Cada uno tiene su hora y no se pisan:
   *   torogoz       5:00–7:00 (el amanecer, como siempre)
   *   zompopos      7:30–10:00, del 15 al 21 de mayo (cuando se levanta la niebla)
   *   azacuanes     8:00–16:00, del 10 al 31 de octubre y del 1 al 20 de abril (vuelan con el calor del día)
   *   gallinas      7:00–10:00 (campamento 34; los días de zompopos y de azacuanes, quietas)
   *   teleférico   10:00–13:00 (campamento 32; solo se ve en pantallas anchas; los días de azacuanes, quieto)
   *   perro        14:00–16:30 (campamento 34; los días de azacuanes, desde las 16:00)
   *   pericos       16:30–18:00 (el atardecer: van a dormir)
   *   relámpagos    22:00–5:00, de mayo a octubre (tormentas lejanas de madrugada)
   *   luciérnagas   18:00–5:00 (antes desde las 16:30: los pericos se quedan el primer rato del atardecer); en la lluviosa, hasta las 22:00
   * Si no toca nada, ''.
   */
  function mueve(f, h) {
    // (Campamento 51, idea 226) El movimiento tiene un solo dueño: si el foco del momento trae a alguien que se mueve (la fiesta de
    // Navidad: campamento 41; los zompopos y los azacuanes), es ese; si no, el de la rutina de siempre, que cede su franja.
    // El primero de la tabla (`FOCOS`, por orden de rareza) que está y trae a alguien que se mueve; un foco quieto (la misa) no la quita.
    for (const fo of FOCOS) {
      const m = fo.mueve && fo.cuando(f, h) ? fo.mueve(f, h) : null;
      if (m !== null) return m;
    }
    return mueveRutina(f, h);
  }
  /** (Campamento 51) Lo que se mueve un día cualquiera, franja por franja (la rutina): el reparto de siempre, sin los focos. */
  function mueveRutina(f, h) {
    // (Campamento 49) Cada franja nueva nombra a un actor solo si está en la calle ese rato (`hayActor`): el lunes no hay panadero, el
    // sábado la tortillera hace tamales, en Navidad no hay hamaca y los días de fiesta mandan sus turnos.
    if (h >= 6 && h < 7 && hayActor(f, h, 'cruza')) return 'cruza'; // (116) el panadero cruza en su bicicleta (el torogoz, de 5 a 6)
    if (h >= 5 && h < 7) return 'torogoz';
    if (h >= 7 && h < 8) return 'barre'; // (37) la que barre su acera (las gallinas, desde las 8:00)
    if (h >= 8 && h < 10) return 'gallinas';
    // (25) A las 12:00 la campana de la torre se mece cinco minutos (el grano del director: `aplicar` mira cada cinco); la tortillera espera.
    if (h >= 12 && h < 12 + 5 / 60) return 'campana';
    if (h >= 11.5 && h < 12.5 && hayActor(f, h, 'palmea')) return 'palmea'; // (200) la tortillera palmea
    if (h >= 13 && h < 14 && hayActor(f, h, 'hamaca')) return 'hamaca'; // (199) la hamaca de la siesta se mece
    if (h >= 10 && h < 13) return 'teleferico';
    if (h >= 14 && h < 15) return 'perro';
    if (h >= 15 && h < 16.5 && hayActor(f, h, 'pelota')) return 'pelota'; // (37) la pelota de los oseznos (el perro cruza antes); (44) con lluvia, no sale
    if (h >= 16.5 && h < 18) return 'pericos';
    if (epoca(f) === 'lluviosa' && (h >= 22 || h < 5)) return 'relampagos';
    if (h >= 18 || h < 5) return 'luciernagas';
    return '';
  }
  /**
   * (Campamento 49) ¿Está en la calle el actor de esa franja? Lo mismo que pide arte-vecinos.js (`reparto`) para marcarlo: el panadero en
   * el amanecer (salvo el lunes), la tortillera con su comal a mediodía (el sábado, tamales: no palmea) y la hamaca de la siesta (en
   * Navidad duerme en la banca). Una prueba recorre el año y comprueba que el reparto lo trae.
   */
  function hayActor(f, h, a) {
    const t = turno(f, h);
    if (a === 'cruza') return t === 'amanece' && semana(f) !== 1;
    if (a === 'palmea') return (t === 'tortillas' || t === 'salida') && semana(f) !== 6;
    if (a === 'hamaca') return t === 'siesta' && !navidad(f);
    if (a === 'pelota') return t !== 'tp-lluvia' && !t.startsWith('vi-'); // (44, 165) las tardes de lluvia los oseznos están bajo el corredor: no hay pelota; (55) con una visita, tampoco
    return false;
  }
  /** (Campamento 49, idea 275) Los actores del pueblo: con uno de ellos de principal, en pantallas anchas cabe un segundo en otra zona. */
  const DEL_PUEBLO = new Set(['cruza', 'barre', 'gallinas', 'campana', 'palmea', 'hamaca', 'perro', 'pelota', 'mece']); // (42) la piñata del Día del Niño
  /**
   * (Campamento 49, idea 275, aprobada por el dueño el 25 nov 2026) El segundo principal, solo desde 1100 px (lo enseña el CSS bajo su
   * media query; en el teléfono no hay cabina): mientras el principal es del pueblo, de día (7:00–16:30), la cabina del teleférico cruza
   * el valle, lejos de la plaza. '' si no toca. Nunca dos en el pueblo, nunca dos en el cielo.
   */
  function mueve2(f, h) {
    return h >= 7 && h < 16.5 && DEL_PUEBLO.has(mueve(f, h)) ? 'teleferico' : '';
  }
  /**
   * (Campamento 41, idea 210) La franja de lo que se mueve en las fiestas de Navidad: la noche del 24 y del 31 es de la fiesta (las
   * luciérnagas descansan): de 17:45 brinda uno en la cena (hasta las 21:00 del 24, que se va a misa, y las 23:00 del 31, que se espera
   * quieto), y de 23:40 a 1:00 (el 31, desde las 0:00) chispea un volcancito en la plaza; los cohetes son ambiente, como siempre. El 25,
   * de 9:00 a 12:00, la pelota nueva de los oseznos. `null`: lo de un día cualquiera.
   */
  function mueveFiesta(f, h) {
    const md = f.slice(5);
    if ((md === '12-24' || md === '12-31') && h >= 17.75) {
      if (h < (md === '12-24' ? 21 : 23)) return 'brinda';
      return md === '12-24' && h >= 23 + 40 / 60 ? 'chispea' : 'fiesta';
    }
    if ((md === '12-25' || md === '01-01') && h < 1) return 'chispea';
    if (md === '12-25' && h >= 9 && h < 12) return 'pelota';
    return null;
  }
  /**
   * (Campamento 41, ideas 210–215) La Navidad entera: cada fecha, su guion por turnos, de la madrugada a la medianoche (el de un día
   * cualquiera no corre ese día). Nochebuena (24): el pan de madrugada, las compras y los adornos, los tamales, la cena con su brindis,
   * la misa de gallo y, de 23:40 a 1:00, los abrazos y los regalos. Navidad (25): nadie hasta las 7:00, la pólvora y la que barre, los
   * estrenos, el recalentado, el paseo y la fresca. El 31: la limpieza, el estreno, la cena, la espera (de 23:00, todos de espaldas
   * mirando la torre) y el abrazo de las doce (162). El 1: nadie hasta las 9:00, la que barre, las visitas y la fresca. El 6, de 14:00 a
   * 17:45, se guarda la Navidad. '' si no es uno de esos ratos.
   */
  function turnoFiesta(md, h) {
    if (md === '12-24') return h >= 23 + 40 / 60 ? 'nb-doce' : h >= 21 ? 'nb-misa' : h >= 17.75 ? 'nb-cena' : h >= 11.5 ? 'nb-tamales' : h >= 7 ? 'nb-compras' : h >= 4.5 ? 'nb-madruga' : 'duerme';
    if (md === '12-25') return h < 1 ? 'nb-doce' : h < 7 ? 'duerme' : h < 9 ? 'n25-polvora' : h < 12 ? 'n25-estrena' : h < 14 ? 'n25-recalentado' : h < 17.75 ? 'n25-paseo' : h < 22 ? 'n25-fresca' : 'duerme';
    if (md === '12-31') return h < 5 ? 'duerme' : h < 11.5 ? 'f31-limpia' : h < 17.75 ? 'f31-estreno' : h < 23 ? 'f31-cena' : 'f31-espera';
    if (md === '01-01') return h < 1 ? 'f31-doce' : h < 9 ? 'e1-polvora' : h < 12 ? 'e1-barre' : h < 17.75 ? 'e1-visitas' : h < 22 ? 'e1-fresca' : 'duerme';
    if (md === '01-06' && h >= 14 && h < 17.75) return 'e6-guarda';
    return '';
  }
  /** (Campamento 41) El día de fiesta de la Navidad entera ('' si no lo es): `html[data-festivo]`, para lo que dura el día entero (los regalos del 25). */
  const festivo = (f) => ({ '12-24': 'nochebuena', '12-25': 'navidad', '12-31': 'fin', '01-01': 'anio', '01-06': 'reyes' })[f.slice(5)] ?? '';
  // ---------------------------------------------------------------------------------------------------- (Campamento 42) las fiestas del año
  /**
   * (Campamento 42) Las costumbres del resto del año, una línea cada una: con `false`, ese día vuelve a ser un día cualquiera (su turno, su
   * foco, su frase y lo que se mueve). Las religiosas y la de Difuntos las puede apagar la familia aquí sin tocar nada más.
   */
  const COSTUMBRES = {
    ramos: true, // 149 · Domingo de Ramos: a misa con su palma (religiosa)
    santos: true, // 150 · Jueves y Viernes Santo: el pueblo en silencio, sin juegos, sin escoba ni campana (religiosa)
    gloria: true, // 151 · Sábado de Gloria y Domingo de Pascua: los oseznos al lago con su llanta
    madre: true, // 153 · 10 de mayo: las mañanitas y los oseznos con su flor
    padre: true, // 219 · 17 de junio: papás en hombros y la pelota
    agostinas: true, // 156 · 5 y 6 de agosto: el pueblo estrena (sin rueda)
    misaAgosto: true, // 156 · la misa de la mañana del 6 de agosto (religiosa; con `false`, el 6 por la mañana se adorna como el 5)
    patrias: true, // 157 y 220 · el 14 y el 15 de septiembre: la antorcha, los farolitos, las banderitas (el desfile del 36 sigue igual)
    nino: true, // 158 · 1 de octubre, Día del Niño: la piñata
    difuntos: true, // 159 · 1 y 2 de noviembre: flores y, al anochecer del 2, las velitas (día de duelo para muchas familias)
    inditos: true, // 160 · 12 de diciembre: los oseznos de inditos a la iglesia (religiosa)
    // (Campamento 43) Las temporadas del pueblo (lo que cambia con la época, no con una fecha): con `false`, ese rato es el de siempre.
    mangos: true, // 152 · marzo y abril, las mañanas sin escuela y el sábado de plaza: un osezno baja mangos con su vara bajo el árbol de la plaza
    milpa: true, // 154 · las dos primeras semanas de la siembra, la dobla y la tapisca, de 6:00 a 10:00: el milpero y otro trabajan la milpa
    atolada: true, // 155 · los sábados de julio y agosto, de 16:00 a 17:45: la olla del atol en la calle y los oseznos con su elote
    posadas: true, // 161 · del 16 al 23 de diciembre, de 18:30 a 20:00: la posada, cada noche frente a otra casa (religiosa)
    mejenga: true, // 163 · los domingos de 15:00 a 16:30 (fuera de la Navidad): las porterías de palo y los oseznos jugando en la plaza
    cuentos: true, // 164 · las noches de luna llena, de 20:00 a 20:30: la abuela en la plaza y los oseznos sentados en rueda
    // (Campamento 45) Los animales de aquí, quietos (con `false`, ese animal no sale y ese rato es el de siempre).
    gallo: true, // 172 · de 5:00 a 6:00, el gallo en la plaza
    garrobo: true, // 54 · en la época seca, de 11:00 a 14:00, un garrobo al sol en la plaza
    zanates: true, // 172 · de 17:30 a 18:30, tres zanates en fila en el suelo de la plaza
    tecolote: true, // 173 · una noche de cada cuatro (nunca con luna llena ni en Navidad), el tecolote en la rama del árbol de la plaza (en algunos lugares es de mal agüero)
    vacas: true, // 174 · de 11:30 a 14:00, las vacas del potrero echadas
    garza: true, // 175 · la garza pesca en una orilla del lago por la mañana y en la otra por la tarde
    // (Campamento 50) La orilla del lago en pantallas anchas (con `false`, esa pieza no sale; el muelle y la atarraya son paisaje).
    orilla: true, // 206 · el osezno de la caña: por la tarde (15:00–17:30, si no llueve) y, sin escuela, también de 8:00 a 11:30
    banistas: true, // 206 · el Sábado de Gloria y el Domingo de Pascua, de 10:00 a 16:00, tres oseznos se bañan en el lago
    // (Campamento 46) La luna y las estrellas (con `false`, el cielo de siempre).
    conejo: true, // 179 · las noches de luna llena, los mares de la luna dibujan el conejo
    estrellas: true, // 180 · unas veinte de las 46 estrellas como en el cielo de aquí: Orión y las Cabritas (noviembre–marzo), el Alacrán (mayo–agosto)
    geminidas: true, // 181 · las noches del 13 y del 14 de diciembre los osos de la cumbre miran las estrellas fugaces en vez de dormir
    apagon: true, // 533 · una o dos noches al año se va la luz en el pueblo (solo se ve en el valle en 3D)
    lucero: true, // 182 · Venus, el lucero de la tarde o de la mañana, cuando toca de verdad
    estaciones: true, // 69 · 18 · el día del solsticio o del equinoccio, en la línea de hoy
    planetas: true, // 69 · 16 · Marte, Júpiter y Saturno, quietos, las noches en que de verdad se ven
    eclipse: true, // 183 · la luna cobriza en los eclipses totales que se ven desde aquí (tabla de la NASA)
    // (Campamento 44) Lluvia y verano: la lluvia de calendario (la misma regla de la llovizna de siempre, nunca el clima real).
    aguacero: true, // 165 · las tardes de lluvia (mayo–octubre, 14:00–17:45): paraguas, la hoja de huerta y los oseznos bajo el corredor
    charcos: true, // 166 · al escampar (17:45–18:30), dos oseznos saltan en los charcos de la plaza
    canicula: true, // 167 · del 15 de julio al 15 de agosto las tardes no traen lluvia (fechas fijas y aproximadas)
    cerco: true, // 171 · las noches de la lluviosa con la luna crecida, un cerco pálido alrededor (de oídas: por confirmar con la familia)
    // (Campamento 53C) Las historias de varios días (con `false`, esos días son los de siempre; el calendario de las demás no se mueve).
    circo: true, // 244 · del 8 al 12 de enero: la lona, la carpa, la función al anochecer y el redondel de aserrín
    casaPintada: true, // 243 · la primera semana de febrero, una casa del pueblo cambia de color en tres días
    osezno: true, // 241 · la segunda semana de marzo nace un osezno en el pueblo: los pañales, la visita y la vecina con él en brazos
    ramada: true, // 240 · de jueves a domingo, dos veces al año, la ramada de la atolada (también se apaga con `atolada`)
    globo: true, // 242 · dos veces al año, un globo rojo se escapa: domingo en la plaza, lunes en el árbol, martes en la cumbre
    mural: true, // 247 · la tercera semana de octubre los oseznos pintan un mural en la pared de la escuela
    obras: true, // 248 · lo que cada año deja (la casa repintada, el mural): con `false`, el pueblo de siempre
    // (Campamento 54) La memoria del día: lo que pasó deja rastro (con `false`, ese rato es el de siempre).
    rastro: true, // 249 · la mañana después de la piñata (2 de octubre), de 5:00 a 9:00, papelitos en la plaza; a las 7:00 alguien barre
    secan: true, // 250 · los charcos se secan poco a poco hasta las 21:00 (con `false`, como en el 44: solo de 17:45 a 18:30)
    mesaVacia: true, // 252 · la mesa de Nochebuena sigue puesta, vacía, de la 1:00 a las 7:00 del 25
    pelotaOlvidada: true, // 254 · la pelota se queda en la plaza, donde cayó, hasta las 7:00 (si esa tarde se jugó)
    chucho: true, // 255 · de 22:00 a 6:00 el perro duerme donde hubo comida o cariño (junto al puesto, en el corredor de la abuela, junto al aserrín)
    // (Campamento 55) Encuentros raros y visitas de fuera (con `false`, ese día es el de siempre; el calendario de las demás no se mueve).
    globos: true, // 257 · un domingo al mes, de 15:00 a 17:30, el de los globos en la plaza (y un osezno con el suyo)
    fotografo: true, // 258 · un domingo cada dos meses, de 9:00 a 12:00, el fotógrafo y su caballito en la plaza
    boda: true, // 259 · el último sábado de febrero, de 16:30 a 17:45, los novios salen de la iglesia (la víspera, flores al atrio)
    paletero: true, // 260 · los domingos de marzo y abril, de 14:00 a 15:30, el paletero a pie en la plaza (sin carretón ni campana)
    cine: true, // 261 · un sábado al mes de noviembre a abril, de 19:30 a 21:30, cine en una sábana en la plaza
    viajero: true, // 262 · una vez al mes, un martes, de 8:00 a 17:45, un viajero de paso: llega, come donde la tortillera, mira la iglesia y se va
    telescopio: true, // 263 · la noche de luna nueva, de 19:30 a 21:00, un vecino con su telescopio y los oseznos en fila en la plaza
    // (Campamento 57) El disfraz de diciembre (con `false`, el osezno va como siempre: nadie más cambia).
    disfrazDiciembre: true, // del 1 al 31 de diciembre de 2026, un osezno del pueblo anda disfrazado: capucha y capa verdes y máscara de metal
    raros: true, // 264 ·los raros de la madrugada (el cusuco, el tacuazín) en el sitio del tecolote, cuando tengan dibujo (hoy, solo el tecolote)
    primerAguacero: true, // 265 · a mediados de mayo, de 15:00 a 16:00, el primer aguacero: medio pueblo en la calle mirando el cielo
    // (Campamento 56) La cumbre y «Tú», a tu ritmo (con `false`, como antes).
    baul: true, // 267 · junto a los osos de la cumbre, un solo objeto a la vez (con `false`, lo plantado de antes: todo lo del día a la vez)
    chocolate: true, // 268 · el día que una compra cruza una etapa por primera vez, tres tacitas junto a los osos hasta la medianoche
    banderines: true, // 269 · de noche, un banderín en el cordel de la carpa de «Tú» por cada 25 compras, hasta doce
    semanaCumbre: true, // 271 · los días libres del baúl: lunes un libro, miércoles naipes, viernes un termo, domingo binoculares (67b: dibujados, `montana.js: objetoSemana`)
    nochesTu: true, // 272 · la carpa de «Tú» según la noche: luna llena, tras la lluvia, lunes leyendo, jueves calcetines
    // (Campamento 60) El nodo de la casa (solo si hay nodo: `MEMPOOL_URL`). Con `false`, la campana no toca con los bloques (la tarjeta sigue).
    bloque: true, // N1 · con cada bloque de la red, un toque de la campana de la torre (la luz del arco y un par de arcos); lo raro, con sus luces
  };
  /**
   * (Campamento 42) El domingo de Pascua de un año (AAAA-MM-DD), con el cálculo gregoriano de siempre (Meeus/Jones/Butcher). Es la misma
   * función que lib.js (`pascua`; cielo.js no puede importarla): `test_lib` comprueba que dan lo mismo en cuatro siglos.
   */
  function pascua(anio) {
    const a = anio % 19, b = Math.floor(anio / 100), c = anio % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25);
    const hh = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - hh - k) % 7, m = Math.floor((a + 11 * hh + 19 * l) / 433);
    const mes = Math.floor((hh + l - 7 * m + 90) / 25), diaM = (hh + l - 7 * m + 33 * mes + 19) % 32;
    return `${String(anio).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(diaM).padStart(2, '0')}`;
  }
  const masDias = (f, n) => new Date(Date.parse(`${f}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
  // Los turnos, las visitas y las historias consultan las mismas fechas.
  // Las preferencias sí se vuelven a leer cada vez que se elige la fiesta.
  const semanasSantas = new Map();
  function semanaSanta(f) {
    const anio = Number(f.slice(0, 4));
    if (!semanasSantas.has(anio)) {
      const p = pascua(anio);
      semanasSantas.set(anio, { ramos: masDias(p, -7), jueves: masDias(p, -3), viernes: masDias(p, -2), gloria: masDias(p, -1), pascua: p });
    }
    return semanasSantas.get(anio);
  }
  /**
   * (Campamento 42) La fiesta del resto del año de una fecha ('' si no hay o si su costumbre está apagada): Semana Santa (Ramos, Jueves y
   * Viernes Santo, Sábado de Gloria, Pascua: la fecha sale de `pascua`), el 10 de mayo, el 17 de junio, el 5 y el 6 de agosto, el 14 y el
   * 15 de septiembre, el 1 de octubre, el 1 y el 2 de noviembre y el 12 de diciembre. La Navidad (41) va aparte (`festivo`).
   */
  function fiestaDelAnio(f) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f ?? '')) return '';
    const md = f.slice(5), s = semanaSanta(f), C = COSTUMBRES;
    if (f === s.ramos) return C.ramos ? 'ramos' : '';
    if (f === s.jueves || f === s.viernes) return C.santos ? (f === s.jueves ? 'jueves' : 'viernes') : '';
    if (f === s.gloria || f === s.pascua) return C.gloria ? (f === s.pascua ? 'pascua' : 'gloria') : '';
    const fijas = { '05-10': ['madre', C.madre], '06-17': ['padre', C.padre], '08-05': ['agosto5', C.agostinas], '08-06': ['agosto6', C.agostinas], '09-14': ['antorcha', C.patrias], '09-15': ['patria', C.patrias], '10-01': ['nino', C.nino], '11-01': ['difuntos1', C.difuntos], '11-02': ['difuntos2', C.difuntos], '12-12': ['inditos', C.inditos] };
    const x = fijas[md];
    return x?.[1] ? x[0] : '';
  }
  /**
   * (Campamento 42, ideas 149–160 y 219–220) El guion de cada fiesta del resto del año: sus turnos pasan delante de los de un día
   * cualquiera (también un domingo o un sábado, como en la Navidad); donde el diseño dice «lo de siempre», '' (corre el turno normal).
   * Va aparte de `turnoFiesta` a propósito: las luces del pueblo y la puerta de la iglesia siguen su horario de siempre (solo las noches
   * de la Navidad se quedan encendidas) y el foco de la Navidad no se entera de estas fechas.
   */
  function turnoDelAnio(f, h) {
    const fa = fiestaDelAnio(f);
    if (!fa || h >= 22 || h < 5) return '';
    if (fa === 'ramos') return h >= 7 && h < 10 ? 'sr-ramos' : h >= 10 && h < 11.5 ? 'sr-vuelta' : '';
    if (fa === 'jueves' || fa === 'viernes') return h >= 7 && h < 20 ? 'ss-silencio' : '';
    if (fa === 'gloria' || fa === 'pascua') return fa === 'pascua' && h < 10 ? '' : h >= 7 && h < 11.5 ? 'sg-lago' : h >= 11.5 && h < 16 ? 'sg-solo' : h >= 16 && h < 17.75 ? 'sg-vuelven' : '';
    if (fa === 'madre') return h >= 5.5 && h < 7 ? 'm10-mananitas' : h >= 7 && h < 11.5 ? 'm10-flores' : h >= 11.5 && h < 14 ? 'm10-mesa' : h >= 14 && h < 17.75 ? 'm10-visita' : '';
    if (fa === 'padre') return h >= 14 && h < 17.75 ? 'p17-hombros' : '';
    if (fa === 'agosto5' || fa === 'agosto6') {
      if (fa === 'agosto6' && COSTUMBRES.misaAgosto && h >= 7.5 && h < 10) return 'ag-misa';
      return h >= 7 && h < 11.5 ? 'ag-adorna' : h >= 11.5 && h < 14 ? 'ag-almuerzo' : h >= 14 && h < 17.75 ? 'ag-elotes' : h >= 17.75 ? 'ag-plaza' : '';
    }
    if (fa === 'antorcha') return h >= 7 && h < 11.5 ? 'p14-hacen' : h >= 16 && h < 17.75 ? 'p14-antorcha' : h >= 17.75 && h < 20 ? 'p14-farolitos' : '';
    if (fa === 'patria') return h < 7 ? 'p15-banderitas' : h >= 12 && h < 15 ? 'p15-plaza' : h >= 15 && h < 17.75 ? 'p15-guarda' : '';
    if (fa === 'nino') return h >= 7 && h < 11.5 ? 'n1-cuelga' : h >= 11.5 && h < 15 ? 'n1-plaza' : h >= 15 && h < 17 ? 'n1-pinata' : h >= 17 && h < 20 ? 'n1-dulces' : '';
    if (fa === 'difuntos1' || fa === 'difuntos2') return h >= 6 && h < 11.5 ? 'd-flores' : h >= 11.5 && h < 15 ? 'd-vacio' : h >= 15 && h < 17.75 ? 'd-vuelven' : fa === 'difuntos2' && h >= 17.75 ? 'd-velitas' : '';
    if (fa === 'inditos') return h >= 6 && h < 11.5 ? 'i12-iglesia' : h >= 11.5 && h < 15 ? 'i12-plaza' : h >= 15 && h < 17.75 ? 'i12-vuelta' : '';
    return '';
  }
  /**
   * (Campamento 42) Lo que se mueve en las fiestas del año: casi siempre lo de un día cualquiera (null). Jueves y Viernes Santo no se
   * barre, no se juega a la pelota y la campana de las doce calla (`fiesta`: nadie del pueblo se mueve; los azacuanes, si es su día,
   * vuelan igual); el anochecer del 2 de noviembre, con las velitas, todo quieto (las luciérnagas descansan); y el 1 de octubre, de
   * 15:00 a 17:00, la piñata se mece (`mece`, en su capa, en lugar de la pelota).
   */
  function mueveAnio(f, h) {
    const fa = fiestaDelAnio(f);
    if ((fa === 'jueves' || fa === 'viernes') && ((h >= 7 && h < 8) || (h >= 12 && h < 12 + 5 / 60) || (h >= 15 && h < 16.5))) return azacuanes(f) && h >= 8 && h < 16 ? null : 'fiesta';
    if (fa === 'difuntos2' && h >= 17.75 && h < 22) return 'fiesta';
    if (fa === 'nino' && h >= 15 && h < 17) return 'mece';
    return null;
  }
  /** (Campamento 42) Lo que cuenta la línea de hoy de cada fiesta del año (una frase, sin «tú» y sin mandar nada). */
  const FRASE_ANIO = {
    ramos: 'Es Domingo de Ramos: por la mañana los vecinos van a misa con su palma.',
    jueves: 'Es Jueves Santo: el pueblo está en silencio.',
    viernes: 'Es Viernes Santo: el pueblo está en silencio.',
    gloria: 'Es Sábado de Gloria: los oseznos se van al lago con su llanta.',
    pascua: 'Es Domingo de Pascua: después de misa, los oseznos van al lago con su llanta.',
    madre: 'Es 10 de mayo: en el pueblo hay mañanitas y oseznos con su flor.',
    padre: 'Es Día del Padre: por la tarde, abrazos y juegos con los oseznos en el pueblo.',
    agosto5: 'Son las fiestas de agosto: el pueblo se adorna y por la tarde hay elotes locos.',
    agosto6: 'Es 6 de agosto, día del Divino Salvador del Mundo: fiesta en el pueblo.',
    antorcha: 'Es 14 de septiembre: llega la antorcha y al anochecer salen los farolitos.',
    nino: 'Es Día del Niño: por la tarde hay piñata en la plaza.',
    difuntos1: 'Es 1 de noviembre: los vecinos llevan flores y coronas de papel.',
    difuntos2: 'Es Día de los Difuntos: flores por la mañana y velitas al anochecer.',
    inditos: '12 de diciembre · Los oseznos van de inditos a la iglesia.',
  };
  // ---------------------------------------------------------------------------------------------------- (Campamento 43) las temporadas
  /** (43, idea 152) La temporada de mangos: marzo y abril. */
  const mangos = (f) => COSTUMBRES.mangos && ['03', '04'].includes(f.slice(5, 7));
  /** (43, idea 155) La atolada: los sábados de julio y agosto (cuando hay elote). */
  const atolada = (f) => COSTUMBRES.atolada && ['07', '08'].includes(f.slice(5, 7)) && semana(f) === 6;
  /** (43, idea 161) Las posadas: del 16 al 23 de diciembre; la noche de la posada (0 a 7), o −1. */
  const posadaDe = (f) => (COSTUMBRES.posadas && f.slice(5) >= '12-16' && f.slice(5) <= '12-23' ? Number(f.slice(8, 10)) - 16 : -1);
  /**
   * (43, idea 154) La faena de la milpa de una fecha: las dos primeras semanas de cada etapa (`milpa`) hay alguien trabajándola: la
   * siembra (1–14 de mayo, con el chuzo), la dobla (15–28 de agosto) y la tapisca (1–14 de noviembre, con su matate). '' si no.
   */
  function faenaDelDia(f) {
    if (!COSTUMBRES.milpa) return '';
    const md = f.slice(5);
    if (md >= '05-01' && md <= '05-14') return 'siembra';
    if (md >= '08-15' && md <= '08-28') return 'dobla';
    if (md >= '11-01' && md <= '11-14') return 'tapisca';
    return '';
  }
  /** (43) Las mañanas de un día cualquiera (los días de fiesta, su guion manda: en la milpa no hay nadie). */
  const MANANAS = ['amanece', 'manana', 'mananaLibre', 'misa', 'mercado'];
  /** (43, 154) La gente de la milpa ahora: la faena del día de 6:00 a 10:00, si el turno es una mañana de siempre; si no, ''. */
  const milpaConGente = (f, h) => (h >= 6 && h < 10 && MANANAS.includes(turno(f, h)) ? faenaDelDia(f) : '');
  /**
   * (Campamento 43) Lo que la temporada pone en el reparto de ese momento, aparte del turno (lo pasa montana.js a arte-vecinos.js:
   * `reparto`): `milpa`, la faena de la milpa ('' si nadie), y `mangos`, si el sábado de plaza de marzo y abril se bajan mangos.
   */
  // (Campamento 44, 167) `seco`: si la tarde de hoy no llueve en la época lluviosa (la canícula, una tarde de costumbre): la ropa tendida
  // se queda hasta las 16:00, como en la seca.
  const temporadaDelPueblo = (f, h) => ({ milpa: milpaConGente(f, h), mangos: mangos(f) && turno(f, h) === 'mercado', seco: epoca(f) === 'lluviosa' && !llueveLaTarde(f) });
  /** (43) La temporada del momento, para el foco ('' si no hay): los mangos, la atolada o la milpa. */
  function temporadaAhora(f, h) {
    const t = turno(f, h);
    if (t === 'tp-mangos' || (t === 'mercado' && mangos(f))) return 'mangos';
    if (t === 'tp-atolada') return 'atolada';
    return milpaConGente(f, h) ? 'milpa' : '';
  }
  /** (43) Lo que cuenta la línea de hoy el primer día de cada temporada (una frase, sin «tú» y sin mandar nada). */
  function fraseTemporada(f) {
    const md = f.slice(5);
    if (md === '03-01' && mangos(f)) return 'Es temporada de mangos: los días sin escuela, un osezno los baja con su vara en la plaza.';
    if (raiz.dataset.mundo === 'reino' && faenaDelDia(f)) {
      if (md === '05-01') return 'Empieza la siembra del trigo. El pescador prepara los surcos por las mañanas.';
      if (md === '08-15') return 'Se doran las espigas. Estas mañanas hay gente en el trigal.';
      if (md === '11-03') return 'Es tiempo de siega. Estas mañanas se atan las gavillas de trigo.';
    }
    if (raiz.dataset.mundo === 'tortuga' && faenaDelDia(f)) {
      if (md === '05-01') return 'Entra el agua a las salinas: estas mañanas llenan los estanques para criar camarón.';
      if (md === '08-15') return 'Los camarones ya crecieron. Estas mañanas hay gente en las salinas.';
      if (md === '11-03') return 'Es tiempo de camarón: estas mañanas lo sacan de las salinas.';
    }
    if (md === '05-01' && faenaDelDia(f)) return 'Empieza la siembra: estas mañanas siembran la milpa del valle.';
    if (md === '08-15' && faenaDelDia(f)) return 'Es tiempo de doblar la milpa: estas mañanas hay gente en ella.';
    if (md === '11-03' && faenaDelDia(f)) return 'Es la tapisca: estas mañanas cosechan la milpa del valle.';
    if (atolada(f) && md <= '07-07') return 'Es sábado de atolada: por la tarde hay atol de elote en el pueblo.';
    if (md === '07-15' && canicula(f)) return 'Empieza la canícula: hasta mediados de agosto, las tardes no traen lluvia.'; // (44, 167)
    return null;
  }
  // ---------------------------------------------------------------------------------------------------- (Campamento 45) los animales de aquí
  /** (45) Un sorteo de 0 a n−1 por fecha (revuelto, como `bitSemana`): igual en todos los aparatos, sin guardar nada. */
  const sorteo = (f, n) => { let x = (Math.round(Date.parse(`${f}T00:00:00Z`) / 864e5) * 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return x % n; };
  /**
   * (Campamento 45, ideas 172, 54 y 173; la 172 de la v5: «el reloj de los animales») El animal de la hora en la plaza, uno a la vez y
   * quieto (va en los trazos de los vecinos: arte-vecinos.js, `reparto`): el gallo de 5:00 a 6:00, un garrobo al sol de 11:00 a 14:00 en
   * la época seca, tres zanates en fila de 17:30 a 18:30 y, cuando el pueblo duerme, una noche de cada cuatro, el tecolote en la rama baja
   * del árbol de la plaza (nunca con luna llena ni en Navidad: el árbol es entonces el pino). La noche es la de la fecha de la tarde
   * (pasada la medianoche, la del día antes). Se mira la hora al dibujar el turno y, desde el 46 (encargo del dueño), su cambio también avisa (`libro:turno`, en
   * `aplicar`): con la página abierta, cada animal llega y se va a su hora (con el reloj de cinco minutos de `aplicar`). '' si no toca.
   */
  function animalDelPueblo(f, h) {
    const C = COSTUMBRES;
    if (h >= 5 && h < 6) return C.gallo ? 'gallo' : '';
    if (h >= 11 && h < 14) return C.garrobo && epoca(f) === 'seca' ? 'garrobo' : '';
    if (h >= 17.5 && h < 18.5) return C.zanates ? 'zanates' : '';
    if (h >= 22 || h < 4.5) {
      const noche = h < 4.5 ? diaAntes(f) : f;
      // (53C) Con la carpa o la ramada en la plaza, el tecolote no baja a la rama del árbol.
      // (Campamento 55, idea 264) Los raros de la madrugada: una noche de cada cuatro (el mismo sorteo), uno solo, nunca con luna llena ni
      // en Navidad, en el sitio del tecolote. Cuál de ellos, un segundo sorteo entre los que tienen dibujo (`x % 4k % 4 = x % 4`: con uno
      // solo, el tecolote, la noche es la de siempre). Cada uno sale desde su hora (el tecolote desde las 22:00, los demás desde las 23:00).
      const hay = RAROS.filter((r) => r.cosa && C[r.linea]);
      if (!hay.length || turno(f, h) !== 'duerme' || navidad(f) || navidad(noche) || lunaDeLaNoche(noche) || plazaOcupada(f, h)) return '';
      const s = sorteo(noche, 4 * hay.length), r = s % 4 === 0 ? hay[Math.floor(Math.abs(s) / 4)] : null; // (el sorteo puede dar negativo: `^` es con signo)
      return r && (h < 4.5 || h >= r.desde) ? r.cosa : '';
    }
    return '';
  }
  /**
   * (Campamento 55, idea 264) Los raros de la madrugada, en el sitio del tecolote (uno por noche, nunca dos). `cosa`: su dibujo (el del
   * reparto); sin dibujo (''), no sale: el cusuco a media calle y el tacuazín en el borde de un tejado con loma detrás esperan el suyo
   * (65, Fable). `linea`: su costumbre. `desde`: la hora a la que aparece (sale hasta las 4:30).
   */
  const RAROS = [
    { id: 'tecolote', linea: 'tecolote', cosa: 'tecolote', desde: 22 },
    { id: 'cusuco', linea: 'raros', cosa: '', desde: 23 },
    { id: 'tacuazin', linea: 'raros', cosa: '', desde: 23 },
  ];
  // ---------------------------------------------------------------------------------------------------- (Campamento 46) luna y estrellas
  /** La noche de una fecha y hora: la de la tarde (antes del mediodía, la del día antes). */
  const nocheDe = (f, h) => (h < 12 ? diaAntes(f) : f);
  /** (531) Lo de plata que se pone el valle en 3D con la luna, de 0 a 1: crece dos noches antes de la más llena y se va dos después. */
  function plata(f, h) {
    const t = Math.min(1, Math.max(0, (luzDeLaNoche(nocheDe(f, h)) - 0.93) / 0.06));
    return t * t * (3 - 2 * t);
  }
  /**
   * (533) Las noches en que se va la luz: una entre mayo y octubre y, la mitad de los años, otra entre febrero y abril. Es una noche cualquiera, sin
   * luna, sin lluvia por la tarde y sin fogata, y nunca en semana de fiesta ni con una historia o una visita. El sorteo dice desde qué día se busca.
   */
  const apagones = new Map();
  function apagonesDe(anio) {
    if (!apagones.has(anio)) {
      const sirve = (f) => new Date(`${f}T12:00:00Z`).getUTCDay() !== 5 && luzDeLaNoche(f) < 0.3 && !llueveLaTarde(f) && !semanaDeFiesta(f) && [20.5, 21.9].every((h) => turno(f, h) === 'fresca' && !historiaAhora(f, h));
      const busca = (desde, dias) => { const k = Math.abs(sorteo(desde, dias)); for (let i = 0; i < dias; i++) { const f = masDias(desde, (k + i) % dias); if (sirve(f)) return f; } return ''; };
      apagones.set(anio, [busca(`${anio}-05-10`, 163), sorteo(`${anio}-02-01`, 2) ? busca(`${anio}-02-08`, 79) : ''].filter(Boolean));
    }
    return apagones.get(anio);
  }
  const apagon = (f) => COSTUMBRES.apagon && apagonesDe(f.slice(0, 4)).includes(f);
  /** (531) La noche más llena del mes, una sola por luna: el músico se queda tocando hasta tarde. */
  const plenilunio = (f) => lunaDeLaNoche(f) && luzDeLaNoche(f) >= luzDeLaNoche(diaAntes(f)) && luzDeLaNoche(f) > luzDeLaNoche(diaDespues(f));
  /** (179) El conejo en la luna: las noches de luna llena (la misma regla del director: la luna de las 21:00 de esa noche). */
  const conejo = (f, h) => COSTUMBRES.conejo && lunaDeLaNoche(nocheDe(f, h));
  /**
   * (180) La figura del cielo de aquí que se ve esa temporada al anochecer: Orión con las Siete Cabritas (las Pléyades) y Aldebarán, de
   * noviembre a marzo; el Alacrán (Escorpio), de mayo a agosto; los demás meses, las estrellas de siempre (''). El dibujo, en arte.js.
   */
  const figuraDelCielo = (f) => { if (!COSTUMBRES.estrellas) return ''; const m = Number(f.slice(5, 7)); return m >= 11 || m <= 3 ? 'orion' : m >= 5 && m <= 8 ? 'alacran' : ''; };
  /** (181) Las noches de las Gemínidas (del 13 y del 14 de diciembre, de 19:00 a 5:00): los de la cumbre miran el cielo. */
  const geminidas = (f, h) => COSTUMBRES.geminidas && (h >= 19 || h < 5) && ['12-13', '12-14'].includes(nocheDe(f, h).slice(5));
  /**
   * (182) Venus, el lucero: de la mañana desde una conjunción inferior hasta la superior siguiente y de la tarde de la superior a la
   * inferior, menos los días en que el sol lo tapa (8 alrededor de la inferior, 40 alrededor de la superior). Las conjunciones publicadas
   * (inferior: 23 mar 2025, 24 oct 2026, 1 jun 2028, 6 ene 2030; superior: 6 ene 2026, 11 ago 2027, 23 mar 2029); fuera de la tabla, el
   * ciclo de 583.92 días desde la más cercana. 'manana', 'tarde' o ''.
   */
  const CONJUNCIONES = [['2025-03-23', 'i'], ['2026-01-06', 's'], ['2026-10-24', 'i'], ['2027-08-11', 's'], ['2028-06-01', 'i'], ['2029-03-23', 's'], ['2030-01-06', 'i']];
  function lucero(f) {
    if (!COSTUMBRES.lucero) return '';
    const t = Date.parse(`${f}T12:00:00Z`) / 864e5, CICLO = 583.92, ref = Date.parse(`${CONJUNCIONES[0][0]}T12:00:00Z`) / 864e5;
    const fase = (((t - ref) % CICLO) + CICLO) % CICLO; // días desde la conjunción inferior (con el ciclo medio)
    // Con la tabla, el día exacto: la última conjunción antes de la fecha y la siguiente.
    const ts = CONJUNCIONES.map(([d, k]) => [Date.parse(`${d}T12:00:00Z`) / 864e5, k]);
    let antes = null, despues = null;
    for (const c of ts) { if (c[0] <= t) antes = c; else if (!despues) despues = c; }
    if (!antes || !despues) {
      if (fase < 8 || fase > CICLO - 8 || Math.abs(fase - CICLO / 2) < 40) return '';
      return fase < CICLO / 2 ? 'manana' : 'tarde';
    }
    const margen = (c) => (c[1] === 'i' ? 8 : 40);
    if (t - antes[0] < margen(antes) || despues[0] - t < margen(despues)) return '';
    return antes[1] === 'i' ? 'manana' : 'tarde';
  }
  /**
   * (Campamento 69, idea 16) Marte, Júpiter y Saturno, calculados: la longitud de cada uno y la del Sol vistas desde la Tierra, con los
   * elementos medios de las órbitas (los del JPL para 1800–2050: precisión de minutos de arco, de sobra para saber de qué lado del Sol
   * anda cada uno). Devuelve la **elongación** de cada planeta en grados al este del Sol (0 a 360): cerca de 0 o de 360 lo tapa el Sol,
   * 180 es la oposición (toda la noche), menos de 180 se ve al anochecer y más de 180, de madrugada.
   */
  const ORBITAS = { // a (ua), e, L y ϖ en grados (en J2000) y su cambio por siglo
    tierra: [1.00000261, 0.01671123, -0.00004392, 100.46457166, 35999.37244981, 102.93768193, 0.32327364],
    marte: [1.52371034, 0.0933941, 0.00007882, -4.55343205, 19140.30268499, -23.94362959, 0.44441088],
    jupiter: [5.202887, 0.04838624, -0.00013253, 34.39644051, 3034.74612775, 14.72847983, 0.21252668],
    saturno: [9.53667594, 0.05386179, -0.00050991, 49.95424423, 1222.49362201, 92.59887831, -0.41897216],
  };
  function enOrbita(nombre, T) {
    const [a, e0, de, L0, dL, w0, dw] = ORBITAS[nombre], g = Math.PI / 180;
    const e = e0 + de * T, w = (w0 + dw * T) * g, M = ((L0 + dL * T) * g - w) % (2 * Math.PI);
    let E = M;
    for (let i = 0; i < 8; i++) E = M + e * Math.sin(E); // Kepler, por aproximaciones
    const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E);
    return [x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w)];
  }
  function elongaciones(f) {
    const T = (Date.parse(`${f}T06:00:00Z`) / 864e5 - 10957.5) / 36525; // siglos desde J2000, a la medianoche de El Salvador
    const t = enOrbita('tierra', T), sol = Math.atan2(-t[1], -t[0]), out = {};
    for (const p of ['marte', 'jupiter', 'saturno']) {
      const q = enOrbita(p, T), lon = Math.atan2(q[1] - t[1], q[0] - t[0]);
      out[p] = ((((lon - sol) * 180) / Math.PI) % 360 + 360) % 360;
    }
    return out;
  }
  /**
   * (Campamento 69, idea 18) Solsticios y equinoccios, calculados: el día (de El Salvador) en que la longitud del Sol, ya con la precesión,
   * cruza 0°, 90°, 180° o 270°. 'marzo', 'junio', 'septiembre', 'diciembre' o ''.
   */
  function estacionDelDia(f) {
    if (!COSTUMBRES.estaciones) return '';
    const lonSol = (ms) => { const T = (ms / 864e5 - 10957.5) / 36525, t = enOrbita('tierra', T); return ((Math.atan2(-t[1], -t[0]) * 180) / Math.PI + 1.396971 * T + 720) % 360; };
    const a = Date.parse(`${f}T06:00:00Z`), l0 = lonSol(a), l1 = lonSol(a + 864e5);
    for (const [g, n] of [[0, 'marzo'], [90, 'junio'], [180, 'septiembre'], [270, 'diciembre']]) {
      if (((l0 - g + 540) % 360) - 180 < 0 && ((l1 - g + 540) % 360) - 180 >= 0) return n;
    }
    return '';
  }
  const FRASE_ESTACION = {
    marzo: 'Hoy es el equinoccio de marzo: el día y la noche duran casi lo mismo.',
    junio: 'Hoy es el solsticio de junio: el día más largo del año aquí.',
    septiembre: 'Hoy es el equinoccio de septiembre: el día y la noche duran casi lo mismo.',
    diciembre: 'Hoy es el solsticio de diciembre: la noche más larga del año aquí.',
  };
  /** Lo que el cielo tiene que decir ese día para la línea de hoy (si lo del valle calla): el solsticio o el equinoccio, o null. */
  const fraseDelCielo = (f) => FRASE_ESTACION[estacionDelDia(f)] ?? null;
  /** Los que se ven esa fecha y cuándo: `{ jupiter: 'tarde' | 'noche' | 'madrugada' }` (a menos de 30° del Sol, ninguno). */
  function planetas(f) {
    const out = {};
    if (!COSTUMBRES.planetas) return out;
    for (const [p, e] of Object.entries(elongaciones(f))) {
      if (e >= 30 && e < 150) out[p] = 'tarde'; else if (e >= 150 && e <= 210) out[p] = 'noche'; else if (e > 210 && e <= 330) out[p] = 'madrugada';
    }
    return out;
  }
  /** Los que están a la vista a esta hora: al anochecer de 19:00 a 23:00, los de toda la noche de 19:00 a 5:00, de madrugada de 3:00 a 5:15. */
  const planetasAhora = (f, h) => Object.entries(planetas(f)).filter(([, k]) => (k === 'tarde' && h >= 19 && h < 23)
    || (k === 'noche' && (h >= 19 || h < 5)) || (k === 'madrugada' && h >= 3 && h < 5.25)).map(([p]) => p).join(' ');
  /** (182) El lucero a esta hora: el de la tarde de 17:30 a 20:30 y el de la mañana de 4:00 a 6:30 (`html[data-lucero]`). */
  const luceroAhora = (f, h) => { const l = lucero(f); return (l === 'tarde' && h >= 17.5 && h < 20.5) || (l === 'manana' && h >= 4 && h < 6.5) ? l : ''; };
  /**
   * (183) Los eclipses totales de luna que se ven desde aquí, con la hora de la totalidad en El Salvador (UTC−6). De la tabla de la NASA
   * («Lunar Eclipses: 2021–2030» y «2031–2040», eclipse.gsfc.nasa.gov): el máximo en TD menos 6 horas y la mitad de la totalidad a cada
   * lado; solo los que tienen la totalidad de noche aquí (los de 2029-12-20, 2036-02-11 y 2040-05-26 caen de día o con la luna puesta).
   * [fecha local, desde, hasta]. `html[data-eclipse]`: la luna se pone cobriza esos minutos.
   */
  const ECLIPSES = [['2029-06-25', 20.54, 22.24], ['2033-10-08', 4.28, 5.6], ['2036-08-06', 20.08, 21.67]];
  const eclipse = (f, h) => COSTUMBRES.eclipse && ECLIPSES.some(([d, a, b]) => d === f && h >= a && h < b);
  /** (873) Cuánto de cobre tiene la luna del valle en 3D, de 0 a 1: la sombra tarda casi una hora en taparla y otra en soltarla. */
  const cobre = (f, h) => {
    const e = COSTUMBRES.eclipse && ECLIPSES.find(([d]) => d === f), t = e ? Math.min(1, Math.max(0, Math.min((h - e[1]) / 0.9 + 1, (e[2] - h) / 0.9 + 1))) : 0;
    return t * t * (3 - 2 * t);
  };
  // ---------------------------------------------------------------------------------------------------- (Campamento 44) lluvia y verano
  /** (167) La canícula: del 15 de julio al 15 de agosto (fechas fijas y aproximadas: la de verdad cambia cada año). */
  /** (535) Lo que cuelga del borde de las tarjetas: papel picado en las fiestas de agosto, hojas en noviembre, luces en Navidad y gotas en el invierno,
   * menos en la canícula. De enero a abril, nada. @param {string} f @returns {'' | 'picado' | 'hojas' | 'luces' | 'gotas'} */
  function adorno(f) {
    const d = f.slice(5);
    if (d >= '08-01' && d <= '08-06') return 'picado';
    if (d >= '11-01' && d <= '11-30') return 'hojas';
    if (d >= '12-01' || d <= '01-06') return 'luces';
    return epoca(f) === 'lluviosa' && !canicula(f) ? 'gotas' : '';
  }
  const canicula = (f) => COSTUMBRES.canicula && f.slice(5) >= '07-15' && f.slice(5) <= '08-15';
  /** (Campamento 57) ¿Anda hoy un osezno disfrazado de capa y máscara? Solo la fecha (nunca las cuentas): diciembre de 2026, del 1 al 31. */
  const disfrazDelDia = (f) => Boolean(COSTUMBRES.disfrazDiciembre && f && f >= '2026-12-01' && f <= '2026-12-31');
  /**
   * (165, 167) ¿Llueve esta tarde? La lluvia de calendario (la misma regla de la llovizna de siempre, nunca el clima real): en la época
   * lluviosa, salvo en la canícula y salvo las tardes que tienen su costumbre (la mejenga del domingo, la atolada del sábado, la tarde de
   * una fiesta del año): esas tardes no llueve. Lo leen todos los de la tarde de lluvia: la llovizna del cielo, el capote de «Tú», el
   * paraguas de los osos de la cumbre y de la interfaz, la fiesta del hito y el pueblo (`html[data-lluvia]`, todo el día).
   */
  function lluviaDeCalendario(f) {
    if (epoca(f) !== 'lluviosa' || canicula(f)) return false;
    // Las tardes de costumbre solo se quedan secas si el pueblo tiene su tarde de lluvia (`aguacero`): con esa línea en `false`, como antes.
    if (!COSTUMBRES.aguacero) return true;
    // (580) Ni el 7 de septiembre: esa tarde se ponen los farolitos de papel por toda la plaza.
    return !atolada(f) && !(semana(f) === 0 && COSTUMBRES.mejenga) && f.slice(5) !== '09-07' && ![14, 15, 16, 17].some((h) => turnoDelAnio(f, h));
  }
  // 81 · La estación es la regla por defecto. Se puede indicar manualmente
  // el cielo de hoy sin consultar la ubicación ni un servicio meteorológico.
  const CLIMA = 'libro.clima';
  const cielos = ['despejado', 'nubes', 'llovizna', 'lluvia', 'aguacero'];
  let eleccion;
  try {
    const opc = JSON.parse(localStorage.getItem(CLIMA));
    if (opc?.fecha === dia() && cielos.includes(opc.modo)) eleccion = opc;
  } catch { /* sin almacenamiento */ }
  const climaElegido = (f) => eleccion && eleccion.fecha === f ? eleccion.modo : '';
  const esAgua = (modo) => cielos.indexOf(modo) >= 2;
  function llueveLaTarde(f) {
    const modo = climaElegido(f);
    return modo ? esAgua(modo) : lluviaDeCalendario(f);
  }
  function elegirClima(modo) {
    if (modo !== '' && !cielos.includes(modo)) return;
    eleccion = modo ? { fecha: dia(), modo } : null;
    try {
      if (modo) localStorage.setItem(CLIMA, JSON.stringify(eleccion));
      else localStorage.removeItem(CLIMA);
    } catch { /* válido durante esta visita */ }
    aplicar();
    window.dispatchEvent(new Event('libro:clima'));
  }
  // Función pura, compartida con el mirador. La tarde empieza con un
  // frente y sale el sol entre las últimas gotas. Tras 45 min se va el arco.
  function tiempo(f, h, modo = climaElegido(f)) {
    const diaLluvioso = modo ? esAgua(modo) : lluviaDeCalendario(f);
    const noche = h < 5 || h >= 19;
    const inicio = h >= 13 && h < 14 && diaLluvioso;
    const activo = diaLluvioso && h >= 14 && h < 17.75;
    const escampa = diaLluvioso && h >= 17.75 && h < 18.5;
    const carga = Math.abs(sorteo(f, 5));
    const parcial = modo ? modo !== 'despejado' : diaLluvioso || (!canicula(f) && carga < 2);
    const nivel = h < 14.5 || h >= 17.25 ? 1 : h >= 15 && h < 16.5 && carga !== 0 ? 3 : 2;
    const estado = activo ? modo || cielos[1 + nivel] : inicio ? 'frente' : escampa ? 'escampa' :
      parcial && !noche ? 'nubes' : 'despejado';
    const doble = modo ? modo === 'aguacero' : carga === 4;
    const viento = estado === 'aguacero' || inicio ? 'fuerte' : activo || canicula(f) || (h > 10 && h < 17) ? 'brisa' : 'calma';
    return {
      estado, viento, arcos: escampa ? (doble ? 2 : 1) : 0,
      suelo: h >= 5 && h < 8 ? 'rocio' : activo ? 'saltos' : diaLluvioso && h >= 17.75 && h < 21 ? 'charcos' :
        !parcial && h >= 11 && h < 17 ? 'polvo' : '',
      ocaso: ['mango', 'coral', 'lila'][Math.abs(sorteo(f, 3))],
    };
  }
  /** (166) ¿Hay charcos al escampar? Si llovió en el pueblo hasta las 17:45 (el turno de antes era el de la lluvia). */
  const charcos = (f) => COSTUMBRES.charcos && turno(f, 17.7) === 'tp-lluvia';
  /** (171) La luz de la luna de una noche (la de las 21:00, como `lunaDeLaNoche`): de 0 (nueva) a 1 (llena). */
  const luzDeLaNoche = (f) => (1 - Math.cos(2 * Math.PI * faseLunar(new Date(Date.parse(`${f}T00:00:00Z`) + 27 * 3600e3)))) / 2;
  /**
   * (171) El cerco de la luna: las noches de la época lluviosa (no en la canícula) con la luna crecida (iluminada al 75 % o más: unas nueve
   * noches de cada luna, alrededor de la llena), de 19:00 a 5:00 (pasada la medianoche, la noche del día antes). Nunca en un eclipse (la
   * luna roja manda). Es el halo de siempre, más abierto (`html[data-cerco]`, solo CSS). Que se tome por anuncio de lluvia es de oídas:
   * por confirmar con la familia (no se escribe en la app).
   */
  function cerco(f, h) {
    if (!COSTUMBRES.cerco || !(h >= 19 || h < 5) || eclipse(f, h)) return false;
    const n = nocheDe(f, h);
    return epoca(n) === 'lluviosa' && !canicula(n) && luzDeLaNoche(n) >= 0.75;
  }
  // ---------------------------------------------------------------------------------------------------- (Campamento 53C) historias de varios días
  /** (53C) El año desde el que el valle cuenta sus historias: las fechas ya vividas no cambian. */
  const HISTORIAS_DESDE = 2027;
  const dos = (n) => String(n).padStart(2, '0');
  /** El `n`-ésimo día `sem` (0 = domingo) de un mes, AAAA-MM-DD. */
  const enesimo = (a, mes, sem, n) => `${a}-${dos(mes)}-${dos(1 + ((sem - new Date(Date.UTC(a, mes - 1, 1)).getUTCDay() + 7) % 7) + 7 * (n - 1))}`;
  /**
   * (Campamento 53C, idea 239) Las historias de varios días: cosas que empiezan un día y terminan otro. Cada una, en una línea: su
   * costumbre (`linea`), lo que se ve cada día (`caps`, en orden: un capítulo por día), el primer día de cada vez que pasa en un año
   * (`inicios`), si levanta algo en la plaza (`plaza`: ese rato la plaza es suya y nadie más la usa) y la frase de la línea de hoy, solo el
   * primer día. Todo sale de la fecha: igual en todos los aparatos, no avanza «si entras», no guarda nada y no lee nada de la familia.
   * Ocho al año (el cayuco nuevo, 245, y el nido del torogoz, 246, esperan su arte: con ellos serían diez).
   */
  const HISTORIAS = [
    { id: 'circo', linea: 'circo', caps: ['lona', 'carpa', 'funcion', 'funcion', 'aserrin'], inicios: (a) => [`${a}-01-08`], plaza: true, frase: 'Llegó el circo al pueblo: estos días hay una carpa.' },
    { id: 'casa', linea: 'casaPintada', caps: ['escalera', 'media', 'entera'], inicios: (a) => [enesimo(a, 2, 1, 1)], frase: 'En el pueblo están pintando una casa de otro color.' },
    { id: 'osezno', linea: 'osezno', caps: ['panales', 'visita', 'brazos'], inicios: (a) => [enesimo(a, 3, 1, 2)], frase: 'Nació un osezno en el pueblo: delante de su casa hay pañales tendidos.' },
    { id: 'ramada', linea: 'ramada', caps: ['horcones', 'techo', 'atolada', 'solos'], inicios: (a) => [masDias(enesimo(a, 7, 6, 2), -2), masDias(enesimo(a, 8, 6, 3), -2)], plaza: true, frase: 'En la plaza levantan la ramada para la atolada del sábado.' },
    { id: 'globo', linea: 'globo', caps: ['plaza', 'arbol', 'cumbre'], inicios: (a) => [enesimo(a, 6, 0, 1), enesimo(a, 11, 0, 3)], frase: 'Hoy está el de los globos en la plaza del pueblo.' },
    { id: 'mural', linea: 'mural', caps: ['botes', 'sol', 'volcan', 'torogoz', 'posan'], inicios: (a) => [enesimo(a, 10, 1, 3)], frase: 'Esta semana los oseznos pintan un mural en la pared de la escuela.' },
  ];
  /**
   * (53C) Los días de fiesta del calendario (41, 42, el desfile y el Día de la Cruz), estén o no encendidas sus costumbres: si la familia
   * apaga una, el calendario de las historias no se mueve. La Navidad entera (1 dic – 6 ene) y Semana Santa entera (de Ramos a Pascua).
   */
  const FIJAS = ['05-03', '05-10', '06-17', '08-05', '08-06', '09-14', '09-15', '10-01', '11-01', '11-02', '12-12'];
  function diaDeFiesta(f) {
    const s = semanaSanta(f);
    return navidad(f) || (f >= s.ramos && f <= s.pascua) || FIJAS.includes(f.slice(5));
  }
  /** (53C) «La semana de fiesta»: el día de fiesta y uno a cada lado (la víspera y el día después también son suyos). */
  const semanaDeFiesta = (f) => diaDeFiesta(masDias(f, -1)) || diaDeFiesta(f) || diaDeFiesta(masDias(f, 1));
  /** (53C) Días tranquilos, como poco, entre una historia y la siguiente. */
  const DESCANSO = 5;
  const calendarios = new Map();
  /**
   * (53C, idea 239) El calendario de las historias de un año: [{ id, desde, hasta, dias }], por fecha. Solo una a la vez, ninguna en
   * semana de fiesta (las fiestas mandan) y entre una y otra al menos `DESCANSO` días tranquilos: si la fecha de una lo incumple, va una
   * semana después (o antes, o dos); si no cabe, ese año no sale (una prueba recorre los años y comprueba que todas salen). El sábado de
   * la ramada es siempre de atolada (julio o agosto).
   */
  function calendarioHistorias(anio) {
    if (calendarios.has(anio)) return calendarios.get(anio);
    const puestas = [];
    if (anio >= HISTORIAS_DESDE) {
      const pedidas = HISTORIAS.flatMap((hi) => hi.inicios(anio).map((d) => ({ hi, d }))).sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
      for (const { hi, d } of pedidas) {
        for (const s of [0, 7, -7, 14, -14]) {
          const desde = masDias(d, s), dias = hi.caps.map((_, i) => masDias(desde, i)), hasta = dias.at(-1), prev = puestas.at(-1);
          if (desde.slice(0, 4) !== String(anio) || hasta.slice(0, 4) !== String(anio) || dias.some(semanaDeFiesta)) continue;
          if (prev && desde <= masDias(prev.hasta, DESCANSO)) continue;
          if (hi.id === 'ramada' && !['07', '08'].includes(dias[2].slice(5, 7))) continue;
          puestas.push({ id: hi.id, desde, hasta, dias });
          break;
        }
      }
    }
    calendarios.set(anio, puestas);
    return puestas;
  }
  /**
   * (53C) La historia de una fecha: { id, cap, i, n } (el capítulo de hoy, cuál es y cuántos tiene) o null. Con su costumbre apagada,
   * null (la ramada también con la atolada apagada: es su ramada).
   */
  function historiaDelDia(f) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f ?? '')) return null;
    const x = calendarioHistorias(Number(f.slice(0, 4))).find((c) => f >= c.desde && f <= c.hasta);
    const hi = x && HISTORIAS.find((c) => c.id === x.id);
    if (!hi || !COSTUMBRES[hi.linea] || (hi.id === 'ramada' && !COSTUMBRES.atolada)) return null;
    const i = x.dias.indexOf(f);
    return { id: hi.id, cap: hi.caps[i], i, n: hi.caps.length };
  }
  /**
   * (53C) El capítulo a esta hora (lo que pide el reparto de los vecinos): los días de función del circo, la carpa de día y la función de
   * 17:45 a 20:00; el último, el redondel de aserrín hasta que lo barren (a las 11:30 ya no está). Cambia con el turno: `libro:turno`.
   */
  function historiaAhora(f, h) {
    const x = historiaDelDia(f);
    if (!x) return null;
    if (x.cap === 'funcion' && !(h >= 17.75 && h < 20)) return { ...x, cap: 'carpa' };
    if (x.cap === 'aserrin' && h >= 11.5) return null;
    return x;
  }
  /** (53C) ¿Hay algo levantado en la plaza a esta hora (la lona, la carpa, la ramada, el aserrín)? Ese rato la plaza es de la historia. */
  const plazaOcupada = (f, h) => { const x = historiaAhora(f, h); return Boolean(x && HISTORIAS.find((c) => c.id === x.id).plaza); };
  /**
   * (53C, 241) Desde que nace hasta fin de año, algunas tardes (una de cada tres, por sorteo, de 14:00 a 17:45 y nunca un día de otra
   * historia) la vecina sale con el osezno en brazos a su corredor. Es de fondo: no es foco ni cuenta como historia.
   */
  function conElOsezno(f, h) {
    if (!COSTUMBRES.osezno || h < 14 || h >= 17.75 || historiaDelDia(f) || !/^\d{4}/.test(f ?? '')) return false;
    const nace = calendarioHistorias(Number(f.slice(0, 4))).find((x) => x.id === 'osezno');
    return Boolean(nace) && f > nace.hasta && sorteo(f, 3) === 0;
  }
  /** (53C, 243) La casa que se pinta cada año (su número en las casas del pueblo, `arte-pueblo.js: CASAS`), una distinta cada año. */
  const CASAS_PINTADAS = [1, 3, 0, 2, 5, 4, 6];
  /**
   * (53C, ideas 243, 247 y 248) Lo que cada año deja en el pueblo (lo lee arte-pueblo.js al dibujarlo, una vez al día): `casas`, las
   * repintadas hasta hoy ([casa, paso de color]…, en orden: la de este año, desde el tercer día de su obra); `obra`, la de esos días
   * ({ casa, paso, cap }); y `mural`, cuántas manchas tiene el mural de la escuela (de 0 a 3; null si no hay: antes del primero). El
   * mural se queda hasta el octubre siguiente, cuando lo cambian. Con `obras` en `false`, el pueblo de siempre (salvo la obra de estos
   * días); el tope de lo que pesa (`PESO_OBRAS`) lo vigila el banco.
   */
  function obrasDelPueblo(f) {
    const r = { casas: [], obra: null, mural: null };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f ?? '')) return r;
    const anio = Number(f.slice(0, 4));
    for (let a = HISTORIAS_DESDE; a <= anio; a++) {
      const cal = calendarioHistorias(a), casa = cal.find((x) => x.id === 'casa'), mural = cal.find((x) => x.id === 'mural');
      const i = CASAS_PINTADAS[(a - HISTORIAS_DESDE) % CASAS_PINTADAS.length], paso = 1 + ((a - HISTORIAS_DESDE) % 4);
      if (casa && COSTUMBRES.casaPintada) {
        if (f >= casa.desde && f <= casa.hasta) r.obra = { casa: i, paso, cap: ['escalera', 'media', 'entera'][casa.dias.indexOf(f)] };
        if (f >= casa.hasta && (COSTUMBRES.obras || f === casa.hasta)) r.casas.push([i, paso]);
      }
      if (mural && COSTUMBRES.mural) {
        const j = mural.dias.indexOf(f);
        if (j >= 0) r.mural = [0, 1, 2, 3, 3][j];
        else if (f > mural.hasta && COSTUMBRES.obras) r.mural = 3;
      }
    }
    return r;
  }
  /** (53C, 248) El tope escrito de lo que pesa lo que cada año deja: como mucho 12 nodos en la escena (lo vigila el banco). */
  const PESO_OBRAS = { tope: 12, mural: 3, colores: 4 };
  // ---------------------------------------------------------------------------------------------------- (Campamento 54) la memoria del día
  /**
   * (Campamento 54, idea 249) Lo que quedó de ayer: la mañana después de una fiesta, de 5:00 a 9:00, su rastro en la plaza (desde las 7:00
   * alguien lo barre; a las 9:00 ya no queda nada). Una línea por rastro: la cosa que deja y la fiesta de ayer que lo deja. Solo los
   * papelitos de la piñata tienen dibujo (la maqueta `s-confeti`); el arroz de una boda, los farolitos apagados del 15 de septiembre y los
   * pétalos del lunes de Pascua esperan el suyo (65, Fable).
   */
  const RASTROS = [{ id: 'pinata', cosa: 'confeti', ayer: (f) => fiestaDelAnio(f) === 'nino' }];
  function rastroDeAyer(f, h) {
    if (!COSTUMBRES.rastro || h < 5 || h >= 9) return '';
    const ay = diaAntes(f);
    // (Campamento 55, idea 256) Y el rastro de una visita de ayer, si tiene dibujo (hoy ninguno: el arroz de la boda espera el suyo, 65).
    return RASTROS.find((x) => x.ayer(ay))?.cosa || (visitaDelDia(ay)?.actos.rastro.cosa ?? '');
  }
  /**
   * (Campamento 54, idea 250, sustituye a la 166) Los charcos que se secan: al escampar (17:45) tres, a las 18:30 dos, a las 19:30 uno y a
   * las 21:00 ninguno; en junio y septiembre (llueve fuerte) duran una hora más. Con la plaza ocupada (53C), ninguno. Con `secan` en
   * false, como en el 44: solo los tres del turno de los charcos (17:45–18:30), que dibuja el turno; aquí, 0.
   */
  function charcosAhora(f, h) {
    if (!COSTUMBRES.secan || !charcos(f) || h < 17.75 || plazaOcupada(f, h) || plazaDeVisita(f, h)) return 0; // (55) ni con una visita en la plaza
    const x = ['06', '09'].includes(f.slice(5, 7)) ? 1 : 0;
    return h < 18.5 + x ? 3 : h < 19.5 + x ? 2 : h < 21 + x ? 1 : 0;
  }
  /** (Campamento 54, idea 252) La mesa de Nochebuena, vacía, de la 1:00 (pasados los abrazos) a las 7:00 del 25 (cuando empieza la pólvora). */
  const mesaVacia = (f, h) => COSTUMBRES.mesaVacia && f.slice(5) === '12-25' && h >= 1 && h < 7;
  /** (Campamento 54, idea 254) Las tardes que terminan con la pelota en la plaza (a las 16:24 aún se juega o está quieta en su sitio). */
  const PELOTA_TARDE = ['vuelta', 'tp-mejenga', 'tp-atolada', 'p17-hombros', 'm10-visita'];
  /**
   * (Campamento 54, idea 254) La pelota olvidada: si esa tarde se jugó, la pelota se queda donde cayó, de 17:45 (de 16:30 a 17:45 ya
   * está, quieta, la de la vuelta) a las 7:00, cuando un osezno la recoge. Con lluvia no se jugó (no hay). Fuera de la Navidad entera
   * (sus noches tienen su guion) y nunca con la plaza ocupada.
   */
  function pelotaOlvidada(f, h) {
    if (!COSTUMBRES.pelotaOlvidada || !(h >= 17.75 || h < 7)) return false;
    const tarde = h < 7 ? diaAntes(f) : f;
    return !navidad(tarde) && !navidad(f) && PELOTA_TARDE.includes(turno(tarde, 16.4)) && !plazaOcupada(tarde, 16.4) && !plazaOcupada(f, h) && !plazaDeVisita(f, h); // (55) ni con una visita en la plaza
  }
  /**
   * (Campamento 54, idea 255) El chucho se acuerda: de 22:00 a 6:00 el perro duerme donde hubo comida o cariño la noche de antes: junto
   * al puesto de la pupusera (si hubo pupusas) o en el corredor de la abuela, donde tomó el fresco (si hubo fresca); si hubo las dos, lo
   * decide el sorteo de esa noche. La madrugada después del circo, junto al redondel de aserrín. Fuera de la Navidad entera. '' si no.
   */
  function chucho(f, h) {
    if (!COSTUMBRES.chucho || !(h >= 22 || h < 6) || !/^\d{4}-\d{2}-\d{2}$/.test(f ?? '')) return '';
    const noche = h < 12 ? diaAntes(f) : f;
    if (navidad(noche) || navidad(f)) return '';
    if (historiaAhora(f, h)?.cap === 'aserrin') return 'aserrin';
    const pupusas = ['pupusas', 'tp-charcos'].includes(turno(noche, 19)), fresca = turno(noche, 21) === 'fresca';
    if (pupusas && fresca) return sorteo(noche, 2) ? 'abuela' : 'puesto';
    return pupusas ? 'puesto' : fresca ? 'abuela' : '';
  }
  /**
   * (Campamento 54, ideas 249–255) La memoria del día: lo que pasó deja rastro y el rastro sustituye a algo (no se suma). Todo sale de la
   * fecha y la hora (igual en todos los aparatos, no guarda nada en el aparato, no lee nada de la familia) y todo es quieto: otro reparto
   * de los mismos trazos, en el grupo de los vecinos (arte-vecinos.js: `reparto`, opción `memoria`). null sin fecha.
   *   rastro   '' o la cosa que quedó de ayer en la plaza (249); `barre`: desde las 7:00 alguien la barre
   *   charcos  0 a 3 (250)          mesa    la mesa de Nochebuena, vacía (252)
   *   pelota   la pelota olvidada (254)   perro   '', 'puesto', 'abuela' o 'aserrin' (255)
   * (Las huellas en la nieve, 251, las sillas que se quedan, 252, y el día que se acumula, 253, esperan su dibujo: 65, Fable.)
   */
  function memoriaDelDia(f, h) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f ?? '')) return null;
    const rastro = rastroDeAyer(f, h);
    return { rastro, barre: Boolean(rastro) && h >= 7, charcos: charcosAhora(f, h), mesa: mesaVacia(f, h), pelota: pelotaOlvidada(f, h), perro: chucho(f, h) };
  }
  /**
   * (54) La memoria en una clave corta: cuando cambia con la página abierta, se rehacen los vecinos (`libro:turno`, como el animal de la
   * hora del 46). Casi siempre cae en un cambio de turno; fuera de ellos, como mucho dos veces al día (los charcos de las 19:30 y las
   * 21:00 —20:30 en junio y septiembre— y los papelitos barridos a las 9:00 del 2 de octubre).
   */
  const claveMemoria = (f, h) => { const m = memoriaDelDia(f, h); return m ? [m.rastro + (m.barre ? '+' : ''), m.charcos, m.mesa ? 1 : 0, m.pelota ? 1 : 0, m.perro].join('|') : ''; };
  // ---------------------------------------------------------------------------------------------------- (Campamento 55) visitas y encuentros raros
  /** (55) El año desde el que vienen las visitas (como las historias, 53C): las fechas ya vividas, las del banco y las pruebas de 2026 no cambian. */
  const VISITAS_DESDE = 2027;
  /** El último día `sem` (0 = domingo) de un mes, AAAA-MM-DD. */
  const ultimo = (a, mes, sem) => { const fin = new Date(Date.UTC(a, mes, 0)); return masDias(fin.toISOString().slice(0, 10), -((fin.getUTCDay() - sem + 7) % 7)); };
  /** Todos los días `sem` de un mes, en orden. */
  const losDe = (a, mes, sem) => [1, 2, 3, 4, 5].map((n) => enesimo(a, mes, sem, n)).filter((d) => Number(d.slice(8)) <= new Date(Date.UTC(a, mes, 0)).getUTCDate());
  /**
   * (Campamento 55, idea 263) La noche de luna nueva: una sola por lunación (la noche cuya luna de las 21:00, como `lunaDeLaNoche`, está a
   * menos de medio día de la nueva: dos noches seguidas se separan un día de luna, el ancho de la ventana).
   */
  const MEDIO_DIA_LUNAR = 0.5 / 29.530588853;
  const lunaNueva = (f) => { const fa = faseLunar(new Date(Date.parse(`${f}T00:00:00Z`) + 27 * 3600e3)); return fa < MEDIO_DIA_LUNAR || fa >= 1 - MEDIO_DIA_LUNAR; };
  /**
   * (Campamento 55, ideas 256–265) Las visitas de fuera y los encuentros raros, una línea cada uno. Todo sale de la fecha y la hora (igual en
   * todos los aparatos, no guarda nada en el aparato, no lee nada de la familia, no depende de si se compró) y todo es quieto: otro reparto
   * de los mismos osos y de los mismos trazos (arte-vecinos.js: `reparto`).
   *   linea    su costumbre (`COSTUMBRES`)            rareza  su peldaño en la escalera del director (51)
   *   donde    'plaza' (la ocupa ese rato), 'atrio', 'calle' o 'pueblo' (va de un sitio a otro)
   *   desde, hasta   las horas del día de la visita (las de un turno propio, `vi-…`; el viajero no tiene turno: va con los de siempre)
   *   pide(a)  los días que pide en un año: una lista de grupos, cada uno con sus días por orden de preferencia (el primero libre)
   *   hoy(f)   lo que ese día además pide (el de los globos no viene si llueve esa tarde; el primer aguacero, solo si llueve)
   *   actos    (idea 256) víspera, día y rastro, siempre con objetos y nunca con un cartel: { cosa, … } si tiene dibujo; { falta } si
   *            espera el suyo (la fila de 65, para Fable). El rastro va por la memoria del día (54: `memoriaDelDia`).
   * El orden de la tabla es el de reparto de días: la luna nueva es fija y va primero; el paletero toma los domingos que quedan.
   */
  const VISITAS = [
    { id: 'telescopio', linea: 'telescopio', rareza: 'mes', donde: 'plaza', desde: 19.5, hasta: 21,
      pide: (a) => Array.from({ length: 366 }, (_, i) => masDias(`${a}-01-01`, i)).filter((d) => d.startsWith(String(a)) && lunaNueva(d)).map((d) => [d]),
      actos: { vispera: { falta: 'nada la anuncia (es la luna)' }, dia: { falta: 'el telescopio que apunta al cielo' }, rastro: { falta: 'ninguno' } } },
    { id: 'aguacero', linea: 'primerAguacero', rareza: 'anio', donde: 'pueblo', desde: 15, hasta: 16,
      pide: (a) => [Array.from({ length: 17 }, (_, i) => `${a}-05-${dos(15 + i)}`).filter((d) => semana(d) !== 0)], // el domingo de la mejenga no llueve
      hoy: (f) => COSTUMBRES.aguacero && llueveLaTarde(f),
      actos: { vispera: { falta: 'el nubarrón de la tarde (168)' }, dia: { cosa: 'tendederoCorto' }, rastro: { falta: 'los charcos del día siguiente, sin lluvia' } } },
    { id: 'boda', linea: 'boda', rareza: 'anio', donde: 'atrio', desde: 16.5, hasta: 17.75,
      pide: (a) => [[ultimo(a, 2, 6), masDias(ultimo(a, 2, 6), -7), masDias(ultimo(a, 2, 6), -14)]],
      actos: { vispera: { cosa: 'flores', desde: 14, hasta: 17.75 }, dia: { cosa: 'novios' }, rastro: { falta: 'el arroz en el atrio, de 5:00 a 9:00' } } },
    { id: 'globos', linea: 'globos', rareza: 'mes', donde: 'plaza', desde: 15, hasta: 17.5,
      pide: (a) => Array.from({ length: 12 }, (_, m) => losDe(a, m + 1, 0).slice(0, 4)),
      hoy: (f) => !llueveLaTarde(f),
      actos: { vispera: { falta: 'nada la anuncia' }, dia: { cosa: 'globero' }, rastro: { falta: 'un globo atorado en un alambre' } } },
    { id: 'fotografo', linea: 'fotografo', rareza: 'mes', donde: 'plaza', desde: 9, hasta: 12,
      pide: (a) => [1, 3, 5, 7, 9, 11].map((m) => { const d = losDe(a, m, 0); return [d[3], d[2], d[1]].filter(Boolean); }),
      actos: { vispera: { falta: 'nada la anuncia' }, dia: { cosa: 'fotografo' }, rastro: { falta: 'ninguno' } } },
    { id: 'cine', linea: 'cine', rareza: 'mes', donde: 'plaza', desde: 19.5, hasta: 21.5,
      pide: (a) => [1, 2, 3, 4, 11, 12].map((m) => losDe(a, m, 6).slice(1, 4)),
      actos: { vispera: { falta: 'la sábana colgada en la plaza desde la tarde' }, dia: { cosa: 'tendedero', falta: 'la sábana blanca con su luz quieta' }, rastro: { falta: 'ninguno' } } },
    { id: 'viajero', linea: 'viajero', rareza: 'mes', donde: 'pueblo', desde: 8, hasta: 17.75,
      pide: (a) => Array.from({ length: 12 }, (_, m) => { const ma = ultimo(a, m + 1, 2), ju = ultimo(a, m + 1, 4); return [ma, masDias(ma, -7), ju, masDias(ju, -7)]; }),
      actos: { vispera: { falta: 'nada la anuncia (es de paso)' }, dia: { cosa: 'campesino', falta: 'su maletín' }, rastro: { falta: 'ninguno' } } },
    { id: 'paletero', linea: 'paletero', rareza: 'semana', donde: 'plaza', desde: 14, hasta: 15.5,
      pide: (a) => [...losDe(a, 3, 0), ...losDe(a, 4, 0)].map((d) => [d]),
      actos: { vispera: { falta: 'nada la anuncia (es cada domingo)' }, dia: { cosa: 'paletero' }, rastro: { falta: 'los palitos de paleta' } } },
  ];
  const calendariosVisitas = new Map();
  /**
   * (Campamento 55) El calendario de las visitas de un año: { día: id }. Una visita al día como mucho (nunca dos a la vez); ninguna en
   * semana de fiesta (la del 53C: el día de fiesta y uno a cada lado, la Navidad y Semana Santa enteras) ni un día de historia (53C: la
   * plaza o la calle son de ella). Si el día pedido no puede, el siguiente de su grupo; si ninguno, ese mes (o ese año) no viene. No mira
   * `COSTUMBRES` ni la lluvia: con una línea apagada, las demás siguen en su día (lo de cada día se mira en `visitaDelDia`).
   */
  function calendarioVisitas(anio) {
    if (calendariosVisitas.has(anio)) return calendariosVisitas.get(anio);
    const dias = {};
    if (anio >= VISITAS_DESDE) {
      const historia = new Set(calendarioHistorias(anio).flatMap((x) => x.dias));
      for (const vi of VISITAS) {
        for (const grupo of vi.pide(anio)) {
          const d = grupo.find((x) => x?.startsWith(String(anio)) && !dias[x] && !historia.has(x) && !semanaDeFiesta(x));
          if (d) dias[d] = vi.id;
        }
      }
    }
    calendariosVisitas.set(anio, dias);
    return dias;
  }
  /** (55) La visita de una fecha (la línea de `VISITAS`) o null: con su costumbre apagada o lo que pide ese día (`hoy`), null. */
  function visitaDelDia(f) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f ?? '')) return null;
    const id = calendarioVisitas(Number(f.slice(0, 4)))[f];
    if (!id) return null;
    const vi = VISITAS.find((x) => x.id === id);
    return vi && COSTUMBRES[vi.linea] && (!vi.hoy || vi.hoy(f)) ? vi : null;
  }
  /** (55) El turno de una visita a esa hora (`vi-…`), o '': todas menos el viajero, que va con los turnos de siempre. */
  function turnoVisita(f, h) {
    const vi = visitaDelDia(f);
    return vi && vi.id !== 'viajero' && h >= vi.desde && h < vi.hasta ? `vi-${vi.id}` : '';
  }
  /** (55) ¿Hay una visita en la plaza a esta hora? Ese rato la plaza es suya (sin mejenga, pelota, cuentos ni charcos). */
  const plazaDeVisita = (f, h) => { const vi = visitaDelDia(f); return Boolean(vi && vi.donde === 'plaza' && h >= vi.desde && h < vi.hasta); };
  /**
   * (Campamento 55, idea 262) El viajero, a esta hora: 'llega' (8:00–11:30, por la punta de la calle), 'come' (11:30–14:00, junto a la
   * tortillera), 'mira' (14:00–16:00, la iglesia, de espaldas), 'seVa' (16:00–17:45, por la otra punta); la tarde que llueve, 'resguarda'
   * (14:00–17:45, bajo un corredor). '' si no. Cada tramo empieza con un cambio de turno (salvo la llegada): no repinta nada de más; su sitio
   * se mira al dibujar el turno, como los vecinos con oficio (52).
   */
  function viajeroAhora(f, h) {
    const vi = visitaDelDia(f);
    if (vi?.id !== 'viajero' || h < vi.desde || h >= vi.hasta) return '';
    if (h < 11.5) return 'llega';
    if (h < 14) return 'come';
    if (llueveLaTarde(f)) return 'resguarda';
    return h < 16 ? 'mira' : 'seVa';
  }
  /**
   * (Campamento 55, idea 256) La víspera de una visita a esta hora (la de mañana), si tiene dibujo: { id, cosa }, o null. Hoy solo la
   * boda: la tarde antes (14:00–17:45, turnos de la tarde: no repinta nada de más) una vecina lleva flores al atrio.
   */
  function visperaAhora(f, h) {
    const vi = visitaDelDia(masDias(f, 1)), v = vi?.actos.vispera;
    return v?.cosa && h >= v.desde && h < v.hasta && !turnoVisita(f, h) ? { id: vi.id, cosa: v.cosa } : null;
  }
  /** (55) Lo que pide el reparto de una visita a esta hora (el viajero y la víspera), o null. */
  const visitaAhora = (f, h) => { const vj = viajeroAhora(f, h), ve = visperaAhora(f, h); return vj || ve ? { viajero: vj, vispera: ve?.cosa ?? '' } : null; };
  /**
   * (Campamento 45, ideas 174 y 175) Lo del valle que cambia con la hora sin que nada se mueva: poses quietas que enseña el CSS
   * (`html[data-valle]`, separadas por espacios), como las de la cumbre (0 capas, 0 animaciones; ya están dibujadas):
   *   vacas  11:30–14:00 (174): las vacas del potrero, echadas (la pose de la noche)
   *   garza  12:00–19:00 (175): la garza pesca en la otra orilla del lago (de noche no hay garza)
   */
  const VALLE = [
    { id: 'vacas', cuando: (_f, h) => COSTUMBRES.vacas && h >= 11.5 && h < 14, pesa: { capas: 0, anim: 0 } },
    { id: 'garza', cuando: (_f, h) => COSTUMBRES.garza && h >= 12 && h < 19, pesa: { capas: 0, anim: 0 } },
  ];
  const poseValle = (f, h) => VALLE.filter((v) => v.cuando(f, h)).map((v) => v.id).join(' ');
  /**
   * (Campamento 50, idea 206) La orilla del lago en pantallas anchas, por la hora (`html[data-orilla]`; poses quietas ya dibujadas, 0 capas
   * y 0 animaciones; aparte de `data-valle`, que no cambia):
   *   cana      el osezno de la caña: por la tarde (15:00–17:30; con lluvia no) y, los días sin escuela, también de 8:00 a 11:30
   *   banistas  el Sábado de Gloria y el Domingo de Pascua, de 10:00 a 16:00 (los demás días ni se dibujan: `banistas(f)`)
   */
  const banistas = (f) => COSTUMBRES.banistas && ['gloria', 'pascua'].includes(fiestaDelAnio(f));
  const ORILLA = [
    { id: 'cana', cuando: (f, h) => COSTUMBRES.orilla && !banistas(f) && ((h >= 15 && h < 17.5 && !llueveLaTarde(f)) || (!escuela(f) && h >= 8 && h < 11.5)), pesa: { capas: 0, anim: 0 } },
    { id: 'banistas', cuando: (f, h) => banistas(f) && h >= 10 && h < 16, pesa: { capas: 0, anim: 0 } },
  ];
  const orillaDelLago = (f, h) => ORILLA.filter((v) => v.cuando(f, h)).map((v) => v.id).join(' ');
  /**
   * (Campamento 35, idea 102) El turno del Pueblo de los Osos: quién está en la calle según la hora y el día (El Salvador). Amanece
   * (5:00–7:00: el que se estira, el panadero, la que barre), mañana (hasta las 11:30; entre semana los oseznos están en la escuela,
   * salvo en vacaciones, del 15 de noviembre al 15 de enero), siesta (hasta las 14:00), tarde (hasta las 17:45: los oseznos en la
   * plaza), pupusas (hasta las 22:00: la pupusera) y duerme (22:00–5:00: nadie). Como `mueve`, lo pinta montana.js y el CSS no.
   */
  function vacaciones(f) { const md = f.slice(5); return md >= '11-15' || md <= '01-15'; }
  /** (Campamento 40) ¿Hay escuela ese día? Entre semana, fuera de vacaciones y no el 15 de septiembre (es feriado: hay desfile). */
  function escuela(f) { const sem = new Date(`${f}T12:00:00Z`).getUTCDay(); return sem >= 1 && sem <= 5 && !vacaciones(f) && f.slice(5) !== '09-15'; }
  function turno(f, h) {
    // (Campamento 36) El calendario del pueblo: el desfile del 15 de septiembre (7:00–12:00), Nochebuena y el 31 (18:00–1:00, pasada
    // la medianoche ya es el 25 o el 1), la misa del domingo (7:30–10:00), el sábado de plaza (7:00–12:00) y, en Navidad, la posada
    // frente al nacimiento al anochecer (1 dic – 6 ene).
    const md = f.slice(5);
    if (md === '09-15' && h >= 7 && h < 12) return 'desfile';
    // (Campamento 41) La Navidad entera: el 24, 25, 31 y 1 el día entero es de la fiesta; el 6, su tarde (antes, del 24 y el 31 solo había
    // una estampa de 18:00 a 1:00, `nochebuena`).
    const fi = turnoFiesta(md, h);
    if (fi) return fi;
    // (Campamento 42) Las fiestas del resto del año (Semana Santa, el 10 de mayo, agosto, septiembre, el Día del Niño, Difuntos, el 12 de
    // diciembre): su guion pasa delante del de un día cualquiera (también de la misa del domingo y del sábado de plaza).
    const fa = turnoDelAnio(f, h);
    if (fa) return fa;
    // (Campamento 55) Las visitas de fuera y los encuentros raros (el de los globos, la boda, el paletero, el telescopio, el primer
    // aguacero…): su turno pasa delante del de un día cualquiera (también de la misa, la mejenga y la tarde de lluvia). Nunca en semana de
    // fiesta ni un día de historia (`calendarioVisitas`).
    const vi = turnoVisita(f, h);
    if (vi) return vi;
    // (Campamento 40) El día entero del pueblo: antes del alba el panadero (4:30, idea 140), a mediodía la tortillera (11:30, 136) y,
    // los días de escuela, la salida (12:00–12:30, 137), la siesta en hamaca (12:30, 138), la vuelta del cantón (16:00, 144: también
    // es cuando se recoge la ropa tendida, 143) y la fresca (20:00–22:00, 139). Cada cambio de turno rehace solo `.v-vecinos`.
    if (h >= 22 || h < 4.5) return 'duerme';
    if (h < 5) return 'alba';
    if (h < 7) return 'amanece';
    const sem = new Date(`${f}T12:00:00Z`).getUTCDay();
    if (sem === 0 && h >= 7.5 && h < 10) return 'misa';
    if (sem === 6 && h < 12) return 'mercado';
    // (Campamento 43) Las temporadas del pueblo: otros turnos de los mismos osos, dentro de los de siempre (las fiestas de arriba mandan).
    // Marzo y abril, las mañanas sin escuela, los mangos (152); el domingo de 15:00 a 16:30, la mejenga (163); los sábados de julio y
    // agosto, la atolada (155); del 16 al 23 de diciembre, de 18:30, la posada (161); y las noches de luna llena, de 20:00 a 20:30, los
    // cuentos en la plaza (164). La milpa con su gente (154) no es un turno: va con el de la mañana (`temporadaDelPueblo`).
    if (h < 11.5) return escuela(f) ? 'manana' : mangos(f) ? 'tp-mangos' : 'mananaLibre';
    if (h < 12.5) return h >= 12 && escuela(f) ? 'salida' : 'tortillas';
    if (h < 14) return 'siesta';
    // (53C) Con algo levantado en la plaza (la ramada, la carpa), la plaza es de la historia: ni mejenga, ni charcos, ni cuentos.
    const ocupada = plazaOcupada(f, h);
    if (sem === 0 && h >= 15 && h < 16.5 && COSTUMBRES.mejenga && !navidad(f) && !ocupada) return 'tp-mejenga';
    // (Campamento 44) Las tardes de lluvia (165), de 14:00 a 17:45, son otro reparto de la tarde y de la vuelta (paraguas, la hoja de
    // huerta, los oseznos bajo el corredor); al escampar, de 17:45 a 18:30, los charcos (166), antes de las pupusas.
    const llueve = COSTUMBRES.aguacero && llueveLaTarde(f);
    if (h < 16) return llueve ? 'tp-lluvia' : 'tarde';
    if (h < 17.75) return atolada(f) ? 'tp-atolada' : llueve ? 'tp-lluvia' : 'vuelta';
    if (h < 20) return md >= '12-01' || md <= '01-06' ? (h >= 18.5 && posadaDe(f) >= 0 ? 'tp-posada' : 'posada') : h < 18.5 && charcos(f) && !ocupada ? 'tp-charcos' : 'pupusas';
    if (h < 20.5 && COSTUMBRES.cuentos && lunaDeLaNoche(f) && !ocupada) return 'tp-cuentos';
    return 'fresca';
  }
  /**
   * (Campamento 40, idea 146) Las sombras del pueblo siguen al sol, por turnos (no cada minuto): largas al amanecer y en la vuelta de
   * la tarde, cortas a mediodía, como siempre el resto. Lo enseña el CSS (`html[data-sombra]`) sobre los trazos que ya existen.
   */
  function sombraDelPueblo(h) {
    if ((h >= 5 && h < 7) || (h >= 16 && h < 17.75)) return 'larga';
    if (h >= 11.5 && h < 14) return 'corta';
    return '';
  }
  /**
   * (Campamento 40, idea 147) Las luces del pueblo se encienden una a una: a las 17:45 los faroles, a las 18:00 la iglesia y a las 18:15
   * las ventanas; a las 22:00 (el pueblo se duerme) se apagan las ventanas y a las 23:00 la iglesia (los faroles, toda la noche). Antes
   * (16:30–17:45) aún no hay ninguna; los ratos de fiesta de la Navidad entera, todas. `html[data-luces]`: 'ninguna', 'faroles', 'iglesia' o '' (como siempre: todas las que tocan).
   */
  function lucesDelPueblo(f, h) {
    // La noche de fiesta (la misa de gallo, la espera del 31, los abrazos de las doce) el pueblo no se apaga: todas las luces.
    const fi = turnoFiesta(f.slice(5), h);
    if (fi && fi !== 'duerme') return '';
    // (Campamento 52, ideas 140 y 231) De 4:30 a 5:00 la única luz del pueblo es el horno del panadero (los faroles, apagados); el lunes
    // descansa: solo los faroles, como antes.
    if (h >= 4.5 && h < 5) return semana(f) === 1 ? 'faroles' : 'horno';
    if (h >= 16.5 && h < 17.75) return 'ninguna';
    // (52, ideas 147 y 234) Las luces van detrás del sacristán: a las 17:45 enciende la iglesia (`templo`: solo ella), a las 18:00 los
    // faroles y a las 18:15 las ventanas.
    if (h >= 17.75 && h < 18) return 'templo';
    if (h >= 23 || h < 5) return 'faroles';
    if ((h >= 18 && h < 18.25) || (h >= 22 && h < 23)) return 'iglesia';
    return '';
  }
  /**
   * (Campamento 52, idea 234) La puerta de la iglesia: el sacristán la abre a las 5:30 y la cierra a las 21:00 (las noches de fiesta de la
   * Navidad entera se queda abierta). `html[data-puerta="cerrada"]`: el portal pasa de la luz de dentro a la madera de la puerta.
   */
  function puertaIglesia(f, h) {
    const fi = turnoFiesta(f.slice(5), h);
    if (fi && fi !== 'duerme') return '';
    return h >= 21 || h < 5.5 ? 'cerrada' : '';
  }
  // ---------------------------------------------------------------------------------------------------- (Campamento 51) el director
  /**
   * (Campamento 51, idea 224) La escalera de rareza: cada cuánto pasa algo. Lo de cada día es chico y callado; cuanto más raro, más
   * grande puede ser. El director elige por este orden (lo más raro primero) y cada idea nueva del valle declara su peldaño.
   */
  const RAREZA = ['dia', 'semana', 'mes', 'anio', 'anios'];
  /** El día de la semana (0 = domingo) de una fecha AAAA-MM-DD. */
  const semana = (f) => new Date(`${f}T12:00:00Z`).getUTCDay();
  /** (51) La luna de una noche: la de las 21:00 de El Salvador de esa fecha (las 3:00 UTC del día siguiente). */
  const lunaDeLaNoche = (f) => lunaLlena(faseLunar(new Date(Date.parse(`${f}T00:00:00Z`) + 27 * 3600e3)));
  const NAVIDAD_FRASE = {
    '12-24': 'Es Nochebuena en el pueblo: por la tarde hay cena en la calle y, de noche, misa de gallo.',
    '12-25': 'Es Navidad en el pueblo: por la mañana los oseznos estrenan.',
    '12-31': 'Es el último día del año en el pueblo: de noche todos esperan las doce.',
    '01-01': 'Es Año Nuevo en el pueblo: hasta media mañana nadie sale a la calle.',
    '01-06': 'Es 6 de enero: por la tarde el pueblo guarda la Navidad.',
  };
  /**
   * (Campamento 51, ideas 223 y 224) Los focos del valle, en una línea cada uno: cuándo está (`cuando`: fecha y hora; `delDia`: si
   * ese día lo tiene en algún momento), su peldaño en la escalera, a quién trae que se mueva (`mueve`, si alguien: la franja de
   * `data-mueve` que pasa delante de la de la rutina, idea 226) y lo que pesa (`pesa`: nodos y animaciones de más; un turno es otro
   * reparto de los mismos trazos, 0). `frase`: lo que cuenta la línea de hoy (idea 228), solo en los raros (de mes o más raros) y,
   * en lo que dura semanas (los zompopos, los azacuanes), solo el primer día: un aviso cada día dejaría de ser raro.
   * El orden es el de mando: la fiesta del día, lo raro de temporada, lo del mes, las costumbres de la semana y, si no hay nada, la
   * rutina (`rutinaDelDia`). Las visitas (55) y las historias de varios días (53) entrarán aquí, cada una con su línea.
   */
  const FOCOS = [
    { id: 'navidad', rareza: 'anio', delDia: (f) => Boolean(festivo(f)), cuando: (f, h) => turnoFiesta(f.slice(5), h) !== '' || mueveFiesta(f, h) !== null, mueve: mueveFiesta, pesa: { nodos: 0, anim: 0 }, frase: (f) => NAVIDAD_FRASE[f.slice(5)] ?? null },
    { id: 'desfile', rareza: 'anio', delDia: (f) => f.slice(5) === '09-15', cuando: (f, h) => f.slice(5) === '09-15' && h >= 7 && h < 12, pesa: { nodos: 0, anim: 0 }, frase: () => 'Es 15 de septiembre: por la mañana el pueblo tiene su desfile.' },
    // (Campamento 42) Las fiestas del resto del año: su guion por turnos y, si algo se mueve distinto, su franja (`mueveAnio`).
    { id: 'fiestas', rareza: 'anio', delDia: (f) => Boolean(fiestaDelAnio(f)), cuando: (f, h) => turnoDelAnio(f, h) !== '' || mueveAnio(f, h) !== null, mueve: mueveAnio, pesa: { nodos: 0, anim: 0 }, frase: (f) => FRASE_ANIO[fiestaDelAnio(f)] ?? null },
    { id: 'cruz', rareza: 'anio', delDia: (f) => f.slice(5) === '05-03', cuando: (f) => f.slice(5) === '05-03', pesa: { nodos: 0, anim: 0 }, frase: () => 'Es Día de la Cruz: en el pueblo hay una cruz adornada con frutas.' },
    // (Campamento 53C, idea 239) Las historias de varios días: de 6:00 a 20:00, el capítulo de hoy (todo quieto: otro reparto de los mismos
    // trazos). Con la plaza ocupada, la hamaca del árbol y la pelota no salen (`mueve`: nadie en su franja); la frase, el primer día.
    { id: 'historia', rareza: 'anio', delDia: (f) => Boolean(historiaDelDia(f)), cuando: (f, h) => h >= 6 && h < 20 && Boolean(historiaAhora(f, h)), mueve: (f, h) => (plazaOcupada(f, h) && ['hamaca', 'pelota'].includes(mueveRutina(f, h)) ? '' : null), pesa: { nodos: 0, anim: 0 },
      frase: (f) => { const x = historiaDelDia(f); return x?.i === 0 ? HISTORIAS.find((c) => c.id === x.id).frase : null; } },
    // (Campamento 55) Las visitas y los encuentros raros del año (la boda, el primer aguacero): sin frase (idea 256: lo raro se encuentra
    // sin avisos; la descripción de la montaña cuenta su turno: lib.js, `FRASE_TURNO`).
    ...VISITAS.filter((vi) => vi.rareza === 'anio').map(focoVisita),
    { id: 'zompopos', rareza: 'anio', delDia: zompopos, cuando: (f, h) => zompopos(f) && h >= 7.5 && h < 10, mueve: () => 'zompopos', pesa: { nodos: 0, anim: 0 }, frase: (f) => (f.slice(5) === '05-15' ? 'Empieza la semana de los zompopos de mayo: por las mañanas salen en el valle.' : null) },
    { id: 'azacuanes', rareza: 'anio', delDia: azacuanes, cuando: (f, h) => azacuanes(f) && h >= 8 && h < 16, mueve: () => 'azacuanes', pesa: { nodos: 0, anim: 0 }, frase: (f) => (['10-10', '04-01'].includes(f.slice(5)) ? 'Llegan los azacuanes: estos días pasan sobre el valle a mediodía.' : null) },
    // (Campamento 43) Las temporadas del pueblo: los mangos, la atolada y la milpa con su gente (otros repartos; nada se mueve distinto).
    { id: 'temporada', rareza: 'anio', delDia: (f) => mangos(f) || atolada(f) || Boolean(faenaDelDia(f)) || (f.slice(5) === '07-15' && canicula(f)), cuando: (f, h) => temporadaAhora(f, h) !== '', pesa: { nodos: 0, anim: 0 }, frase: fraseTemporada },
    // (43, idea 161) Desde las 18:30 del 16 al 23 de diciembre, la posada es la de los farolitos (`tp-posada`): la frase, el primer día.
    { id: 'posada', rareza: 'anio', delDia: (f) => navidad(f) && !['12-24', '12-25', '12-31', '01-01'].includes(f.slice(5)), cuando: (f, h) => ['posada', 'tp-posada'].includes(turno(f, h)), pesa: { nodos: 0, anim: 0 }, frase: (f) => (posadaDe(f) === 0 ? 'Empiezan las posadas: cada noche, hasta el 23, un grupito con farolitos llega a una casa del pueblo.' : null) },
    // (Campamento 55) Las visitas del mes (el de los globos, el fotógrafo, el cine, el viajero, el telescopio de luna nueva).
    ...VISITAS.filter((vi) => vi.rareza === 'mes').map(focoVisita),
    { id: 'luna', rareza: 'mes', delDia: lunaDeLaNoche, cuando: (f, h) => (h >= 19 || h < 5) && lunaDeLaNoche(h < 5 ? diaAntes(f) : f), pesa: { nodos: 0, anim: 0 }, frase: (f) => (lunaDeLaNoche(diaAntes(f)) ? null : 'Esta noche hay luna llena sobre el valle.') },
    { id: 'misa', rareza: 'semana', delDia: (f) => semana(f) === 0, cuando: (f, h) => turno(f, h) === 'misa', pesa: { nodos: 0, anim: 0 } },
    { id: 'mercado', rareza: 'semana', delDia: (f) => semana(f) === 6, cuando: (f, h) => turno(f, h) === 'mercado', pesa: { nodos: 0, anim: 0 } },
    // (Campamento 43, idea 163) El domingo por la tarde, la mejenga: la pelota que bota es la de siempre (la franja `pelota`).
    { id: 'mejenga', rareza: 'semana', delDia: (f) => semana(f) === 0 && COSTUMBRES.mejenga && !navidad(f), cuando: (f, h) => turno(f, h) === 'tp-mejenga', pesa: { nodos: 0, anim: 0 } },
    // (Campamento 55) El paletero, los domingos de marzo y abril (de cada semana: lo común es callado).
    ...VISITAS.filter((vi) => vi.rareza === 'semana').map(focoVisita),
  ];
  /**
   * (Campamento 51) Choques declarados: los días en que dos focos raros (de mes o más) pueden estar a la vez, y quién manda (el primero
   * de la tabla). La luna llena cae a veces en Navidad (el 24 de diciembre de 2026, por ejemplo), en una noche de posada o el Día de la
   * Cruz: manda la fiesta.
   * Los zompopos y los azacuanes son de día y la luna de noche: no se pisan. Una prueba recorre el año y falla con un choque no declarado.
   */
  // (Campamento 42) Las fiestas del año caen a veces en luna llena (el anochecer del 14 de septiembre, el del 2 de noviembre, las noches
  // de agosto) y Semana Santa, a veces, en los días de azacuanes (del 1 al 20 de abril): manda la fiesta, y los azacuanes vuelan igual.
  // (Campamento 43) La temporada de mangos cae en los días de azacuanes (del 1 al 20 de abril) y la siembra en el Día de la Cruz: manda
  // el primero (los azacuanes vuelan igual; la cruz sigue en el pueblo y la milpa tiene su gente).
  // (Campamento 53C) Las historias caen a veces en luna llena (de 19:00 a 20:00), en los días de azacuanes (el mural de octubre), en
  // una temporada (la ramada del sábado de atolada, el osezno en los mangos de marzo): manda la historia (los azacuanes vuelan igual).
  /**
   * (Campamento 55) El foco de una visita: está a sus horas (el viajero, mientras anda por el pueblo); ninguna trae a nadie que se mueva
   * (todo quieto: en la plaza, la pelota y la hamaca no salen, `hayActor`); 0 nodos y 0 animaciones (otro reparto de los mismos trazos;
   * el viajero, un tono de más: `azul`).
   */
  function focoVisita(vi) {
    return { id: vi.id, rareza: vi.rareza, visita: true, delDia: (f) => visitaDelDia(f)?.id === vi.id, cuando: vi.id === 'viajero' ? (f, h) => viajeroAhora(f, h) !== '' : (f, h) => turnoVisita(f, h) === `vi-${vi.id}`, pesa: { nodos: vi.id === 'viajero' ? 1 : 0, anim: 0 } };
  }
  const CHOQUES = [['navidad', 'luna'], ['posada', 'luna'], ['cruz', 'luna'], ['fiestas', 'luna'], ['fiestas', 'azacuanes'], ['cruz', 'temporada'], ['azacuanes', 'temporada'],
    ['historia', 'zompopos'], ['historia', 'azacuanes'], ['historia', 'temporada'], ['historia', 'luna'],
    // (Campamento 55) Las visitas caen a veces en los días de azacuanes (el de los globos el domingo de octubre o de abril, el viajero),
    // en los de zompopos o en una mañana de la milpa (el viajero) y, con el cine encendido, en una noche de luna llena: manda el primero
    // (los azacuanes y los zompopos vuelan igual; la milpa tiene su gente; el viajero y la sábana siguen en el pueblo).
    ['azacuanes', 'globos'], ['azacuanes', 'viajero'], ['zompopos', 'viajero'], ['temporada', 'viajero'], ['cine', 'luna']];
  function diaDespues(f) { return new Date(Date.parse(`${f}T12:00:00Z`) + 864e5).toISOString().slice(0, 10); }
  function diaAntes(f) { return new Date(Date.parse(`${f}T12:00:00Z`) - 864e5).toISOString().slice(0, 10); }
  /**
   * (Campamento 51, idea 227) La rutina del día, cuando no hay nada raro: a quién se fija uno hoy en el pueblo. Una baraja fija de seis
   * (`RUTINAS`) que gira cada semana: el día `i` de la semana `w` (desde un lunes) toca `RUTINAS[(i mod 6 + s_w) mod 6]`, con
   * `s_w = (2w + b_w) mod 6` y `b_w` (0 o 1) de una semilla por semana. Así, sin guardar nada y igual en todos los aparatos: hoy no es
   * ayer, tampoco el mismo día de la semana pasada, y cada semana tiene al menos seis distintas. Todas existen cada día (son la rutina
   * de siempre: se cuenta la que toca, no se dibuja nada); la misa del domingo, el sábado de plaza y las fiestas no entran en la baraja.
   */
  const RUTINAS = ['barre', 'gallinas', 'pescador', 'perro', 'pelota', 'fogon'];
  const FRASE_RUTINA = {
    barre: 'Temprano, una vecina barre su acera en el pueblo.',
    gallinas: 'Por la mañana, las gallinas picotean en la plaza del pueblo.',
    pescador: 'En el lago, el pescador anda en su cayuco.',
    perro: 'Por la tarde, el perro de la plaza la cruza y se echa en su esquina.',
    pelota: 'Por la tarde, los oseznos juegan con su pelota en la plaza.',
    fogon: 'De una chimenea del pueblo sale el humo del fogón.',
  };
  const LUNES0 = Date.UTC(2024, 0, 1); // un lunes
  /** Una semilla de 0 o 1 por semana (un entero sin signo, revuelto): igual en todos los aparatos. */
  const bitSemana = (w) => { let x = (w * 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return x & 1; };
  function rutinaDelDia(f) {
    const d = Math.round((Date.parse(`${f}T00:00:00Z`) - LUNES0) / 864e5), w = Math.floor(d / 7), i = d - w * 7;
    const s = (((2 * w + bitSemana(w)) % 6) + 6) % 6;
    return RUTINAS[((i % 6) + s) % 6];
  }
  /**
   * (Campamento 51, F3 del diseño) Los ambientales: hasta tres cosas lentas y baratas junto al actor principal (la excepción acotada a
   * «uno en movimiento a la vez»). Cada uno, en su capa pequeña (montana.js: `ambientalesDelValle`), solo transform y opacidad, ciclo de
   * 12 s o más, recorrido de 20 px o menos y sin cruzar la escena; solo con «todos» y solo a su hora (si el CSS no lo enseña, no corre):
   *   humo     5:00–20:00: el fogón de una chimenea (dos en pantallas anchas) todo el día, no solo a la hora del café y de la cena
   *   cayuco   5:00–16:30: el cayuco a la deriva en el lago también de día (al amanecer, además, el pescador rema)
   *   estrellitas  (49) la noche del 24 y del 31, 18:00–1:00: las de los oseznos titilan
   * De noche, ninguno (salvo las estrellitas de esas dos noches). `pesa`: las capas que pone cada uno (las del escritorio entre paréntesis) y sus animaciones por capa.
   */
  const AMBIENTALES = [
    { id: 'humo', cuando: (_f, h) => h >= 5 && h < 20, pesa: { capas: 1, capasAncho: 2, anim: 3 } },
    { id: 'cayuco', cuando: (_f, h) => h >= 5 && h < 16.5, pesa: { capas: 1, capasAncho: 1, anim: 2 } },
    // (Campamento 49, idea 201) Las estrellitas de los oseznos titilan en la cena de Nochebuena y del 31 y en los abrazos de las doce
    // (18:00–1:00): una capa, una animación de opacidad, ciclo de 12 s. Las dos noches más cargadas del año, sin un nodo en el dibujo grande.
    { id: 'estrellitas', cuando: (f, h) => (h >= 18 || h < 1) && ['nb-cena', 'f31-cena', 'nb-doce', 'f31-doce'].includes(turno(f, h)), pesa: { capas: 1, capasAncho: 1, anim: 1 } },
  ];
  const MAX_AMBIENTALES = 3;
  /** (51) Los ambientales de ese momento (ids), como mucho tres capas. */
  const ambiente = (f, h) => AMBIENTALES.filter((a) => a.cuando(f, h)).map((a) => a.id);
  /**
   * (Campamento 47) Los osos de la cumbre según la hora: una pose quieta que enseña el CSS (`html[data-cumbre]`), a saltos y sin nada
   * que se mueva (0 capas, 0 animaciones; la declara el director y la lee el banco):
   *   estrellas las noches del 13 y del 14 de diciembre, 19:00–5:00 (46, idea 181): miran arriba, a las Gemínidas (no duermen)
   *   duermen   22:00–5:00 (24): ojos cerrados y sus zetas; no en las noches de fiesta (el 24 y el 31 esperan las doce despiertos)
   *   espaldas  17:30–18:15 (184): de espaldas, mirando bajar el sol
   *   sol       marzo y abril, 10:00–15:00 (189): el grande con su sombrero de palma
   * `ninguno` (''): la de siempre. La fiesta del hito (59) los despierta (aplicar).
   */
  const CUMBRE = [
    // (Campamento 46, idea 181) Las noches de las Gemínidas no duermen: miran el cielo (antes que «duermen»: `find` toma la primera).
    { id: 'estrellas', cuando: (f, h) => geminidas(f, h), pesa: { capas: 0, anim: 0 } },
    { id: 'duermen', cuando: (f, h) => (h >= 22 || h < 5) && !/^(nb-(cena|misa|doce)|f31-(cena|espera|doce)|n25-polvora|e1-polvora)$/.test(turno(f, h)), pesa: { capas: 0, anim: 0 } },
    { id: 'espaldas', cuando: (_f, h) => h >= 17.5 && h < 18.25, pesa: { capas: 0, anim: 0 } },
    { id: 'sol', cuando: (f, h) => ['03', '04'].includes(f.slice(5, 7)) && h >= 10 && h < 15, pesa: { capas: 0, anim: 0 } },
  ];
  const poseCumbre = (f, h) => CUMBRE.find((c) => c.cuando(f, h))?.id ?? '';
  /**
   * (Campamento 48) «Tú» según la hora: poses quietas que enseña el CSS (`html[data-tu]`, varias separadas por espacios), a saltos y
   * sin nada que se mueva (0 capas, 0 animaciones; las declara el director y las lee el banco). Mientras «Tú» anda o festeja, el osito
   * de siempre (el CSS les cede):
   *   carpa     22:00–5:00 (191): acampa en su sitio, con la luz dentro; no las noches de fiesta (como los de la cumbre)
   *   espaldas  17:30–18:15 (193): mira bajar el sol de espaldas, con la mochila al frente (a la misma hora que los de la cumbre)
   *   capote    época lluviosa, 14:00–17:45 (192): su capote amarillo (44: solo las tardes que llueve, `llueveLaTarde`)
   * La fiesta del hito (59) las quita (aplicar).
   */
  const TU = [
    { id: 'carpa', cuando: (f, h) => (h >= 22 || h < 5) && !/^(nb-(cena|misa|doce)|f31-(cena|espera|doce)|n25-polvora|e1-polvora)$/.test(turno(f, h)), pesa: { capas: 0, anim: 0 } },
    { id: 'espaldas', cuando: (_f, h) => h >= 17.5 && h < 18.25, pesa: { capas: 0, anim: 0 } },
    { id: 'capote', cuando: (f, h) => llueveLaTarde(f) && h >= 14 && h < 17.75, pesa: { capas: 0, anim: 0 } }, // (44) solo las tardes que llueve (no en la canícula)
  ];
  const poseTu = (f, h) => TU.filter((t) => t.cuando(f, h)).map((t) => t.id).join(' ');
  /**
   * (Campamento 56, idea 267) El baúl de la cumbre: junto a los tres osos hay **un solo sitio**, y cada día lo ocupa una sola cosa. La
   * tabla va de la más rara a la más común: si coinciden dos, manda la primera (test_lib cuenta cuántos días tiene cada una de 2026 a
   * 2100 y comprueba el orden). Las tazas van primero aunque no son del calendario: cada etapa se cruza una sola vez en la vida del libro,
   * y lo del calendario que ese día se aparta vuelve al año siguiente. La semana (271) no es por rareza: es lo de los días libres. Se
   * decide **por día** (nunca por hora: lo de la hora lo enseña el CSS, como antes, y al cambiar de día la escena se vuelve a dibujar con
   * `libro:dia`); si lo que toca no cabe, ese día no sale nada (no pasa al siguiente).
   *   tazas      (268) el día que una compra cruza una etapa por primera vez, hasta la medianoche (lo dice montana.js: `o.tazas`)
   *   regalos    (41, 186) el 25 de diciembre, uno al año (el 24 son el relevo de las 23:40: ver `relevoDelBaul`)
   *   globo      (53C, 242) el martes que el globo del pueblo llega a la cumbre (dos al año, desde 2027)
   *   bandera    (47, 190) del 13 al 15 de septiembre
   *   nieve      (47, 185) el oso de nieve, del 1 de diciembre al 6 de enero
   *   sombrero   (47, 189) marzo y abril (lo lleva el grande; el CSS lo enseña de 10:00 a 15:00)
   *   paraguas   (47, 26) las tardes que llueve (la regla del 44; el CSS lo enseña de 13:00 a 18:00)
   *   libro, cartas, termo, binoculares   (271) la semana de la cumbre, los días libres: lunes, miércoles, viernes y domingo (67b:
   *              dibujados, en el sitio de las tazas: `montana.js: objetoSemana`).
   * Con `COSTUMBRES.baul` en `false`, la cumbre de antes (lo plantado según el día, todo a la vez): montana.js lo mira.
   */
  const BAUL = [
    { id: 'tazas', hoy: (_f, o) => COSTUMBRES.chocolate && Boolean(o?.tazas) },
    { id: 'regalos', hoy: (f) => f.slice(5) === '12-25' },
    { id: 'globo', hoy: (f) => historiaDelDia(f)?.cap === 'cumbre' },
    { id: 'bandera', hoy: (f) => ['09-13', '09-14', '09-15'].includes(f.slice(5)) },
    { id: 'nieve', hoy: (f) => f.slice(5, 7) === '12' || (f.slice(5, 7) === '01' && Number(f.slice(8, 10)) <= 6) },
    { id: 'sombrero', hoy: (f) => ['03', '04'].includes(f.slice(5, 7)) },
    { id: 'paraguas', hoy: (f) => llueveLaTarde(f) },
    { id: 'libro', hoy: (f) => COSTUMBRES.semanaCumbre && semana(f) === 1 },
    { id: 'cartas', hoy: (f) => COSTUMBRES.semanaCumbre && semana(f) === 3 },
    { id: 'termo', hoy: (f) => COSTUMBRES.semanaCumbre && semana(f) === 5 },
    { id: 'binoculares', hoy: (f) => COSTUMBRES.semanaCumbre && semana(f) === 0 },
  ];
  /** (267) Lo que ocupa hoy el baúl de la cumbre ('' si nada). `o.tazas`: hoy una compra cruzó una etapa (268). Pura: solo la fecha. */
  const baulDeLaCumbre = (f, o = {}) => (/^\d{4}-\d{2}-\d{2}$/.test(f ?? '') ? (BAUL.find((b) => b.hoy(f, o))?.id ?? '') : '');
  /**
   * (267, con la 216 del 41) El relevo del 24: a las doce (desde las 23:40, el turno `nb-doce`) llegan los regalos y lo del día (el oso
   * de nieve con su bufanda) se aparta: los dos van dibujados ese día y el CSS enseña uno a la vez. '' los demás días, y también el 24
   * si ese día son las tazas (268: lo que no vuelve se queda hasta la medianoche; los regalos llegan a las doce, ya el 25).
   */
  const relevoDelBaul = (f, o = {}) => (f?.slice(5) === '12-24' && baulDeLaCumbre(f, o) !== 'tazas' ? 'regalos' : '');
  /**
   * (Campamento 56, idea 272) Las noches de «Tú»: la carpa (191) no es igual cada noche. De la más rara a la más común, una a la vez:
   * `luna` (la noche de luna llena: «Tú» sentado fuera, mirándola), `lluvia` (la noche después de una tarde de lluvia: la carpa cerrada y
   * el capote colgado del palito), `leyendo` (la noche del lunes: su silueta leyendo dentro) y `calcetines` (la del jueves: sus
   * calcetines tendidos). '' si no acampa o si ninguna. La noche es la de su fecha (`nocheDe`: de 0:00 a 5:00, la del día antes).
   * La luz es decorativa y no indica si se anotó.
   */
  function nocheDeTu(f, h) {
    if (!COSTUMBRES.nochesTu || !/^\d{4}-\d{2}-\d{2}$/.test(f ?? '') || !TU[0].cuando(f, h)) return '';
    const n = nocheDe(f, h);
    if (lunaDeLaNoche(n)) return 'luna';
    if (llueveLaTarde(n)) return 'lluvia';
    return semana(n) === 1 ? 'leyendo' : semana(n) === 4 ? 'calcetines' : '';
  }
  /**
   * (Campamento 47) Los gestos a saltos de los de la cumbre (como estirarse a las 7, campamento 33): de 8:05 a 17:25, cada diez minutos (a las
   * y cinco: las horas en punto quedan quietas), uno de los tres seis segundos (montana.js pone la clase; el CSS lo enseña solo con «todos»): `mira` (el que da al pueblo mira hacia
   * abajo), `acomoda` (los otros dos se recuestan en el grande) o `estira` (el grande se estira). Ninguna animación: un cambio al empezar
   * y otro al acabar. null si a esa hora no toca (o si tienen otra pose).
   */
  const GESTOS_CUMBRE = ['mira', 'acomoda', 'estira'];
  function gestoDeLosOsos(f, h) {
    if (h < 8 || h >= 17.5 || Math.floor(h * 60 + 1e-9) % 10 !== 5 || !['', 'sol'].includes(poseCumbre(f, h))) return null;
    return GESTOS_CUMBRE[Math.floor(h * 6 + 1e-9) % 3];
  }
  /** (51, idea 223) El foco del momento: el primero de la tabla que está; si no, la rutina del día. */
  function foco(f, h) {
    return FOCOS.find((fo) => fo.cuando(f, h)) ?? { id: 'rutina', rareza: 'dia', rutina: rutinaDelDia(f) };
  }
  /**
   * (Campamento 51, idea 223) El director del valle: con la fecha y la hora, qué se ve. Pura y sin guardar nada (lo mismo en todos los
   * aparatos). { foco, rareza, rutina, turno, mueve, ambiente }: el foco del momento (o 'rutina'), su peldaño, la rutina del día, el
   * turno del pueblo (`turno`), lo que se mueve (`mueve`: uno, el del foco si trae a alguien), el segundo principal de las pantallas
   * anchas (`mueve2`, campamento 49) y los ambientales (hasta tres). (45) `animal`: el de la hora en la plaza; `valle`: las poses
   * quietas del potrero y del lago.
   */
  function director(f, h) {
    const fo = foco(f, h);
    return { foco: fo.id, rareza: fo.rareza, rutina: rutinaDelDia(f), turno: turno(f, h), mueve: mueve(f, h), mueve2: mueve2(f, h), ambiente: ambiente(f, h), cumbre: poseCumbre(f, h), tu: poseTu(f, h), animal: animalDelPueblo(f, h), valle: poseValle(f, h) };
  }
  /**
   * (Campamento 51, idea 228) La frase del foco para la línea de hoy: solo si ese día tiene algo raro (de mes o más raro), la del
   * primero de la tabla; si no, null (los días de rutina no hay aviso: lo común es callado). Sin «tú» y sin verbos de mandar.
   */
  // Un titular para el trozo de cielo bajo el saldo. Comparte el orden
  // del calendario con la frase completa, incluso cuando coinciden dos fiestas.
  const TITULOS = {
    nochebuena:'Nochebuena', navidad:'Navidad', fin:'Fin de año', anio:'Año Nuevo', reyes:'Día de Reyes',
    ramos:'Ramos', jueves:'Jueves Santo', viernes:'Viernes Santo', gloria:'Sábado Santo', pascua:'Pascua',
    madre:'Día de la Madre', padre:'Día del Padre', agosto5:'Feria de agosto', agosto6:'Divino Salvador', antorcha:'Farolitos',
    nino:'Día de la Niñez', difuntos1:'Coronas', difuntos2:'Las velitas', inditos:'Los Inditos',
    desfile:'Independencia', cruz:'Día de la Cruz', circo:'El circo', casa:'Pintura fresca', osezno:'Nuevo osezno',
    ramada:'La ramada', globo:'Los globos', mural:'Nuevo mural', zompopos:'Zompopos',
    azacuanes:'Azacuanes', posada:'Primera posada', luna:'Luna llena',
    '03-01':'Hay mangos', '05-01':'La siembra', '07-15':'La canícula',
    '08-15':'La dobla', '11-03':'Día de tapisca',
  };
  function avisoFoco(f) {
    for (const fo of FOCOS) {
      if (!fo.frase || RAREZA.indexOf(fo.rareza) < 2 || !fo.delDia(f)) continue;
      const texto = fo.frase(f);
      if (!texto) continue;
      if (fo.id === 'temporada') return {texto, titular: TITULOS[f.slice(5)] ?? 'Atolada'};
      let k = fo.id;
      if (k === 'historia') k = historiaDelDia(f).id;
      else if (k === 'navidad') k = festivo(f);
      else if (k === 'fiestas') k = fiestaDelAnio(f);
      return {texto, titular: TITULOS[k] ?? texto};
    }
    return null;
  }
  const fraseDelFoco = f => avisoFoco(f)?.texto ?? null;
  function avisoValle(f) {
    const aviso = avisoFoco(f);
    if (aviso) return aviso;
    const mes = estacionDelDia(f);
    if (!mes || !FRASE_ESTACION[mes]) return null;
    const titulo = mes === 'marzo' || mes === 'septiembre' ? 'Equinoccio' : 'Solsticio';
    return {texto: FRASE_ESTACION[mes], titular: titulo};
  }
  /**
   * (Campamento 51, idea 225) Lo que pesa el que se mueve, si va en capas pequeñas (montana.js): cuántas capas y cuántas animaciones en
   * cada una. Lo que se mueve en el dibujo grande o en el cielo (el torogoz, las bandadas, las luciérnagas, el relámpago) lo mide el
   * banco por capa; aquí solo lo de las capas propias, que es lo que se reparte con los ambientales.
   */
  const PESO_MUEVE = {
    barre: { capas: 2, anim: 1 }, pelota: { capas: 2, anim: 1 }, brinda: { capas: 1, anim: 1 }, chispea: { capas: 1, anim: 1 },
    gallinas: { capas: 3, anim: 1 }, perro: { capas: 2, anim: 1 }, teleferico: { capas: 0, capasAncho: 1, anim: 1 },
    // (Campamento 49) El panadero que cruza, las manos de la tortillera, la campana y la hamaca, cada uno en su capa; la que barre y la
    // pelota llevan además la abuela de la ronda (118: otra capa, en la misma fase, nunca a la vez). El que camina al cambiar de turno
    // (204) no es del calendario: unos segundos, unas diez veces al día, es el actor principal (`data-camina`; lo demás del pueblo espera).
    cruza: { capas: 1, anim: 1 }, palmea: { capas: 1, anim: 1 }, campana: { capas: 1, anim: 1 }, hamaca: { capas: 1, anim: 1 }, camina: { capas: 1, anim: 1 },
    mece: { capas: 1, anim: 1 }, // (Campamento 42) la piñata del Día del Niño, en su capa, de 15:00 a 17:00 (en lugar de la pelota)
    // (Campamento 59) La fiesta del hito: no es del calendario (no sale en el mapa del día), sale al cruzar una etapa por primera vez o el
    // día del halving, y mientras dura (30 s como mucho) es el actor principal: la campana, los farolitos y cada cohete, cada uno en su
    // capa y con una animación; en el clímax, los farolitos y hasta cinco cohetes (tres en el teléfono). Lo ambiental espera.
    'fiesta-hito': { capas: 7, capasAncho: 7, anim: 1 },
  };
  /**
   * (Campamento 60) Lo que pesa el toque del bloque (red.js): un gesto breve por evento, no un actor ni un ambiental (no sale de la fecha
   * ni de la hora: no está en `FOCOS`, `AMBIENTALES` ni en el mapa del día). Mientras dura, `capas` pequeñas de más con `anim` animación
   * cada una: la campana (ya está, su capa del 49), la luz del arco y los arcos; el mil suma la capa de sus tres farolitos. En la tele, sin
   * la luz y con los ambientales en pausa mientras suena (su tope de 24). Un toque nuevo se declara aquí.
   */
  const PESO_TOQUE = { comun: { capas: 3, anim: 1, ms: 4000 }, ajuste: { capas: 3, anim: 1, ms: 7000 }, mil: { capas: 4, anim: 1, ms: 12_000 } };
  /**
   * (Campamento 60) ¿Puede tocar la campana por un bloque a esta hora de este día? No de 22:00 a 5:00 (el pueblo duerme), ni de 12:00 a
   * 12:05 (ya se está meciendo: la campana de las doce), ni Jueves y Viernes Santo (el pueblo en silencio, `COSTUMBRES.santos`), ni con su
   * costumbre apagada. Lo demás (la fiesta viva, el que camina, si se ve, los efectos, los 10 minutos) lo mira red.js al momento.
   */
  function tocaElBloque(f, h) {
    if (!COSTUMBRES.bloque || !Number.isFinite(h) || h >= 22 || h < 5 || (h >= 12 && h < 12 + 5 / 60)) return false;
    if (/^\d{4}-\d{2}-\d{2}$/.test(f ?? '') && COSTUMBRES.santos) {
      const s = semanaSanta(f);
      if (f === s.jueves || f === s.viernes) return false;
    }
    return true;
  }
  /**
   * (Campamento 51, idea 225) El mapa del día: cada tramo en que cambia algo (el turno, el foco, lo que se mueve o los ambientales), de
   * cinco en cinco minutos, con lo que pesa en capas pequeñas: `capas` (las del actor y las de los ambientales) y `anim` (la capa más
   * cargada). Lo enseña la guía (junto al almanaque) y lo lee el banco de rendimiento, que falla si un tramo se pasa.
   */
  function mapaDelDia(f, ancho = false) {
    const t = [];
    for (let q = 0; q < 288; q++) {
      const h = q / 12, dr = director(f, h), clave = `${dr.turno}|${dr.foco}|${dr.mueve}|${dr.mueve2}|${dr.ambiente.join(' ')}|${dr.cumbre}|${dr.tu}|${dr.animal}|${dr.valle}`;
      if (t.length && t.at(-1).clave === clave) continue;
      const pm = PESO_MUEVE[dr.mueve], amb = dr.ambiente.map((id) => AMBIENTALES.find((a) => a.id === id).pesa);
      // (49, 275) En pantallas anchas, el segundo principal suma su capa.
      const p2 = ancho && dr.mueve2 ? PESO_MUEVE[dr.mueve2] : null, capas2 = p2 ? (p2.capasAncho ?? p2.capas) : 0;
      const capasAmb = amb.reduce((s, p) => s + (ancho ? p.capasAncho : p.capas), 0), capasMueve = pm ? (ancho ? (pm.capasAncho ?? pm.capas) : pm.capas) : 0;
      t.push({ clave, desde: h, ...dr, principales: (dr.mueve ? 1 : 0) + (p2 ? 1 : 0), capasAmb, capas: capasAmb + capasMueve + capas2, anim: Math.max(0, ...amb.map((p) => p.anim), capasMueve ? pm.anim : 0, p2 ? p2.anim : 0) });
    }
    return t.map((x, i) => ({ ...x, hasta: t[i + 1]?.desde ?? 24 }));
  }
  /** (51, idea 228) La frase de la rutina del día, para la descripción de la montaña (lectores de pantalla). */
  // (Campamento 44) Con la tarde de lluvia, la pelota no sale: los oseznos se quedan bajo el corredor.
  const fraseRutina = (f) => (rutinaDelDia(f) === 'pelota' && COSTUMBRES.aguacero && llueveLaTarde(f) ? 'Las tardes de esta época llueve en el pueblo.' : FRASE_RUTINA[rutinaDelDia(f)]);
  /** La franja a la que pertenece la hora. */
  function franja(h) {
    if (h >= 19 || h < 5) return 'noche';
    if (h < 7) return 'amanecer';
    if (h < 16.5) return 'dia';
    return 'atardecer';
  }
  const mezclar = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const aRgb = (v) => `rgb(${v.slice(0, 3).map(Math.round).join(' ')})`;
  /** Las dos paletas entre las que está la hora y cuánto de la segunda (0 a 1). */
  function entre(h) {
    const x = h < TRAMOS[0].h ? h + 24 : h; // la noche cruza la medianoche
    const lista = [...TRAMOS, { h: TRAMOS[0].h + 24, f: 'noche' }];
    for (let i = 0; i < lista.length - 1; i++) {
      if (x >= lista[i].h && x < lista[i + 1].h) {
        const t = (x - lista[i].h) / (lista[i + 1].h - lista[i].h);
        return [lista[i].f, lista[i + 1].f, lista[i].f === lista[i + 1].f ? 0 : t * t * (3 - 2 * t)];
      }
    }
    return ['noche', 'noche', 0];
  }
  /** Los colores de la escena a esa hora: { '--c0': 'rgb(…)', … }. */
  function colores(h) {
    const [fa, fb, t] = entre(h);
    const a = P[fa], b = P[fb];
    const c = (k) => aRgb(mezclar(hex(a[k]), hex(b[k]), t));
    const v = {};
    a.c.forEach((_, i) => { v[`--c${i}`] = aRgb(mezclar(hex(a.c[i]), hex(b.c[i]), t)); });
    Object.assign(v, {
      '--astro': c('astro'), '--halo': `rgb(${mezclar(a.halo, b.halo, t).slice(0, 3).map(Math.round).join(' ')} / ${mezclar(a.halo, b.halo, t)[3].toFixed(2)})`,
      '--halo-a': mezclar(a.halo, b.halo, t)[3].toFixed(3),
      '--estrellas': (a.estrellas + (b.estrellas - a.estrellas) * t).toFixed(2),
      '--nube': (() => { const n = mezclar(a.nube, b.nube, t); return `rgb(${n.slice(0, 3).map(Math.round).join(' ')} / ${n[3].toFixed(2)})`; })(),
      '--lejos': c('lejos'), '--medio': c('medio'), '--monte': c('monte'), '--monte-sombra': c('sombra'), '--nieve': c('nieve'),
      '--pino0': c('pino0'), '--pino1': c('pino1'), '--luz-roca': c('luz'),
    });
    return v;
  }
  const luminancia = (rgb) => {
    const [r, g, b] = rgb.match(/\d+/g).slice(0, 3).map((x) => { const v = Number(x) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contraste = (l1, l2) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  /** Tinta de los textos: la que mejor se lee sobre las tres capas de arriba (donde va el saldo) a esa hora, incluso a mitad de una mezcla. */
  function tinta(h) {
    const col = colores(h);
    const ls = ['--c0', '--c1', '--c2'].map((k) => luminancia(col[k]));
    const peor = (ink) => Math.min(...ls.flatMap((l) => [contraste(luminancia(`rgb(${hex(TINTA[ink].txt).join(' ')})`), l), contraste(luminancia(`rgb(${hex(TINTA[ink].txt2).join(' ')})`), l)]));
    return peor('clara') >= peor('oscura') ? 'clara' : 'oscura';
  }
  /** Fase de la luna (0 = nueva, 0.25 = cuarto creciente, 0.5 = llena, 0.75 = cuarto menguante), con una luna nueva conocida. */
  function faseLunar(fecha = ahoraVista()) {
    const CICLO = 29.530588853 * 864e5;
    const NUEVA = Date.UTC(2000, 0, 6, 18, 14);
    return (((fecha.getTime() - NUEVA) / CICLO) % 1 + 1) % 1;
  }
  /** El instante que se ve: el de ahora o, si se pidió otro día para probar (`libro.dia`), ese día a la hora del cielo (El Salvador es UTC−6). */
  function ahoraVista() {
    let forzado = diaTemporal ?? '';
    try { forzado ||= localStorage.getItem('libro.dia') ?? ''; } catch { /* sin almacenamiento */ }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(forzado)) return new Date();
    const [a, m, d] = forzado.split('-').map(Number);
    return new Date(Date.UTC(a, m - 1, d) + (hora() + 6) * 3600e3);
  }
  /** `libro.madrugada` = `0` lo apaga en este dispositivo; por defecto es automático. */
  const madrugadaPref = () => { try { return localStorage.getItem('libro.madrugada') !== '0'; } catch { return true; } };
  // 434 · Las noches del 24 y del 31 de diciembre no se atenúa: a las doce el pueblo está de fiesta, con todas sus luces.
  const madrugadaActiva = (f, h) => madrugadaPref() && (h >= 22 || h < 5) && !/-12-(24|31)$/.test(nocheDe(f, h));
  function fijarMadrugada(on) {
    try { if (on) localStorage.removeItem('libro.madrugada'); else localStorage.setItem('libro.madrugada', '0'); } catch { /* vale para esta visita */ }
    aplicar();
  }

  // (Campamento 59) Con la fiesta del hito en marcha (fiesta.js), `data-mueve` es `fiesta-hito` y no hay ambientales: la fiesta es el
  // actor principal unos segundos. Vive aquí porque `aplicar` reescribe los dos atributos cada cinco minutos y al volver a la página.
  let fiestaHitoViva = false;
  function fiestaHito(on) { fiestaHitoViva = Boolean(on); aplicar(); }
  let diaAplicado = null; // (Campamento 30) para avisar del cambio de día
  let turnoAplicado = null; // (Campamento 35) para avisar del cambio de turno del pueblo
  let animalAplicado = ''; // (Campamento 46) y del animal de la hora
  let memoriaAplicada = ''; // (Campamento 54) y de la memoria del día
  let cohetesAplicados = null; // (Campamento 39) para poner o quitar los cohetes en su hora
  function aplicar() {
    const h = hora();
    for (const [k, v] of Object.entries(colores(h))) raiz.style.setProperty(k, v);
    const ti = tinta(h), t = TINTA[ti];
    raiz.dataset.cielo = franja(h);
    // El cuaderno de fauna se actualiza con este mismo reloj de El Salvador.
    const horaEntera = String(Math.floor(h));
    if (raiz.dataset.horaValle !== horaEntera) raiz.dataset.horaValle = horaEntera;
    // El reparto de pan cambia a las 4:30 y 7:30, incluso dentro del mismo turno del pueblo.
    const mediaHora = String(Math.floor(h * 2));
    if (raiz.dataset.mediaHora !== mediaHora) raiz.dataset.mediaHora = mediaHora;
    // (778) Dentro de un turno puede haber visita. Fuera de esas franjas
    // no se despierta a los observadores cada vez que pasa un minuto.
    const minPlaza = Math.floor(h * 60 + 0.021);
    const ratoPlaza = String(minPlaza >= 380 && minPlaza < 415 ? Math.floor(minPlaza / 10) : [99, 105, 123].includes(Math.floor(minPlaza / 10)) ? 1 : 0);
    if (raiz.dataset.ratoPlaza !== ratoPlaza) raiz.dataset.ratoPlaza = ratoPlaza;
    // Fiestas, época del año y cohetes de fin de año: el CSS muestra lo que toque (la escena dibuja todo y se queda oculto).
    const d = dia(), fi = fiesta(d);
    const aire = tiempo(d, h);
    const entorno = { tiempo: aire.estado, viento: aire.viento, arcos: String(aire.arcos), suelo: aire.suelo, ocaso: aire.ocaso };
    for (const [k, valor] of Object.entries(entorno)) {
      if (raiz.dataset[k] !== valor) raiz.dataset[k] = valor;
    }
    // Solo cambia la geometría al llegar el frente, empezar a llover,
    // escampar y desaparecer el arco. La intensidad se resuelve con CSS.
    const fase = aire.estado === 'frente' ? 'frente' : aire.suelo === 'saltos' ? 'lluvia' :
      aire.arcos === 2 ? 'doble' : aire.arcos ? 'arco' : '';
    if (fase !== raiz.dataset.faseLluvia) {
      raiz.dataset.faseLluvia = fase;
      if (diaAplicado === d && typeof window.dispatchEvent === 'function' && typeof Event === 'function') window.dispatchEvent(new Event('libro:lluvia'));
    }
    // (Campamento 30) La escena dibuja solo lo de la temporada de hoy: si el día cambió con la página abierta, lo avisa para volver a dibujarla.
    if (diaAplicado !== null && d !== diaAplicado && typeof window.dispatchEvent === 'function' && typeof Event === 'function') window.dispatchEvent(new Event('libro:dia'));
    diaAplicado = d;
    if (fi) raiz.dataset.fiesta = fi; else delete raiz.dataset.fiesta;
    raiz.dataset.epoca = epoca(d);
    raiz.toggleAttribute('data-cohetes', cohetes(d, h));
    // (Campamento 39) A las 23:40 y a las 0:40, montana.js pone o quita lo de dentro de los cohetes (`libro:cohetes`).
    const cp = cohetesPuestos(d, h);
    if (cohetesAplicados !== null && cp !== cohetesAplicados && typeof window.dispatchEvent === 'function' && typeof Event === 'function') window.dispatchEvent(new Event('libro:cohetes'));
    cohetesAplicados = cp;
    // El valle vivo (campamento 22): la milpa, la Navidad, las piscuchas, el humo del fogón y la noche de luna llena.
    raiz.dataset.milpa = milpa(d);
    raiz.toggleAttribute('data-navidad', navidad(d));
    raiz.toggleAttribute('data-piscuchas', piscuchas(d));
    raiz.toggleAttribute('data-fogon', fogon(h));
    raiz.toggleAttribute('data-luna-llena', lunaLlena(faseLunar()));
    // El valle vivo, parte 2 (campamento 22B): el verdor del valle (variable de 0 a 1), el mar de niebla del amanecer (su espesor, de 0
    // a 1), los árboles en flor y lo que se mueve (uno a la vez); la escena lo dibuja todo y el CSS enseña lo que toca.
    raiz.style.setProperty('--v-verde', verdor(d).toFixed(3));
    raiz.toggleAttribute('data-seca', sequia(d) >= 0.4); // (530) la foto de espera, con el zacate dorado
    const mar = marNiebla(h, d);
    raiz.style.setProperty('--v-mar', mar.toFixed(3));
    raiz.toggleAttribute('data-mar-niebla', mar > 0);
    const fl = flor(d), mv = fiestaHitoViva ? 'fiesta-hito' : mueve(d, h);
    if (fl) raiz.dataset.flor = fl; else delete raiz.dataset.flor;
    if (mv) raiz.dataset.mueve = mv; else delete raiz.dataset.mueve;
    // (Campamento 49, idea 275) El segundo principal de las pantallas anchas (el CSS lo enseña solo desde 1100 px); con la fiesta, nada.
    const mv2 = fiestaHitoViva ? '' : mueve2(d, h);
    if (mv2) raiz.dataset.mueve2 = mv2; else delete raiz.dataset.mueve2;
    // (Campamento 51) El director: el foco del momento (`data-foco`, lo lee el CSS y la descripción) y los ambientales que van junto al
    // actor (`data-ambiente`, hasta tres, separados por espacios: el CSS enseña cada capa con `~=`).
    const fo = foco(d, h), amb = fiestaHitoViva ? [] : ambiente(d, h);
    raiz.dataset.foco = fo.id === 'rutina' ? `rutina-${fo.rutina}` : fo.id;
    if (amb.length) raiz.dataset.ambiente = amb.join(' '); else delete raiz.dataset.ambiente;
    // (Campamento 35) El turno del pueblo: si cambió con la página abierta, montana.js rehace solo sus vecinos (`libro:turno`).
    const tu = turno(d, h);
    raiz.dataset.turno = tu;
    // (Campamento 40) Las sombras del pueblo (146) y sus luces una a una (147): el CSS enseña lo que toca, nada se redibuja.
    const so = sombraDelPueblo(h), lu = lucesDelPueblo(d, h);
    if (so) raiz.dataset.sombra = so; else delete raiz.dataset.sombra;
    if (lu) raiz.dataset.luces = lu; else delete raiz.dataset.luces;
    if (puertaIglesia(d, h)) raiz.dataset.puerta = 'cerrada'; else delete raiz.dataset.puerta; // (52, 234)
    const fe = festivo(d);
    if (fe) raiz.dataset.festivo = fe; else delete raiz.dataset.festivo;
    // (Campamento 46, encargo del dueño del 26 nov 2026) También cuando cambia el animal de la hora (el gallo se va a las 6:00, el garrobo
    // llega a las 11:00, los zanates a las 17:30 y se van a las 18:30): un solo aviso aunque cambien los dos a la vez.
    // (Campamento 54) Y cuando cambia la memoria del día (los charcos que se secan, los papelitos barridos): el mismo aviso.
    const an = animalDelPueblo(d, h), me = claveMemoria(d, h);
    if (turnoAplicado !== null && (tu !== turnoAplicado || an !== animalAplicado || me !== memoriaAplicada) && typeof window.dispatchEvent === 'function' && typeof Event === 'function') window.dispatchEvent(new Event('libro:turno'));
    turnoAplicado = tu;
    animalAplicado = an;
    memoriaAplicada = me;
    // (Campamento 54, 255) Donde duerme el perro de madrugada: va dibujado con los vecinos y el de siempre se esconde (CSS).
    const ch = chucho(d, h);
    if (ch) raiz.dataset.chucho = ch; else delete raiz.dataset.chucho;
    // (Campamento 46) El lucero a su hora (182) y la luna cobriza de un eclipse (183): el CSS los enseña, nada se redibuja.
    const lz = luceroAhora(d, h);
    if (lz) raiz.dataset.lucero = lz; else delete raiz.dataset.lucero;
    // (Campamento 69, idea 16) Los planetas que se ven a esta hora: el CSS los enseña (ya están dibujados, quietos).
    const pl = planetasAhora(d, h);
    if (pl) raiz.dataset.planetas = pl; else delete raiz.dataset.planetas;
    raiz.toggleAttribute('data-eclipse', eclipse(d, h));
    // (Campamento 44) La tarde de lluvia de hoy (165–167: el día entero, lo lee el CSS de la llovizna y de los paraguas), la canícula (el
    // aire seco de la tarde) y el cerco de la luna (171): nada se redibuja.
    raiz.toggleAttribute('data-lluvia', llueveLaTarde(d));
    raiz.toggleAttribute('data-canicula', canicula(d));
    const ad = adorno(d);
    if (ad) raiz.dataset.adorno = ad; else delete raiz.dataset.adorno; // (535)
    raiz.toggleAttribute('data-cerco', cerco(d, h));
    // Modo madrugada (idea 20): de 22:00 a 5:00 la página se atenúa y se calienta un poco (un velo en el CSS), para abrirla en la cama.
    raiz.toggleAttribute('data-madrugada', madrugadaActiva(d, h));
    // (Campamento 28) Los osos de la interfaz se duermen de 22:00 a 5:00 aunque el velo esté apagado, y las tardes (13:00 a 18:00) de la
    // época lluviosa sacan su paraguas.
    raiz.toggleAttribute('data-sueno', h >= 22 || h < 5);
    raiz.toggleAttribute('data-tarde', h >= 13 && h < 18);
    // (Campamento 47) La pose de los osos de la cumbre (duermen, de espaldas, con sombrero); la fiesta del hito los despierta.
    const cu = fiestaHitoViva ? '' : poseCumbre(d, h);
    if (cu) raiz.dataset.cumbre = cu; else delete raiz.dataset.cumbre;
    // (Campamento 48) Las poses de «Tú» (acampa, de espaldas, con capote); la fiesta del hito también lo despierta.
    const pt = fiestaHitoViva ? '' : poseTu(d, h);
    if (pt) raiz.dataset.tu = pt; else delete raiz.dataset.tu;
    // (Campamento 56, 272) La noche de «Tú» (solo mientras acampa); aparte de `data-tu`, que lee el director.
    const nt = fiestaHitoViva ? '' : nocheDeTu(d, h);
    if (nt !== (raiz.dataset.nocheTu ?? '')) {
      if (nt) raiz.dataset.nocheTu = nt; else delete raiz.dataset.nocheTu;
      if (typeof window.dispatchEvent === 'function' && typeof Event === 'function') window.dispatchEvent(new Event('libro:carpa'));
    }
    // (Campamento 45) Las vacas echadas a mediodía y la garza en la otra orilla por la tarde (poses quietas: nada se redibuja).
    const pv = poseValle(d, h);
    if (pv) raiz.dataset.valle = pv; else delete raiz.dataset.valle;
    // (Campamento 50) La orilla del lago en pantallas anchas: el osezno de la caña y los bañistas de Semana Santa (poses quietas).
    const po = orillaDelLago(d, h);
    if (po) raiz.dataset.orilla = po; else delete raiz.dataset.orilla;
    raiz.dataset.tinta = ti;
    raiz.style.setProperty('--cielo-txt', t.txt);
    raiz.style.setProperty('--cielo-txt2', t.txt2);
    raiz.style.setProperty('--cielo-sube', t.sube);
    raiz.style.setProperty('--cielo-baja', t.baja);
    raiz.style.setProperty('--cielo-marca', t.marca);
    raiz.style.setProperty('--cielo-sombra', t.sombra); // un halo suave del color contrario: ayuda en los minutos de crepúsculo
  }
  /** Un cielo a la hora que se pida (0 a 24) hasta que se llame con `null`: lo usa el atardecer acelerado de la tele (campamento 15B). */
  const horaPrestada = () => horaTemporal !== null;
  function fijarHora(h) {
    horaTemporal = h === null ? null : Math.min(23.99, Math.max(0, Number(h)));
    aplicar();
  }
  /** (472) Un día prestado hasta que se llame con `null`. `diaReal` dice cuál es el de verdad. */
  function fijarDia(f) {
    diaTemporal = /^\d{4}-\d{2}-\d{2}$/.test(f ?? '') ? f : null;
    aplicar();
  }
  function diaReal() { const f = diaTemporal; diaTemporal = null; try { return dia(); } finally { diaTemporal = f; } }
  aplicar();
  // (506) La entrada: su foto se pide ya, sin esperar a la hoja de estilos (la misma dirección y los mismos cortes que en styles.css, «447»).
  if (raiz.hasAttribute?.('data-portada3d')) {
    const cual = { dia: 'dia', noche: 'noche' }[raiz.dataset.cielo] ?? 'tarde', ancha = matchMedia('(min-width: 920px) and (min-height: 600px)').matches;
    document.head.append(Object.assign(document.createElement('link'), { rel: 'preload', as: 'image', fetchPriority: 'high', href: `/foto-porton-${ancha ? '' : 'alta-'}${cual}.webp${new URL(document.currentScript.src).search}` }));
  }
  // Alinear el siguiente paso al minuto 0, 5, 10… evita arrastrar hasta
  // cinco minutos la fiesta anterior si la ventana se abrió a las 23:59.
  function siguientePaso() {
    setTimeout(() => {
      if (document.visibilityState === 'visible' && horaTemporal === null) aplicar();
      siguientePaso();
    }, 300_000 - Date.now() % 300_000);
  }
  if (typeof setTimeout === 'function') siguientePaso();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') aplicar(); });
  window.libroCielo = { tiempo, climaElegido, elegirClima, dia, fiesta, epoca, cohetes, cohetesPuestos, festivo, turnoFiesta, pascua, fiestaDelAnio, turnoDelAnio, mueveAnio, costumbres: COSTUMBRES, temporadaDelPueblo, temporadaAhora, faenaDelDia, posadaDe, navidad, piscuchas, milpa, fogon, lunaLlena, plata, cobre, plenilunio, apagon, verdor, sequia, adorno, marNiebla, flor, azacuanes, zompopos, mueve, mueveRutina, mueve2, hayActor, turno, escuela, sombraDelPueblo, lucesDelPueblo, puertaIglesia,
    planetas, planetasAhora, elongaciones, estacionDelDia, fraseDelCielo, avisoValle,
    director, foco, historias: HISTORIAS, historiasDesde: HISTORIAS_DESDE, calendarioHistorias, historiaDelDia, historiaAhora, plazaOcupada, conElOsezno, obrasDelPueblo, pesoObras: PESO_OBRAS, memoriaDelDia, claveMemoria, visitas: VISITAS, visitasDesde: VISITAS_DESDE, calendarioVisitas, visitaDelDia, turnoVisita, plazaDeVisita, viajeroAhora, visperaAhora, visitaAhora, lunaNueva, raros: RAROS, chucho, pelotaOlvidada, charcosAhora, rastros: RASTROS, diaDeFiesta, semanaDeFiesta, descanso: DESCANSO, canicula, disfrazDelDia,llueveLaTarde, charcos, cerco, conejo, figuraDelCielo, geminidas, lucero, luceroAhora, eclipse, eclipses: ECLIPSES, poseCumbre, cumbre: CUMBRE, poseTu, tu: TU, baul: BAUL, baulDeLaCumbre, relevoDelBaul, nocheDeTu, animalDelPueblo, poseValle, valle: VALLE, orillaDelLago, orilla: ORILLA, banistas, sorteo, gestoDeLosOsos, gestosCumbre: GESTOS_CUMBRE, rutinaDelDia, ambiente, fraseDelFoco, fraseRutina, focos: FOCOS, choques: CHOQUES, rareza: RAREZA, rutinas: RUTINAS, ambientales: AMBIENTALES, maxAmbientales: MAX_AMBIENTALES, mapaDelDia, pesoMueve: PESO_MUEVE, pesoToque: PESO_TOQUE, tocaElBloque, fiestaHito, vacaciones, madrugadaPref, fijarMadrugada, hora, franja, colores, tinta, faseLunar, paletas: P, tintas: TINTA, aplicar, fijarHora, fijarDia, diaReal, horaPrestada };
})();
