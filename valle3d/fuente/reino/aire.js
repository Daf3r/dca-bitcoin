// (873) Los colores del reino a cada hora: el aire tira a azul rey y a violeta, el horizonte a rosa viejo, y la luz a miel, que es lo que le va a la piedra y a las tejas azules. Las ventanas y los vitrales se encienden antes que en el valle (`faroles`).
/** Y por dónde van el sol y la luna: aquí suben antes, para asomar por encima del árbol del arco, y bajan por el hueco que queda entre el castillo y la tarima que flota, y por debajo de su cristal (874). */
export const CAMINO = {
  sol: [[4.7, 690, 440], [5.4, 726, 346], [6, 758, 306], [6.5, 794, 262], [7.1, 814, 200], [8, 860, 154], [9, 932, 112], [10, 1011, 66], [11, 1080, 18], [12.2, 1168, -16], [13.4, 1269, -14], [14.2, 1336, 16], [14.8, 1375, 54], [15.4, 1399, 105], [16, 1427, 165], [16.4, 1481, 210], [17, 1575, 265], [17.8, 1642, 326], [18.35, 1648, 390], [19.05, 1650, 460]],
  luna: [[19.05, 690, 450], [19.6, 746, 326], [20.1, 794, 262], [20.6, 814, 206], [21.2, 850, 168], [22.4, 968, 100], [24, 1150, -8], [25.4, 1310, 0], [26.3, 1378, 57], [27, 1402, 114], [27.5, 1432, 171], [28, 1517, 226], [28.45, 1640, 350], [28.7, 1650, 440]],
};
export const AIRE = {
  claridad: { cielo: ['#2b4288', '#5a72b2', '#9689be', '#d99ebc', '#f7a898'], halo: '#ffb0a4', niebla: '#8080b2', nieblaSol: '#ca9cbc', agua: '#385496', aguaBaja: '#8082b4' },
  alba: { cielo: ['#35468f', '#7274b6', '#bf98c4', '#f3a4b4', '#ffa884'], halo: '#ffb0a4', niebla: '#a68cbc', nieblaSol: '#f2aeb2', agua: '#4c64a2', aguaBaja: '#a08ab8' },
  amanecer: { cielo: ['#7f9dd4', '#b2bde2', '#e9cfdb', '#ffc2ac', '#fb9a86'], luz: '#ffc99c', cenit: '#bcc4f2', niebla: '#e6c2c6', nieblaSol: '#ffd2b6', agua: '#6c92bc', aguaBaja: '#c6b8c2', nube: '#ffeae6', nubeS: '#c79cb6' },
  temprano: { cielo: ['#619edd', '#93bfec', '#ccdcee', '#ffdcb0', '#ffb688'], luz: '#ffd08c', luzF: 4.2, cenit: '#b4ccfa', suelo: '#ae9c80', niebla: '#d3dbea', nieblaSol: '#ffdcb0', agua: '#3488bc', aguaBaja: '#92c4d8', nube: '#fff0e6', nubeS: '#b9bae4' },
  manana: { cielo: ['#3d90dc', '#69b0ea', '#a3d1f4', '#d0e6f6', '#eef1ea'], luz: '#ffeac6', suelo: '#aba586', niebla: '#bbd6f0', nieblaSol: '#eef0e4', agua: '#2086c0', aguaBaja: '#7ac4de', nube: '#fffaf4', nubeS: '#bccaf0' },
  mediodia: { cielo: ['#3689d8', '#5dabe8', '#98cef3', '#d6eaf6', '#fbf0dc'], luz: '#fff3dc', niebla: '#b5d4ee', nieblaSol: '#f4efdc', agua: '#1a80bc', aguaBaja: '#66bedc', nubeS: '#bccdf0' },
  dia: { cielo: ['#57a8dc', '#89c6ea', '#c3e1ec', '#fce7c6', '#ffd09e'], luz: '#ffe8c0', suelo: '#b5ab86', niebla: '#c0dbe8', nieblaSol: '#ffeac4', agua: '#1f8cba', aguaBaja: '#74c6d6', nubeS: '#c6d4ec' },
  dorada: { cielo: ['#3d80cc', '#6ca2de', '#aecaec', '#f6e4cc', '#ffc690'], luz: '#ffd08c', niebla: '#b4c4e2', nieblaSol: '#ffdfb2', agua: '#2c80ba', aguaBaja: '#8ac0d8', nube: '#fff0dc', nubeS: '#a8aedc', faroles: 0.42 },
  oro: { cielo: ['#2c58a6', '#4577bc', '#7c9acc', '#f2caa8', '#ffb67a'], luz: '#ffc07a', niebla: '#aeaed4', nieblaSol: '#ffcea2', agua: '#4274b2', aguaBaja: '#a2b2ce', nube: '#ffdcc0', nubeS: '#988cc4', faroles: 0.62 },
  naranja: { cielo: ['#283286', '#4d509e', '#a67ba4', '#f28e74', '#ffb066'], halo: '#ffb066', niebla: '#b48cb2', nieblaSol: '#ffb48c', agua: '#5a64aa', aguaBaja: '#a892be', nube: '#ffc8a8', nubeS: '#8e6aa4', faroles: 0.8 },
  tarde: { cielo: ['#231c64', '#472b86', '#86408f', '#e06a86', '#ffb072'], halo: '#ffaa72', cenit: '#9a82e0', relleno: '#746ad2', niebla: '#ba729e', nieblaSol: '#ffa886', agua: '#6052a2', aguaBaja: '#9f88bc', nube: '#ffc4b0', nubeS: '#8a5292', faroles: 0.95 },
  azul: { cielo: ['#111650', '#23297a', '#4e4496', '#b0628e', '#f29678'], niebla: '#645698', nieblaSol: '#c07a90', agua: '#343f88', aguaBaja: '#6864a8', nube: '#c08cac', nubeS: '#483c84' },
  noche: { cielo: ['#090f2e', '#121c4e', '#20307a', '#3f4296', '#7259a8'], cenit: '#6272d2', suelo: '#302f62', niebla: '#383e86', nieblaSol: '#7474bc', agua: '#182c68', aguaBaja: '#345092', nubeS: '#333c80' },
};
