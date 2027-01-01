// El piso se mide sobre el mundo, también en el corte de la maqueta y a la entrada del prado.
// Cada hilada lleva su propia largura y contrajunta. Los clavos y las vetas se apagan cuando son menores que un píxel.
export const SUELO_DE_PLAZA = {
  cabeza: 'uniform float uAcabado;',
  // (901) El grano es de madera, a lo largo de la tabla. Sin esto se marcaba en las tablas el lomo de los adoquines del valle.
  adoquin: '0.', capa: 'CAPA_MADERA', veta: '1.',
  color: /* glsl */ `
    vec2 p = vMundo.xz + vec2(46.1,-89.);
    float fila = floor(p.y/.55);
    float largo = 2.7 + 1.4*azar1(vec2(fila,1.));
    p.x += 2.92*azar1(vec2(fila,8.));
    vec2 ancho = vec2(largo,.55);
    vec2 borde = (fract(p/ancho+.5)-.5)*ancho, d=abs(borde);
    float px = max(.001, length(fwidth(vMundo.xz))*.55);
    float f = (1.-smoothstep(.045,.18,px)) * (1.-smoothstep(56.,90.,length(vViewPosition)));
    float detalle = f*uAcabado;
    vec2 tabla=floor(p/ancho);
    float grano = azar1(tabla);
    float giro = azar1(tabla+4.);
    vec2 centro = (fract(p/ancho)-.25-.5*vec2(grano,giro))*ancho;
    centro.y += (.21*giro-.105)*centro.x;
    float nudo = length(centro*vec2(3.1+1.4*giro,10.));
    float cerca=smoothstep(.2,.77,grano)*(1.-smoothstep(.016,.075,px));
    float veta = p.y+.038*ruido(p*vec2(.67,3.7))+.018*sin(p.x*1.9)
             -.63*centro.y*cerca*(1.-smoothstep(.08,1.86,nudo));
    float vetaFina = (.044*sin(veta*64.)+.053*cos(veta*112.+p.x*1.5))*(1.-smoothstep(.012,.063,px));
    float anillo = cerca*((.17*cos(22.*nudo)-.066)*(1.-smoothstep(.12,1.09,nudo))
         -.44*(1.-smoothstep(.13,.31,nudo)));
    float clavo = 1.-smoothstep(.024-px,.024+px,length(d-vec2(.095,.13)));
    float cabeza = 1.-smoothstep(.014-px,.014+px,length(d-vec2(.09,.126)));
    float junta = min(d.x,d.y);
    float brea = 1.-smoothstep(.014-px,.014+px,junta);
    float canto = 1.-smoothstep(.044-px,.044+px,junta);
    diffuseColor.rgb = mix(vec3(.555,.309,.149),vec3(.773,.477,.252),grano)*(.9+.14*mp);
    float fibra = ruido(vec2(p.x*.8,veta*12.));
    diffuseColor.rgb *= 1.+f*(.21*canto-.74*brea-.74*clavo)+detalle*(anillo+vetaFina+.16*(fibra-.5));
    diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.48,.42,.35),.82*detalle*cabeza);
    vec2 bisel = -.26*sign(borde)*(1.-smoothstep(vec2(.012),vec2(.047),d));
    normal = normalize(normal+mat3(viewMatrix)*vec3(bisel.x,0.,bisel.y+.63*vetaFina)*detalle);
  `,
  brillo: /* glsl */ `
    if (uMojado>.01) {
      float barniz=smoothstep(.24,.86,fibra+.21*mp);
      outgoingLight+=uNiebla*detalle*uMojado*(1.-brea)*(.081*barniz+.15*cabeza)
          *pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
    }
  `,
};
