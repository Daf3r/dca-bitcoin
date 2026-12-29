// El tiempo sobre el mundo de la tortuga: la lluvia que escurre por las placas, la época seca y la de lluvias, la neblina sin sombras flotando y la marea de luna llena.
export default ({ mas, cose }) => {
  cose('camino.js', 'tiempo-lluvia');
  mas({ 'camino.js': [
    ['laMarina(), ', 'escurre(), conchaDeLluvia(), laMarina(), '],
    (t) => { for (const [de, por] of [[/import \{([^}]*)\} from '\.\/terreno\.js';/, 'AGUA'], [/import \{([^}]*)\} from '\.\/util\.js';/, 'tope']]) { const m = t.match(de); if (!m) throw new Error('camino.js: import de terreno'); if (!m[1].split(',').some((s) => s.trim() === por)) t = t.replace(m[0], m[0].replace('{', `{ ${por},`)); } return t; },
  ],
  // En la época seca la arena se aclara, el bejuco se vuelve paja y el arrecife palidece, como coral al sol; con las lluvias vuelve todo: por eso lo verde es lo de siempre y lo que cambia es lo seco.
  'suelo.js': [
    ['      vec3 c = mix(prado, piedra, roca);', '      if (uSeca > .004) { prado = mix(prado, vec3(.80, .66, .36)*(.86 + .2*ruido(P.xz*2.2)), uSeca*.9); piedra = mix(piedra, mix(piedra, vec3(dot(piedra, vec3(.3, .55, .15)))*vec3(1.30, 1.08, .92), .34)*1.06, uSeca*ar); }\n      vec3 c = mix(prado, piedra, roca);'],
    ['      float moj = max(-vZona.y, 0.);', '      c = mix(c, min(c*vec3(1.05, 1.06, 1.10) + .02, vec3(1.)), uSeca*smoothstep(.42, .62, are));\n      float moj = max(-vZona.y, 0.)*(1. - .7*uSeca);'],
  ],
  // Las palmeras del cocotal se secan a medias: cada una por su lado, como las de verdad.
  'vegetacion.js': [["ho = hojasMate()", "ho = hojasMate({ seco: 0.62 })"]],
  // La sombra de cada quien se va con la neblina: en la bruma de la mañana se veían manchas oscuras flotando.
  'vida.js': [["import { mate } from './materiales.js';", "import { mate, U as UV } from './materiales.js';"],
    ["  const S = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({\n", "  const S = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { uNeblina: UV.uNeblina },\n"],
    ["fragmentShader: 'varying vec2 vQ; void main(){ float r = length(vQ); gl_FragColor = vec4(.10,.07,.12, .46*pow(", "fragmentShader: 'varying vec2 vQ; uniform float uNeblina; void main(){ float r = length(vQ); gl_FragColor = vec4(.10,.07,.12, (1. - .92*uNeblina)*.46*pow("]],
  // Luna llena: la marea sube un poco y la orilla brilla donde rompe. La forma de la orilla sale sola, porque el agua ya sabe lo hondo que hay en cada punto.
  'agua.js': [["          gl_FragColor = vec4(conNiebla(c, P), 1.);", "          if (uPlata > .01) { float vivo = ruido(P.xz*.9 + vec2(t*.12, -t*.09)); c += vec3(.03, .62, .58)*uPlata*(smoothstep(1.5, .05, e)*step(-.05, hondo)*(.30 + .5*vivo) + .30*smoothstep(.66, .86, vivo)*smoothstep(2.6, .4, hondo)); }\n          gl_FragColor = vec4(conNiebla(c, P), 1.);"]],
  'montar.js': [['    UA.uPlata.value = plata;', '    UA.uPlata.value = plata; lago.position.y = MAREA0 + 0.1 * plata - 0.2 * U.uSeca.value;'], ['  const lago = agua(16, 16);', '  const lago = agua(16, 16), MAREA0 = lago.position.y;']],
  });
};
