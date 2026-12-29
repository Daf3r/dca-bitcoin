// (873) Los colores del reino a cada hora: el aire tira a azul rey y a violeta, el horizonte a rosa viejo, y la luz a miel, que es lo que le va a la piedra y a las tejas azules. Las ventanas y los vitrales se encienden antes que en el valle (`faroles`).
/** Y por dónde van el sol y la luna: aquí suben antes, para asomar por encima del árbol del arco. */
export const CAMINO = {
  sol: [[4.7, 690, 440], [5.4, 726, 346], [6, 758, 306], [6.5, 794, 262], [7.1, 814, 200], [8, 860, 154], [9, 932, 112], [10, 1011, 66], [11, 1080, 18], [12.2, 1168, -16], [13.4, 1282, -5], [14.4, 1396, 38], [15.4, 1496, 109], [16.4, 1587, 211], [17, 1626, 272], [17.8, 1642, 326], [18.35, 1648, 390], [19.05, 1650, 460]],
  luna: [[19.05, 690, 450], [19.6, 746, 326], [20.1, 794, 262], [20.6, 814, 206], [21.2, 850, 168], [22.4, 968, 100], [24, 1150, -8], [25.6, 1340, 14], [27, 1500, 112], [28, 1600, 224], [28.45, 1640, 350], [28.7, 1650, 440]],
};
export const AIRE = {
  alba: { cielo: ['#35468f', '#7274b6', '#bf98c4', '#f3a4b4', '#ffa884'], halo: '#ffb0a4', niebla: '#a68cbc', nieblaSol: '#f2aeb2', agua: '#4c64a2', aguaBaja: '#a08ab8' },
  amanecer: { cielo: ['#7f9dd4', '#b2bde2', '#e9cfdb', '#ffc2ac', '#fb9a86'], luz: '#ffc99c', cenit: '#bcc4f2', niebla: '#e6c2c6', nieblaSol: '#ffd2b6', agua: '#6c92bc', aguaBaja: '#c6b8c2', nube: '#ffeae6', nubeS: '#c79cb6' },
  temprano: { cielo: ['#619edd', '#93bfec', '#ccdcee', '#ffdcb0', '#ffb688'], luz: '#ffd08c', luzF: 4.2, cenit: '#b4ccfa', suelo: '#ae9c80', niebla: '#d3dbea', nieblaSol: '#ffdcb0', agua: '#3488bc', aguaBaja: '#92c4d8', nube: '#fff0e6', nubeS: '#b9bae4' },
  manana: { cielo: ['#4a9bdf', '#77b8ec', '#b2d9f3', '#eeeade', '#fcd4aa'], luz: '#ffe5b8', suelo: '#afa684', niebla: '#c3daee', nieblaSol: '#ffeaca', agua: '#2688c0', aguaBaja: '#80c6de', nube: '#fffaf4', nubeS: '#c0cbee' },
  mediodia: { cielo: ['#3689d8', '#5dabe8', '#98cef3', '#d6eaf6', '#fbf0dc'], luz: '#fff3dc', niebla: '#b5d4ee', nieblaSol: '#f4efdc', agua: '#1a80bc', aguaBaja: '#66bedc', nubeS: '#bccdf0' },
  dia: { cielo: ['#57a8dc', '#89c6ea', '#c3e1ec', '#fce7c6', '#ffd09e'], luz: '#ffe8c0', suelo: '#b5ab86', niebla: '#c0dbe8', nieblaSol: '#ffeac4', agua: '#1f8cba', aguaBaja: '#74c6d6', nubeS: '#c6d4ec' },
  dorada: { cielo: ['#5c90d2', '#8fb1e2', '#d0cede', '#ffd39a', '#ffa266'], luz: '#ffd496', niebla: '#dac2c8', nieblaSol: '#ffcc90', agua: '#4486b6', aguaBaja: '#9cbccc', nube: '#ffe9d4', nubeS: '#b89ecc', faroles: 0.42 },
  tarde: { cielo: ['#231c64', '#472b86', '#86408f', '#e06a86', '#ffb072'], halo: '#ffaa72', cenit: '#9a82e0', relleno: '#746ad2', niebla: '#ba729e', nieblaSol: '#ffa886', agua: '#6052a2', aguaBaja: '#9f88bc', nube: '#ffc4b0', nubeS: '#8a5292', faroles: 0.95 },
  azul: { cielo: ['#111650', '#23297a', '#4e4496', '#b0628e', '#f29678'], niebla: '#645698', nieblaSol: '#c07a90', agua: '#343f88', aguaBaja: '#6864a8', nube: '#c08cac', nubeS: '#483c84' },
  noche: { cielo: ['#090f2e', '#121c4e', '#20307a', '#3f4296', '#7259a8'], cenit: '#6272d2', suelo: '#302f62', niebla: '#383e86', nieblaSol: '#7474bc', agua: '#182c68', aguaBaja: '#345092', nubeS: '#333c80' },
};
