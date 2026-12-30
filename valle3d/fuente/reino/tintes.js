// (653) De qué color es cada cosa en el reino: { cosa: { 'el del valle de siempre': 'el de aquí' } }. Piedra clara, añil, vino, crema y oro. Toma el lugar de ../tintes.js; cómo se usa, en ../tinta.js.
const ANIL = '#2c4796', ANIL2 = '#35539f', ANIL3 = '#27408a', ANIL4 = '#3f5fae', NOCHE = '#1f3672', VINO = '#8a2f45', CREMA = '#f3e6c8', CAL = '#e6dcc4', ORO = '#e2ad45', PIEDRA = '#c6b999', LILA = '#9a86d6', LILAO = '#7d69bd', VINOO = '#6d2436';

export const TINTES = {
  // El pueblo.
  iglesia: { '#fdf0d6': '#efe6d0', '#e27a3f': '#a99c80', '#d9b98a': '#b8ad95', '#e2408f': '#ffffff', '#f277b4': '#d9cdf2' },
  kiosco: { '#1c9c9c': ANIL2, '#157d80': ANIL3, '#fff3dc': ANIL4 },
  fuente: { '#efe3c8': CAL, '#cbb894': PIEDRA },
  plaza: { '#c79560': '#9c8f76', '#e4b57f': '#d8ccb0', '#dcab74': '#cdbf9f', '#e9bf8b': '#e2d8c0', '#d8a56c': '#c3b596', '#e6ba84': '#d4c7aa', '#cf9d68': '#b9ab8d' },
  toldo: { '#1f8f8c': ANIL, '#fff4de': CREMA, '#dd4a34': VINO },
  escuela: { '#fdf3dd': CAL, '#3f86c6': ANIL2, '#2c649e': ANIL3, '#e2a63c': ORO, '#fff8e8': '#f1e8d2', '#d4573a': ANIL, '#c84a32': ANIL2, '#dd6a48': ANIL3 },
  // Lo que viaja.
  teleferico: {
    '#1d7f80': ANIL, '#1a7274': ANIL3, '#23908f': '#3a59aa', '#125a5e': NOCHE, '#c9553a': '#6d7688', '#a8432e': '#565f70', '#a9683a': '#94663f', '#6e4026': '#7a5236', '#b9c0b8': '#d8ccb0', '#a5b0b0': PIEDRA,
    '#dd4a34': ANIL2, '#9d2f24': ORO, '#f0b04a': VINO, '#b8742a': ORO,
  },
  viaducto: { '#d8c7a2': '#d2c8b0', '#b7a37f': '#aa9f88', '#ecdfc0': CAL },
  anden: { '#d8c7a2': '#d2c8b0', '#b7a37f': '#aa9f88', '#ecdfc0': CAL, '#c9502f': ANIL2, '#b9462a': ANIL3, '#a83f26': '#223873', '#2f6b5e': ANIL2, '#2f6b5f': ANIL2, '#1f4a42': NOCHE, '#1f4a43': ORO, '#b9562f': ANIL4, '#e0452f': '#fbf4ea', '#f27a6a': '#d9cdf2', '#5f9c93': '#8fa0cb', '#5f8f86': ANIL4, '#7aa79c': '#7f95cf', '#e0503a': VINO },
  tren: { '#1d5f6e': ANIL3, '#17303d': '#1b2544', '#e0452f': VINO, '#e0563a': ANIL2, '#8f2f2a': NOCHE, '#1f8f8c': VINO, '#155f66': '#5a1f30' },
  velero: { '#fff4dc': CAL, '#1f6f86': ANIL3, '#fff7e6': CREMA, '#e0503a': ANIL2 },
  faro: { '#e2492f': ANIL2, '#fff6e4': CAL, '#1f6f86': ANIL3, '#1f8f8c': VINO, '#d8952e': '#c8902f' },
  // Los lugares de la orilla, por su nombre en lago.js: solo lo que es obra de alguien. La isla de las garzas, el vado y las ninfas son naturaleza.
  molino: {
    '#a5a294': '#b8ad95', '#c6c2b1': '#d9ceb4', '#a9a79a': '#b3a88e', '#c9c6b6': CAL, '#b7b4a4': PIEDRA, '#f1d9ae': '#e2d6ba', '#fdeccb': '#f4ead2', '#2f7f78': VINO,
    '#a9683a': '#7a5236', '#6e4026': '#5f4229', '#c97a56': PIEDRA, '#8f4a33': '#8f8570',
  },
  embarcadero: { '#e2492f': VINO, '#fff4de': CREMA, '#1f8f8c': ANIL2, '#ffce5a': ORO, '#2f8a72': ANIL2, '#246b5a': ANIL3, '#fff6e4': CREMA },
  arco: {
    '#fff3df': '#e9dfc7', '#f3e2c6': '#d9ceb4', '#c9573a': '#b8ad95', '#d9714e': '#e2d8c0', '#c9bda6': '#a99c80', '#2f7fa8': ANIL2, '#fff4de': CREMA, '#e2492f': VINO, '#1f8f8c': ANIL2, '#dd4a34': VINO,
    '#a81f6a': '#7763ba', '#ff6fb4': '#c3b0ee', '#b8286f': '#8f7ad0', '#ff8cc4': '#d9cdf2',
  },
  escalinata: { '#e6dcc2': '#f4ecd8', '#efe6cd': '#fbf4e4', '#b8452f': VINO, '#2f9ba0': ANIL2 },
  techoDelFaro: { '#e2492f': ANIL, '#b5371f': NOCHE },
  // La ropa de los vecinos de siempre, por su nombre en osos.js. El guía, el de la camisita, el chiquitín y «Tú» se quedan como son.
  panadera: { '#178489': ANIL2, '#28375a': ANIL3 },
  abuela: { '#8f2f4b': LILAO, '#b04263': LILA, '#2d3163': ANIL3, '#e06a86': '#c9bdf0', '#c74f6e': '#b3a3e4', '#9e3655': '#6f5cae', '#d8432f': ORO },
  maestra: { '#f2a32c': VINO, '#d8432f': ORO, '#2f8fd0': '#fff1d8', '#f0574a': '#fff6e6' },
  globero: { '#d8432f': VINO, '#fff6e6': CREMA, '#e0503a': ANIL2, '#b93a28': ORO, '#1c7280': VINO },
  musico: { '#2a3263': VINO, '#232b52': VINO },
  cartero: { '#3f78c4': VINO, '#27406f': '#4a5168', '#2d5fa6': ORO },
  osezna: { '#f389ab': '#b3a3e4', '#f0608c': ORO, '#d8436f': '#c8902f', '#ffce5a': '#fff6e6', '#b03a5a': '#6f5cae' },
  osezno: { '#e0503a': ANIL2, '#178489': VINO, '#12696e': '#6d2436' },
  pescador: { '#2f6f9a': ANIL2, '#efb63c': '#7d5a3a', '#e9ad33': '#7d5a3a', '#d99a26': '#5f4229', '#3f8a63': VINO },
  // Los que llegan con cada etapa, cada uno con su oficio (ropa-vecinos.js).
  costurera: { '#8f6bb8': ANIL2, '#c3a4e0': ORO, '#6c4a94': ANIL3, '#5b3a6e': '#4a3226', '#f58aa2': '#c9bdf0', '#e4708c': LILAO },
  relojero: { '#6b4a34': ANIL3, '#4d3323': ORO, '#33303a': NOCHE, '#3d3945': ANIL3, '#a33a34': ORO, '#c4392e': VINO, '#8f2620': VINOO, '#3f4654': VINOO },
  carpintero: { '#e9a13b': CREMA, '#c97f22': '#b8ad95', '#c65f2a': '#8a9ac8', '#3f6d8f': '#7d5a3a', '#345a77': '#5f4229', '#d8552f': ANIL, '#a83c22': NOCHE },
  heladera: { '#7ed0bd': '#9fb4e6', '#e9738c': VINO, '#ffd1dc': CREMA },
  florista: { '#ef7a5f': LILA, '#ffc58f': ORO, '#3f8f5a': VINO, '#8a4a32': '#6d2436' },
  doctora: { '#1f8f8c': ANIL2, '#cfd9e0': '#b9c6e6', '#a8432f': ANIL3, '#7d2c20': NOCHE },
  mama: { '#2f8f9a': ANIL2, '#8fd6cf': '#9fb4e6', '#e85d75': VINO, '#ffd86b': ORO, '#7a3b4b': VINOO },
  locutor: { '#5b55b0': VINO, '#8a84dc': ORO, '#4a4596': VINOO, '#ff8f5a': ORO, '#2d3350': ANIL3 },
  gemelo: { '#ffcb47': CREMA, '#2f8fb0': ANIL2, '#c4452f': VINO, '#e0503a': VINO },
  gemela: { '#ffcb47': CREMA, '#2f8fb0': VINO, '#1f6f8c': VINOO, '#3d5fa8': ANIL2, '#e0503a': ANIL2 },
  bombera: { '#2f3b52': NOCHE, '#ffd24a': ORO, '#c4321f': VINOO, '#dc4028': VINO, '#b32c1a': VINOO, '#d8432f': VINO },
  // Los que viven o pasean arriba: la pareja, la maestra de visita y el sombrerero.
  dama: { '#c33a5a': '#9a3a52', '#a32c49': VINOO, '#dd6680': '#d8a2ae' },
  galan: { '#59606f': ANIL3, '#474d5a': NOCHE, '#7a8293': ORO, '#c33a5a': VINO, '#b22f4e': VINOO },
  forastera: { '#2f9088': '#c9963c', '#7cc4b6': '#e6c98a', '#7d4170': VINO, '#a4628f': '#b86a80', '#643159': VINOO, '#5b3046': '#4a3226' },
  sombrerero: { '#b9dde6': '#a9bbe2', '#86b9c9': '#6f86c4', '#2b2530': VINO, '#7b5136': '#5f4229' },
  // El pueblo que crece (barrio.js), sus obras y el marco de sus ventanas.
  marco: { '#fff4de': '#6b4a33' },
  barrio: {
    '#fff4de': CREMA, '#6e4026': '#6b4a33', '#1f8f8c': ANIL, '#d93a32': VINO, '#a83c2a': ANIL, '#a8512f': '#7a5236', '#a89f8d': '#978c78', '#dfe9e6': CAL, '#e8e2d2': CAL,
    '#c9774f': '#c6b999', '#bf6b45': '#b3a88e', '#d1845c': '#d9ceb4', '#c4704a': '#cdbf9f', '#d8cab0': '#9c8f76', '#e3d3ad': '#d8ccb0', '#d3c19a': '#c3b596',
    '#ef7f9c': LILA, '#f2a03c': VINO, '#8fd9c8': ANIL4, '#e9738c': VINO, '#ffd1dc': CREMA, '#f6b9c6': '#d9cdf2', '#ff8f5a': '#c8902f', '#3f8f5a': ANIL2, '#6fae83': '#5f6f9c', '#5b2a22': '#6b4028',
  },
  obras: {
    '#fff4de': CREMA, '#6e4026': '#6b4a33', '#1f8f8c': ANIL, '#d93a32': ANIL2, '#a89f8d': '#978c78', '#d4573a': ANIL, '#c84a32': ANIL2, '#dd6a48': ANIL3, '#b9422e': ANIL4,
    '#a7a69c': '#d9ceb4', '#b9b5a6': '#c6b999', '#95968f': '#b3a88e', '#c4bda9': CAL, '#c9774f': '#c6b999', '#e27a3f': ORO, '#e8573c': VINO, '#ffd05e': ANIL2, '#d6c6a2': '#c6b999',
    '#3f8fd0': LILAO, '#5fa8dc': LILA, '#e3d3ad': '#d8ccb0', '#d3c19a': '#c3b596',
  },
  veraneras: { '#c92a78': '#7763ba', '#f05aa6': '#a58be0', '#d8408c': '#8f7ad0', '#f58ac0': '#c3b0ee', '#b8246c': '#6a56ab', '#e85a9e': LILA },
  flores: { '#ff8f7a': '#a58be0', '#ffd86b': '#ffe08a', '#f7a6c8': '#8f7ad0', '#ffb35c': '#d9cdf2', '#ff6f61': '#6f8fe0' },
  // Por detrás (622): los mismos patios, con los marcos de viga, los contrafuertes de sillar y la escuela de añil.
  fondos: { '#fff1d8': '#6b4a33', '#e27a3f': '#a99c80', '#fbe3b4': '#e6dcc4', '#e9d9c0': '#d9ceb4', '#2f6cab': ANIL2, '#a8512f': '#7a5236', '#1d7f80': ANIL2 },
  // Las fiestas (654): la lona del circo, a franjas azul y crema; el prado, la pista y los números no cambian. Las piedras de la fogata, claras.
  circo: { '#e2452f': '#2f55b8', '#2a9d9f': '#b3372c', '#1f7f82': '#26459a', '#f7931a': '#b3372c' },
  comal: { '#1c9c9c': '#2f55b8' },
  fogata: { '#8b8f98': '#d9ceb4', '#a3a6ad': '#efe3c6', '#777c87': '#c6b999' },
};
