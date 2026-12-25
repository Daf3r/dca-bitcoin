// Para medir en node sin navegador: los dibujos de los letreros no hacen falta, así que el lienzo es de mentira.
const nada = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 1 : k === 'width' || k === 'height' ? 64 : nada), set: () => true, apply: () => nada, construct: () => nada });
globalThis.document ??= { createElement: () => nada, createElementNS: () => nada, documentElement: { dataset: {} } };
