// ---- The two boards of the book. A cell is a letter: a b c d for the four quarters, and e f g h for their inner parts. ----

const RED = '#c8352b';
const GREY = '#aab0ba';
const PRIME = '′';
const print = (s) => s.replace(/'/g, PRIME);
const flip = (term) => (term.endsWith("'") ? term[0] : `${term}'`);
const SMALL = { a: ['x', 'y'], b: ['x', "y'"], c: ["x'", 'y'], d: ["x'", "y'"] };
const LARGE = { a: ['x', 'y', "m'"], b: ['x', "y'", "m'"], c: ["x'", 'y', "m'"], d: ["x'", "y'", "m'"], e: ['x', 'y', 'm'], f: ['x', "y'", 'm'], g: ["x'", 'y', 'm'], h: ["x'", "y'", 'm'] };
const cellsOf = (kind) => (kind === 't' ? LARGE : SMALL);
const nameOf = (kind, cell) => print(cellsOf(kind)[cell].join(''));
/** The cells that hold everything named by some terms. */
const compartment = (kind, terms) => Object.keys(cellsOf(kind)).filter((c) => terms.every((q) => cellsOf(kind)[c].includes(q)));

// Where a mark stands, in parts of the side: in a cell, or on the line between two.
const IN = 0.24;
const SPOTS_SMALL = { a: [0.25, 0.25], b: [0.75, 0.25], c: [0.25, 0.75], d: [0.75, 0.75], ab: [0.5, 0.25], cd: [0.5, 0.75], ac: [0.25, 0.5], bd: [0.75, 0.5] };
const o = IN / 2;
const i1 = IN + (0.5 - IN) / 2;
const SPOTS_LARGE = { a: [o, o], b: [1 - o, o], c: [o, 1 - o], d: [1 - o, 1 - o], e: [i1, i1], f: [1 - i1, i1], g: [i1, 1 - i1], h: [1 - i1, 1 - i1], ab: [0.5, o], cd: [0.5, 1 - o], ac: [o, 0.5], bd: [1 - o, 0.5], ef: [0.5, i1], gh: [0.5, 1 - i1], eg: [i1, 0.5], fh: [1 - i1, 0.5] };
const spotsOf = (kind) => (kind === 't' ? SPOTS_LARGE : SPOTS_SMALL);

/** The outline of a cell, in parts of the side. */
function outline(kind, c) {
  const at4 = 'abcd'.indexOf(c) >= 0 ? 'abcd'.indexOf(c) : 'efgh'.indexOf(c);
  const turn = ([x, y]) => [at4 % 2 ? 1 - x : x, at4 > 1 ? 1 - y : y];
  if (kind !== 't') return [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]].map(turn);
  if ('efgh'.includes(c)) return [[IN, IN], [0.5, IN], [0.5, 0.5], [IN, 0.5]].map(turn);
  return [[0, 0], [0.5, 0], [0.5, IN], [IN, IN], [IN, 0.5], [0, 0.5]].map(turn);
}
/** The mark of the print: ‘I’ for a cell that is occupied, ‘O’ for one that is empty. As counters, a red one with a dot in it, as the print has it, and a plain grey one. */
function mark(sign, x, y, r, counters) {
  if (counters) return sign === 'I' ? circle(x, y, r, { fill: RED, stroke: RED }) + circle(x, y, r * 0.24, { fill: '#fff', stroke: 'none' }) : circle(x, y, r, { fill: GREY, stroke: 'currentColor', 'stroke-width': 1 });
  if (sign === 'O') return tag('ellipse', { cx: x, cy: y, rx: r * 0.66, ry: r * 0.86, fill: 'none', stroke: 'currentColor', 'stroke-width': r * 0.27 });
  const [w, h] = [r * 0.42, r * 0.86];
  return path(`M ${at(x - w)} ${at(y - h)} H ${at(x + w)} M ${at(x)} ${at(y - h)} V ${at(y + h)} M ${at(x - w)} ${at(y + h)} H ${at(x + w)}`, { 'stroke-width': r * 0.27 });
}
/** A board. `lit` are cells to tint, `zeros` the empty ones, `ones` the places of the things that exist. */
function board(kind, x, y, side, { zeros = '', ones = [], counters = false, lit = [], names = null, size = side * 0.062 } = {}) {
  const X = (v) => x + v * side;
  const Y = (v) => y + v * side;
  const spots = spotsOf(kind);
  const wide = Math.max(1.1, side / 120);
  return [
    ...lit.map((c) => poly(outline(kind, c).map(([u, v]) => [X(u), Y(v)]), { fill: 'currentColor', 'fill-opacity': 0.14, stroke: 'none' })),
    tag('rect', { x, y, width: side, height: side, fill: 'none', stroke: 'currentColor', 'stroke-width': wide }),
    line(X(0.5), y, X(0.5), y + side, { 'stroke-width': wide }),
    line(x, Y(0.5), x + side, Y(0.5), { 'stroke-width': wide }),
    kind === 't' ? tag('rect', { x: X(IN), y: Y(IN), width: side * (1 - 2 * IN), height: side * (1 - 2 * IN), fill: 'none', stroke: 'currentColor', 'stroke-width': wide }) : '',
    ...(names ? Object.keys(cellsOf(kind)).map((c) => { const [u, v] = spots[c]; return names(c, X(u), Y(v)); }) : []),
    ...[...zeros].map((c) => mark('O', X(spots[c][0]), Y(spots[c][1]), size, counters)),
    ...ones.map((c) => mark('I', X(spots[c][0]), Y(spots[c][1]), size, counters)),
  ].join('');
}

// ---- Propositions. «All x are y» says two things: some x are y, and no x are y′. ----

function says(q, s, p) {
  if (q === 'All') return { none: [[s, flip(p)]], some: [[s, p]] };
  return q === 'No' ? { none: [[s, p]], some: [] } : { none: [], some: [[s, p]] };
}
/** The marks for some propositions, by the rules of the book: first what is empty, then what is occupied. */
function marksFor(kind, list) {
  const zeros = new Set(list.flatMap((w) => w.none.flatMap((terms) => compartment(kind, terms))));
  const free = list.flatMap((w) => w.some.map((terms) => compartment(kind, terms).filter((c) => !zeros.has(c))));
  if (free.some((f) => f.length === 0)) return null;
  const ones = new Set(free.filter((f) => f.length === 1).map((f) => f[0]));
  // A thing whose cell is not known sits on the fence, unless one is already seen in one of its two cells.
  for (const f of free) if (f.length > 1 && !f.some((c) => ones.has(c))) ones.add(f.join(''));
  return { zeros: [...zeros].sort().join(''), ones: [...ones].sort() };
}
const PAIR = { a: 'ae', b: 'bf', c: 'cg', d: 'dh' };
/** What the larger board tells the smaller one: a quarter with a thing in it, or with both its parts empty. */
function carry({ zeros, ones }) {
  const quarter = (c) => Object.keys(PAIR).find((k) => PAIR[k].includes(c));
  return {
    zeros: Object.keys(PAIR).filter((k) => [...PAIR[k]].every((c) => zeros.includes(c))).join(''),
    ones: [...new Set(ones.map((m) => [...new Set([...m].map(quarter))]).filter((k) => k.length === 1).map((k) => k[0]))].sort(),
  };
}
const TERMS = { x: ['x', "x'"], y: ['y', "y'"], m: ['m', "m'"] };
const phrase = (q, s, p) => `${q} ${print(s)} are ${print(p)}`;
/** Everything that a smaller board says of x and y, the strongest things only. */
function reading({ zeros, ones }) {
  const empty = (terms) => compartment('b', terms).every((c) => zeros.includes(c));
  const seen = (terms) => ones.some((m) => [...m].every((c) => compartment('b', terms).includes(c)));
  const all = [];
  for (const [s, p] of [['x', 'y'], ['y', 'x']]) for (const S of TERMS[s]) for (const P of TERMS[p]) if (empty([S, flip(P)]) && seen([S, P])) all.push(['All', S, P]);
  const out = [...all];
  for (const S of TERMS.x) for (const P of TERMS.y) {
    if (empty([S, P]) && !all.some(([, s, p]) => (s === S && p === flip(P)) || (s === P && p === flip(S)))) out.push(['No', S, P]);
    if (seen([S, P]) && !all.some(([, s, p]) => (s === S && p === P) || (s === P && p === S))) out.push(['Some', S, P]);
  }
  return out;
}
const listed = (words, and = 'and') => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} ${and} ${words[words.length - 1]}`);

// ---- Letters in the drawing: every letter of a formula leans, a sign or a figure does not. ----

const lean = (s) => esc(print(s)).replace(/[a-z]′?/g, (q) => `<tspan font-style="italic">${q}</tspan>`);
/** Words with formulæ between asterisks. */
const mixed = (s) => s.split('*').map((q, k) => (k % 2 ? lean(q) : esc(q))).join('');
const low = (n) => `<tspan font-size="0.7em" dy="0.24em">${n}</tspan><tspan dy="-0.17em">​</tspan>`;
/** A nullity in subscripts: the terms, with a little 1 after the one that is said to exist. */
const nullity = (terms, exists = []) => {
  const order = [...terms].sort((p, q) => exists.includes(q) - exists.includes(p));
  return order.map((q) => `${lean(q)}${exists.includes(q) ? low(1) : ''}`).join('') + low(0);
};
const entity = (terms) => `${terms.map(lean).join('')}${low(1)}`;
