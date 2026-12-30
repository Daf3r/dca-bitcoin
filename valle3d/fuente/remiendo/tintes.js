// (662) De qué color es cada cosa en el mundo remendado: { cosa: { 'el del valle de siempre': 'el de aquí' } }. Verde, morado, mar y oro. Toma el lugar de ../tintes.js; cómo se usa, en ../tinta.js.
const VERDE = '#2a8a60', VERDEO = '#1d6b4a', LILA = '#6d5abb', LILAO = '#4c3d92', MORADA = '#43368a', ORO = '#e9b95a', FIERRO = '#3b5a50';

export const TINTES = {
  // El pueblo.
  iglesia: { '#e27a3f': '#2f8a66', '#d9b98a': '#a9b5a6' },
  kiosco: { '#1c9c9c': VERDE, '#157d80': VERDEO },
  toldo: { '#dd4a34': LILA },
  letreros: { '#c13f2c': LILA },
  // El portón de la entrada (692): tejas verdes, y cada tabla de las hojas, de un retazo; la tapia, de pizarra azul.
  porton: {
    '#d4573a': '#2a7a58', '#c84a32': '#236b4c', '#dd6a48': '#338a66', '#b9422e': '#1d5c41', '#e07b56': '#3d9a74', '#2f8f92': LILA, '#2a8488': '#2f8fa8', '#38999a': VERDE, '#2d8a8a': '#5b4aa8', '#23777b': MORADA, '#277f83': LILAO,
  },
  tapia: { '#d4573a': '#3d62b4', '#c84a32': '#35539f', '#dd6a48': '#4a72c4', '#b9422e': '#2c4796', '#e07b56': '#5a82d0' },
  escuela: { '#3f86c6': LILA, '#2c649e': LILAO, '#e2a63c': ORO, '#1f5f8f': '#3c2f78', '#d4573a': '#5b4aa8', '#c84a32': LILA, '#dd6a48': LILAO },
  // La calle de quienes llegan (668): la heladería es de la nieve; los juegos, del mar, y el ruedo de los caballitos, de las islas.
  mostrador: { '#8fd9c8': '#a9dcf0' },
  marquesina: { '#e9738c': '#5aaed6', '#fff4de': '#fbfdff' },
  juegos: { '#ffc94d': '#ff9f8c', '#2f8f5b': '#3fa9b5', '#e8573c': '#2f8fa8' },
  ruedo: { '#d93a32': '#3fa9b5' },
  // Lo que viaja.
  teleferico: { '#dd4a34': LILA, '#9d2f24': MORADA, '#c9553a': FIERRO, '#a8432e': '#2c4a40' },
  anden: { '#c9502f': LILA, '#b9462a': '#5b4aa8', '#a83f26': LILAO, '#e0503a': VERDE, '#2f6b5e': LILA, '#2f6b5f': '#3fa08a', '#1f4a42': MORADA, '#1f4a43': ORO, '#b9562f': '#2f8f9c', '#e0452f': ORO, '#f27a6a': '#f6dca0', '#5f9c93': '#9d8fd6', '#5f8f86': VERDE, '#7aa79c': '#6fb394' },
  tren: { '#1d5f6e': '#1f6b4c', '#17303d': '#1c2b29', '#e0452f': LILA, '#e0563a': LILA, '#8f2f2a': MORADA },
  ultimoCoche: { '#e0563a': '#2f62b0', '#8f2f2a': '#213f7c' },
  velero: { '#e0503a': VERDE },
  calles: { '#d4573a': '#3d62b4', '#c84a32': '#35539f', '#dd6a48': '#4a72c4', '#b9422e': '#2c4796', '#e07b56': '#5a82d0', '#a83c2a': '#24386e' },
  senales: { '#e2492f': VERDE, '#dd4a34': LILA, '#a8322a': MORADA },
  barca: { '#dd4a34': LILA, '#e0503a': VERDE },
  faro: { '#e2492f': VERDE },
  techoDelFaro: { '#e2492f': VERDE, '#b5371f': VERDEO },
  // La orilla.
  farolDeOrilla: { '#2b3f4c': '#33463f' },
  mirador: {
    '#e2492f': ORO, '#fff6e4': '#4d625a', '#1f6f86': VERDEO, '#8d857a': '#263530', '#b3aa9a': '#4d625a', '#c4bba9': '#5b7168', '#a39b8d': '#41524d', '#cfc5b0': '#6b8078', '#d8cdb4': '#c98f34', '#efe6cd': '#f4cf74',
    '#d6c39c': '#e2ac48', '#c9b48b': '#d49c3a', '#e0d0ad': '#efc068', '#cdbb98': '#dba442', '#cfc4ab': '#4d625a', '#e2d8bf': '#6b8078',
  },
  molino: { '#a5a294': '#5b6f82', '#c6c2b1': '#93a3b2', '#c97a56': '#41524d', '#8f4a33': ORO },
  rueda: { '#6e4026': '#3d524b', '#c78948': ORO, '#d39a5b': '#c98f34' },
  embarcadero: { '#2f8a72': LILA, '#246b5a': LILAO, '#1f8f8c': VERDE, '#e2492f': LILA },
  // Por detrás (622): los mismos patios, con los marcos y la escuela de aquí.
  fondos: { '#e27a3f': '#2f8a66', '#2f6cab': LILAO },
};
