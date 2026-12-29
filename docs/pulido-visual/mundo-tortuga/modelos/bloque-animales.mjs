// Los animales de la costa entran por el nombre del que reemplazan: rutas, horas, sombras, botones y guiones no se enteran.
export default ({ mas, cose }) => {
  cose('animales.js', 'animales-costa'); cose('camino.js', 'animales-delfines');
  mas({ 'camino.js': [['  G.add(laMarina()', '  G.add(delfines(), laMarina()']] });
  // El torogoz se queda: es el ave nacional y vive también en los barrancos de la costa. Su percha pasa a ser un palo lavado por el mar.
  mas({ 'animales.js': [["'#8a5b3c', { n: 10, tramos: 30 }", "'#b59a7a', { n: 10, tramos: 30 }"], ["'#8a5b3c', { n: 8, tramos: 8 }", "'#a58868', { n: 8, tramos: 8 }"]] });
};
