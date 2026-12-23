// ---- The names of the cells, on the smaller board and on the larger one. ----

const PLACE = { x: 'North Half', "x'": 'South Half', y: 'West Half', "y'": 'East Half', m: 'Inner Square', "m'": 'Outer Border' };
const corner = (terms) => ['x', "x'"].includes(terms[0]) && ['y', "y'"].includes(terms[1]) ? `${terms[0] === 'x' ? 'North' : 'South'}-${terms[1] === 'y' ? 'West' : 'East'}` : null;
/** The words of the two Tables of the book for a compartment. */
function placeOf(kind, terms) {
  const m = terms.find((q) => q[0] === 'm');
  const rest = terms.filter((q) => q[0] !== 'm');
  const portion = m === 'm' ? 'Inner' : 'Outer';
  if (kind === 'b') return terms.length === 1 ? PLACE[terms[0]] : `${corner(terms)} Cell`;
  if (!m) return rest.length === 1 ? PLACE[rest[0]] : `${corner(rest)} Quarter`;
  if (!rest.length) return PLACE[m];
  return `${rest.length === 1 ? PLACE[rest[0]] : `${corner(rest)} Quarter`}, ${portion} Portion`;
}
const product = (lists) => lists.reduce((all, l) => all.flatMap((q) => l.map((v) => (v ? [...q, v] : q))), [[]]);
const NAMES_OF = { b: product([['x', "x'", null], ['y', "y'", null]]).filter((q) => q.length), t: product([['x', "x'", null], ['y', "y'", null], ['m', "m'", null]]).filter((q) => q.length) };
for (const k of ['b', 't']) NAMES_OF[k].sort((p, q) => p.length - q.length);
const key = (terms) => terms.join('');
const BOOKS = { a: ['old', 'English', 'books'], b: ['old', 'foreign', 'books'], c: ['new', 'English', 'books'], d: ['new', 'foreign', 'books'] };
const letters = (kind, size) => (c, x, y) => text(x, y + size * 0.33, lean(cellsOf(kind)[c].join('')), { 'font-family': SERIF, 'font-size': size, 'text-anchor': 'middle' });
const FIGURE = {
  about: 'The two boards with the names of their cells. The reader takes a compartment and reads which attributes it belongs to.',
  size: [360, 214],
  minHeightPx: 330,
  fits: true,
  defaults: { shown: 'smaller', small: 'none', large: 'none' },
  parameters: {
    shown: { type: 'enum', values: ['smaller', 'larger', 'both', 'books'], default: 'smaller' },
    small: { type: 'enum', values: ['none', ...NAMES_OF.b.map(key)], default: 'none' },
    large: { type: 'enum', values: ['none', ...NAMES_OF.t.map(key)], default: 'none' },
  },
  text: { en: { title: 'The names of the cells', board: 'Board', boards: { smaller: 'the smaller', larger: 'the larger', both: 'both', books: 'the books' }, class: 'Show', none: 'every cell', all: { b: 'The smaller Diagram: four Cells.', t: 'The larger Diagram: eight Cells.' }, books: 'The smaller Diagram, as a table that holds all books: old ones in the North Half, English ones in the West Half.' } },
  draw(s) {
    const lit = (kind, k) => (k === 'none' ? [] : compartment(kind, k.match(/[a-z]'?/g)));
    const small = (x, y, side, size) => board('b', x, y, side, { names: letters('b', size), lit: lit('b', s.small) });
    const large = (x, y, side, size) => board('t', x, y, side, { names: letters('t', size), lit: lit('t', s.large) });
    if (s.shown === 'smaller') return small(85, 10, 190, 22);
    if (s.shown === 'larger') return large(83, 10, 194, 17);
    if (s.shown === 'books') return board('b', 75, 7, 200, { lit: lit('b', s.small), names: (c, x, y) => BOOKS[c].map((q, i) => text(x, y - 13 + i * 19, esc(q), { 'font-family': SERIF, 'font-size': 18, 'text-anchor': 'middle' })).join('') });
    return small(10, 60, 104, 17) + large(150, 7, 200, 17);
  },
  says: true,
  say(s, t) {
    const one = (kind, k) => `${print(k)}: ${placeOf(kind, k.match(/[a-z]'?/g))}.`;
    if (s.shown === 'books') return t.books;
    const parts = [];
    if (s.shown !== 'larger') parts.push(s.small === 'none' ? t.all.b : one('b', s.small));
    if (s.shown !== 'smaller') parts.push(s.large === 'none' ? t.all.t : one('t', s.large));
    return parts.join(' ');
  },
  rows: (s) => (s.shown === 'larger' ? NAMES_OF.t : NAMES_OF.b).map((terms) => ({ Attributes: print(key(terms)), Compartment: placeOf(s.shown === 'larger' ? 't' : 'b', terms) })),
  controls: [
    { type: 'select', key: 'small', label: (t) => t.class, options: (t) => [['none', t.none], ...NAMES_OF.b.map((q) => [key(q), print(key(q))])], when: (s) => s.shown === 'smaller' },
    { type: 'select', key: 'large', label: (t) => t.class, options: (t) => [['none', t.none], ...NAMES_OF.t.map((q) => [key(q), print(key(q))])], when: (s) => s.shown === 'larger' || s.shown === 'both' },
    { type: 'select', key: 'shown', label: (t) => t.board, options: (t) => Object.entries(t.boards) },
  ],
  summary: { en: 'Two square boards. On the smaller, x has the North Half and y the West Half, so that its four cells are xy, xy′, x′y and x′y′. The larger adds an inner square for m: eight cells.', 'es-MX': 'Dos tableros cuadrados. En el menor, x tiene la mitad norte e y la mitad oeste, de modo que sus cuatro celdas son xy, xy′, x′y y x′y′. El mayor añade un cuadrado interior para m: ocho celdas.' },
  plates: [
    { id: 'smaller', params: { shown: 'smaller' }, label: { en: 'The smaller Diagram. North-West Cell xy, North-East xy′, South-West x′y, South-East x′y′.', 'es-MX': 'El diagrama menor. Celda noroeste xy, noreste xy′, suroeste x′y, sureste x′y′.' } },
    { id: 'both', params: { shown: 'both' }, label: { en: 'The smaller Diagram, and beside it the larger one. Each quarter of the larger has an outer Cell, for m′, and an inner one, for m.', 'es-MX': 'El diagrama menor y, a su lado, el mayor. Cada cuarto del mayor tiene una celda exterior, para m′, y una interior, para m.' } },
    { id: 'books', params: { shown: 'books' }, label: { en: 'The smaller Diagram with books: old English ones North-West, old foreign ones North-East, new English ones South-West, new foreign ones South-East.', 'es-MX': 'El diagrama menor con libros: los ingleses antiguos al noroeste, los extranjeros antiguos al noreste, los ingleses nuevos al suroeste y los extranjeros nuevos al sureste.' } },
  ],
};
