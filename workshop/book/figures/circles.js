// ---- Euler's and Venn's diagrams, as the Appendix shows them. ----

const ell = (cx, cy, rx, ry, turn) => tag('ellipse', { cx, cy, rx, ry, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, transform: turn ? `rotate(${turn} ${cx} ${cy})` : undefined });
const ring = (x, y, r) => circle(x, y, r, { 'stroke-width': 1.6 });
const word = (x, y, s) => text(x, y + 7, lean(s), { 'font-family': SERIF, 'font-size': 23, 'text-anchor': 'middle' });
const plus = (x, y) => line(x - 7, y, x + 7, y, { 'stroke-width': 1.8 }) + line(x, y - 7, x, y + 7, { 'stroke-width': 1.8 });
/** The part inside some circles and outside others, in fine lines, as the print shades it. */
function shade(inside, outside) {
  const out = [];
  const within = (x, y, [cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 < r * r;
  for (let y = 2; y < 200; y += 4) {
    let from = null;
    for (let x = 0; x <= 200; x += 0.5) {
      const on = inside.every((c) => within(x, y, c)) && !outside.some((c) => within(x, y, c));
      if (on && from === null) from = x;
      if (!on && from !== null) { if (x - from > 1.5) out.push(`M ${from} ${y} H ${x}`); from = null; }
    }
  }
  return path(out.join(' '), { 'stroke-width': 1.1 });
}
const L2 = [73, 100, 52];
const R2 = [127, 100, 52];
const TOP = [100, 68, 52];
const LEFT = [71, 122, 52];
const RIGHT = [129, 122, 52];
const pair = ring(...L2) + ring(...R2);
const venn3 = ring(...TOP) + ring(...LEFT) + ring(...RIGHT) + word(100, 40, 'x') + word(48, 140, 'm') + word(152, 140, 'y');
const named = (l, r) => word(46, 100, l) + word(154, 100, r);
const apart = (l, r) => ring(52, 100, 42) + ring(148, 100, 42) + word(52, 100, l) + word(148, 100, r);
const inside = (small, big) => ring(100, 100, 66) + ring(100, 86, 34) + word(100, 86, small) + word(100, 144, big);
const DRAWN = {
  f01: ['x inside y', () => inside('x', 'y')],
  f02: ['y inside x', () => inside('y', 'x')],
  f03: ['x and y apart', () => apart('x', 'y')],
  f04: ['x and y cross', () => pair + named('x', 'y')],
  f05: ['two circles that cross, with a cross in the part they share', () => pair + plus(100, 100)],
  f06: ['two circles that cross, with the part they share shaded', () => pair + shade([L2, R2], [])],
  f07: ['two circles that cross; the rest of the first is shaded, and the part they share has a cross', () => pair + shade([L2], [R2]) + plus(100, 100)],
  f08: ['three circles, x, m and y, each of them crossing the other two', () => venn3],
  f09: ['four ellipses, a, b, c and d, in fifteen closed parts', () => ell(80, 118, 38, 74, -45) + ell(104, 96, 36, 76, -45) + ell(96, 96, 36, 76, 45) + ell(120, 118, 38, 74, 45) + word(10, 72, 'a') + word(58, 22, 'b') + word(142, 22, 'c') + word(190, 72, 'd')],
  f10: ['four ellipses, a, b, d and e, and a round c with a small ellipse in the middle, which is outside c', () => ell(74, 116, 48, 82, -32) + ell(100, 98, 34, 84, -22) + ell(100, 98, 34, 84, 22) + ell(126, 116, 48, 82, 32) + ell(100, 98, 52, 70) + ell(100, 92, 13, 19) + word(8, 48, 'a') + word(56, 10, 'b') + word(100, 16, 'c') + word(144, 10, 'd') + word(192, 48, 'e')],
  f18: ['x and m apart', () => apart('x', 'm')],
  f19: ['y and m apart', () => apart('y', 'm')],
  f20: ['y and m cross', () => pair + named('y', 'm')],
  f21: ['y inside m', () => inside('y', 'm')],
  f22: ['x, y and m apart', () => three('x', 'y', 'm')],
  f23: ['x and y cross, m apart', () => two('x', 'y') + alone('m')],
  f24: ['x and y the same circle, m apart', () => ring(62, 92, 40) + word(62, 92, 'xy') + alone('m')],
  f25: ['x inside y, m apart', () => nested('x', 'y') + alone('m')],
  f26: ['y inside x, m apart', () => nested('y', 'x') + alone('m')],
  f27: ['x apart; y and m cross', () => two('y', 'm') + alone('x')],
  f28: ['x crosses y, y crosses m, x and m apart', () => ring(44, 100, 40) + ring(100, 100, 40) + ring(156, 100, 40) + word(34, 100, 'x') + word(100, 100, 'y') + word(166, 100, 'm')],
  f29: ['x inside y; y crosses m, x does not', () => ring(76, 100, 56) + ring(150, 100, 42) + ring(54, 104, 22) + word(54, 104, 'x') + word(82, 66, 'y') + word(164, 100, 'm')],
  f30: ['x apart; y inside m', () => nested('y', 'm') + alone('x')],
  f31: ['x and y apart', () => apart('x', 'y')],
  f32: ['x and y cross', () => pair + named('x', 'y')],
  f33: ['x and y the same circle', () => ring(100, 100, 54) + word(100, 100, 'xy')],
  f34: ['x inside y', () => inside('x', 'y')],
  f35: ['y inside x', () => inside('y', 'x')],
  f36: ['three circles, x, m and y; what x and m share is shaded; one cross stands in m alone, one in the shaded part outside y', () => venn3 + shade([TOP, LEFT], []) + plus(40, 106) + plus(72, 88)],
};
const alone = (s) => ring(154, 118, 34) + word(154, 118, s);
const two = (l, r) => ring(46, 84, 36) + ring(86, 84, 36) + word(32, 84, l) + word(100, 84, r);
const nested = (small, big) => ring(62, 86, 50) + ring(62, 76, 25) + word(62, 76, small) + word(62, 120, big);
const three = (p, q, r) => ring(52, 62, 36) + ring(148, 62, 36) + ring(100, 142, 36) + word(52, 62, p) + word(148, 62, q) + word(100, 142, r);
const SPANISH = {
  f01: 'x dentro de y',
  f02: 'y dentro de x',
  f03: 'x e y separados',
  f04: 'x e y se cortan',
  f05: 'dos círculos que se cortan, con una cruz en la parte común',
  f06: 'dos círculos que se cortan, con la parte común sombreada',
  f07: 'dos círculos que se cortan; lo demás del primero está sombreado y la parte común lleva una cruz',
  f08: 'tres círculos, x, m e y, cada uno corta a los otros dos',
  f09: 'cuatro elipses, a, b, c y d, en quince partes cerradas',
  f10: 'cuatro elipses, a, b, d y e, y una c redonda con una elipse pequeña en medio, que queda fuera de c',
  f18: 'x y m separados',
  f19: 'y y m separados',
  f20: 'y y m se cortan',
  f21: 'y dentro de m',
  f22: 'x, y y m separados',
  f23: 'x e y se cortan, m aparte',
  f24: 'x e y son el mismo círculo, m aparte',
  f25: 'x dentro de y, m aparte',
  f26: 'y dentro de x, m aparte',
  f27: 'x aparte; y y m se cortan',
  f28: 'x corta a y, y corta a m, x y m separados',
  f29: 'x dentro de y; y corta a m, x no',
  f30: 'x aparte; y dentro de m',
  f31: 'x e y separados',
  f32: 'x e y se cortan',
  f33: 'x e y son el mismo círculo',
  f34: 'x dentro de y',
  f35: 'y dentro de x',
  f36: 'tres círculos, x, m e y; lo que x y m comparten está sombreado; hay una cruz en m sola y otra en la parte sombreada fuera de y',
};
const KEYS = Object.keys(DRAWN);
if (KEYS.some((k) => !SPANISH[k])) throw new Error('a diagram has no Spanish words');
const FIGURE = {
  about: 'The circles and ellipses of Euler and Venn that the Appendix compares with the boards. They are shown small, among the words.',
  size: [200, 200],
  minHeightPx: 220,
  defaults: { shown: 'f01' },
  parameters: { shown: { type: 'enum', values: KEYS, default: 'f01' } },
  text: { en: { title: 'Euler’s and Venn’s diagrams' } },
  draw: ({ shown }) => DRAWN[shown][1](),
  say: ({ shown }) => `${DRAWN[shown][0]}.`,
  rows: ({ shown }) => [{ 'What is drawn': DRAWN[shown][0] }],
  controls: [],
  summary: { en: 'Circles and ellipses, each for a class of things. Two that cross share the things that belong to both.', 'es-MX': 'Círculos y elipses, cada uno para una clase de cosas. Dos que se cortan comparten las cosas que son de ambas.' },
  plates: KEYS.map((id) => ({ id, params: { shown: id }, label: { en: `Diagram: ${print(DRAWN[id][0])}.`, 'es-MX': `Diagrama: ${SPANISH[id]}.` } })),
};
