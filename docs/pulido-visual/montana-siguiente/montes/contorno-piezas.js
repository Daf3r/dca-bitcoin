// Un recorte plano, como de papel: el dibujo viene en metros del valle, con la altura hacia arriba.
const DIBUJO = `/*DIBUJO*/`;
function llegada() {}
function propio(m) { puenteTroncos.usado = m; }
function agüita(G) {
  const d = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg">${DIBUJO}</svg>`);
  d.paths.forEach((p, i) => {
    const { fill, stroke, strokeWidth, strokeLineJoin, strokeLineCap } = p.userData.style, z = 9 + i * 0.09, pon = (g, color) => { const o = new T.Mesh(g, new T.MeshBasicMaterial({ color, side: T.DoubleSide, toneMapped: false })); o.position.z = z; G.add(o); };
    if (fill && fill !== 'none') pon(new T.ShapeGeometry(SVGLoader.createShapes(p), 24), fill);
    if (stroke && stroke !== 'none') for (const s of p.subPaths) { const g = SVGLoader.pointsToStroke(s.getPoints(30), { strokeWidth: +strokeWidth, strokeLineJoin, strokeLineCap, strokeMiterLimit: 4, strokeColor: stroke }); if (g) pon(g, stroke); }
  });
}
const nubesPropias = () => new T.Group();
