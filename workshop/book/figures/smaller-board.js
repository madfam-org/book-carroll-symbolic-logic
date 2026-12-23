// ---- The smaller board, to play on: a tap puts a counter, and the board says what it means. ----

const CELL4 = ['a', 'b', 'c', 'd'];
const LINES4 = ['ab', 'cd', 'ac', 'bd'];
const KEY = { a: 'northWest', b: 'northEast', c: 'southWest', d: 'southEast' };
const FENCE = { ab: 'x', cd: "x'", ac: 'y', bd: "y'" };
const boardOf = (s) => ({ zeros: CELL4.filter((c) => s[KEY[c]] === 'grey').join(''), ones: [...CELL4.filter((c) => s[KEY[c]] === 'red'), ...(s.line === 'none' ? [] : [s.line])] });
const stateOf = ({ zeros, ones }) => ({ ...Object.fromEntries(CELL4.map((c) => [KEY[c], zeros.includes(c) ? 'grey' : ones.includes(c) ? 'red' : 'none'])), line: LINES4.find((l) => ones.includes(l)) ?? 'none' });
const EMPTY = stateOf({ zeros: '', ones: [] });
// What the genial friend can ask for: the propositions of Tables II and III.
const ASKED = {};
for (const q of ['x', "x'", 'y', "y'"]) {
  ASKED[`some-${q}`] = { words: `Some ${print(q)} exist`, says: { none: [], some: [[q]] } };
  ASKED[`no-${q}`] = { words: `No ${print(q)} exist`, says: { none: [[q]], some: [] } };
}
for (const [S, P] of [['x', 'y'], ['y', 'x']]) for (const q of ['Some', 'No', 'All']) for (const s of TERMS[S]) for (const p of TERMS[P]) {
  if (S === 'y' && q !== 'All') continue;
  ASKED[`${q.toLowerCase()}-${s}-${p}`] = { words: phrase(q, s, p), says: says(q, s, p) };
}
const same = (m, n) => m.zeros === n.zeros && [...m.ones].sort().join() === [...n.ones].sort().join();
/** All that a board says, with what the red counters say of a half. */
function told(s) {
  const b = boardOf(s);
  const said = reading(b).map(([q, S, P]) => phrase(q, S, P));
  if (s.line !== 'none') {
    const [p, q] = [...s.line];
    const [grey, red] = [[p, q].filter((c) => b.zeros.includes(c)), [p, q].filter((c) => b.ones.includes(c))];
    if (grey.length === 2) return { said, off: `The red counter says that some ${print(FENCE[s.line])} exist, and the grey ones that none do.` };
    if (grey.length === 1) return { said, off: `The red counter need not sit on the line: ${nameOf('b', grey[0])} is empty, so it belongs in ${nameOf('b', grey[0] === p ? q : p)}.` };
    if (!red.length) said.push(`Some ${print(FENCE[s.line])} exist`);
  }
  for (const [q, cells] of [['x', 'ab'], ["x'", 'cd'], ['y', 'ac'], ["y'", 'bd']]) if ([...cells].every((c) => b.zeros.includes(c))) said.push(`No ${print(q)} exist`);
  return { said };
}
const LOOK = ['none', 'red', 'grey'];
const FIGURE = {
  about: 'The board of four cells and its counters. The reader places them and reads what they say, or is asked to show a proposition.',
  size: [360, 236],
  minHeightPx: 520,
  fits: true,
  defaults: { ask: 'nothing', ...EMPTY },
  parameters: {
    ask: { type: 'enum', values: ['nothing', ...Object.keys(ASKED)], default: 'nothing' },
    ...Object.fromEntries(CELL4.map((c) => [KEY[c], { type: 'enum', values: LOOK, default: 'none' }])),
    line: { type: 'enum', values: ['none', ...LINES4], default: 'none' },
  },
  text: { en: {
    title: 'The smaller board, with its counters', look: { none: 'no counter', red: 'red', grey: 'grey' }, line: 'On a line', lines: { none: 'no counter', ab: 'red, in the North Half', cd: 'red, in the South Half', ac: 'red, in the West Half', bd: 'red, in the East Half' },
    ask: 'Your friend asks for', nothing: 'nothing: play as you like', show: 'Show me', clear: 'Clear the board', right: 'Right.', not: 'Not yet.', blank: 'The board is empty: it says nothing yet. A red counter means that something is there, a grey one that nothing is.',
  } },
  draw(s) {
    const [x, y, side] = [76, 14, 208];
    return [
      board('b', x, y, side, { ...boardOf(s), counters: true, size: 17, names: (c, u, v) => text(u + (c === 'a' || c === 'c' ? -45 : 45), v + ('ab'.includes(c) ? -33 : 44), lean(cellsOf('b')[c].join('')), { 'font-family': SERIF, 'font-size': 16, fill: QUIET, 'text-anchor': c === 'a' || c === 'c' ? 'start' : 'end' }) }),
      ...[...CELL4, ...LINES4].map((c) => { const [u, v] = SPOTS_SMALL[c]; const r = c.length === 1 ? 0.25 : 0.12; return tag('rect', { x: x + (u - r) * side, y: y + (v - r) * side, width: 2 * r * side, height: 2 * r * side, fill: 'transparent', 'data-put': c }); }),
    ].join('');
  },
  says: true,
  say(s, t) {
    const b = boardOf(s);
    const { said, off } = told(s);
    const means = said.length ? `It says: “${listed(said, 'and')}”.` : '';
    if (s.ask !== 'nothing') {
      const goal = ASKED[s.ask];
      if (same(b, marksFor('b', [goal.says]))) return `${t.right} This is “${goal.words}”.`;
      if (!b.zeros && !b.ones.length) return `Show “${goal.words}” with the counters.`;
      return `${t.not} ${off ?? means}`.trim();
    }
    if (!b.zeros && !b.ones.length) return t.blank;
    return off ?? means;
  },
  rows: (s) => CELL4.map((c) => ({ Cell: nameOf('b', c), Counter: s[KEY[c]] === 'none' ? '' : s[KEY[c]], Meaning: { none: 'not known', red: 'something is there', grey: 'nothing is there' }[s[KEY[c]]] })),
  controls: [
    { type: 'select', key: 'ask', label: (t) => t.ask, options: (t) => [['nothing', t.nothing], ...Object.entries(ASKED).map(([k, v]) => [k, v.words])], also: () => EMPTY },
    ...CELL4.map((c) => ({ type: 'select', key: KEY[c], label: () => nameOf('b', c), options: (t) => LOOK.map((k) => [k, t.look[k]]) })),
    { type: 'select', key: 'line', label: (t) => t.line, options: (t) => Object.entries(t.lines) },
    { type: 'act', label: (t) => t.show, to: (s) => (s.ask === 'nothing' || same(boardOf(s), marksFor('b', [ASKED[s.ask].says])) ? null : stateOf(marksFor('b', [ASKED[s.ask].says]))), when: (s) => s.ask !== 'nothing' },
    { type: 'act', label: (t) => t.clear, to: (s) => (Object.keys(EMPTY).some((k) => s[k] !== 'none') ? EMPTY : null) },
  ],
  wire({ drawing, state, go }) {
    drawing.addEventListener('click', (e) => {
      const put = e.target.closest('[data-put]')?.dataset.put;
      if (!put) return;
      if (put.length === 2) go({ line: state.line === put ? 'none' : put });
      else go({ [KEY[put]]: LOOK[(LOOK.indexOf(state[KEY[put]]) + 1) % 3] });
    });
  },
  summary: { en: 'A square board with four cells, for xy, xy′, x′y and x′y′. A red counter in a cell says that something is there; a grey one, that nothing is. A red counter on a line says that something is on one side or the other.', 'es-MX': 'Un tablero cuadrado de cuatro celdas, para xy, xy′, x′y y x′y′. Una ficha roja en una celda dice que ahí hay algo; una gris, que no hay nada. Una ficha roja sobre una línea dice que hay algo a un lado o al otro.' },
  plates: [
    { id: 'all-x-are-y', params: stateOf(marksFor('b', [says('All', 'x', 'y')])), label: { en: 'All x are y: a red counter in the Cell xy and a grey one in xy′.', 'es-MX': 'Todo x es y: una ficha roja en la celda xy y una gris en xy′.' } },
    { id: 'some-x-exist', params: stateOf(marksFor('b', [{ none: [], some: [['x']] }])), label: { en: 'Some x exist: a red counter on the line between xy and xy′.', 'es-MX': 'Hay algún x: una ficha roja en la línea entre xy y xy′.' } },
  ],
};
