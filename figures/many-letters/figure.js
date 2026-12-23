// The boards that Lewis Carroll drew for four, five, six, seven and eight letters. The reader takes a cell and sees which class it holds.
// No dependency: the figure's folder is all it needs. Made from its source by the edition's figure kit.
(() => {
  'use strict';

  // ---- Drawing: each function returns a piece of SVG, as text. The live figure and its still plates use the same ones. ----

  const SANS = "Seravek, 'Gill Sans Nova', Ubuntu, Calibri, 'DejaVu Sans', sans-serif";
  const SERIF = "Charter, 'Bitstream Charter', 'Sitka Text', Cambria, 'Iowan Old Style', Georgia, serif";
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const at = (v) => String(Math.round(v * 100) / 100);
  const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== false).map(([k, v]) => ` ${k}="${esc(typeof v === 'number' ? at(v) : v)}"`).join('');
  const tag = (name, o, inside) => `<${name}${attrs(o)}${inside === undefined ? ' /' : ''}>${inside === undefined ? '' : `${inside}</${name}>`}`;
  const line = (x1, y1, x2, y2, o = {}) => tag('line', { x1, y1, x2, y2, stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const circle = (cx, cy, r, o = {}) => tag('circle', { cx, cy, r, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const path = (d, o = {}) => tag('path', { d, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const poly = (points, o = {}) => path(`M ${points.map(([x, y]) => `${at(x)} ${at(y)}`).join(' L ')} Z`, o);
  /** `s` is marked-up text already: plain words go through `esc` first. */
  const text = (x, y, s, o = {}) => tag('text', { x, y, 'font-family': SANS, 'font-size': 14, fill: 'currentColor', ...o }, s);
  const QUIET = '#5d6470';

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

  // ---- The boards for four to eight letters. The two halves, the two oblongs, and then the same again inside each of the sixteen cells. ----

  const LETTERS = ['a', 'b', 'c', 'd', 'e', 'h', 'k', 'l'];
  const SIDE = 340;
  const EDGE = 26;
  const CORE = (SIDE - 2 * EDGE) / 4;
  const X0 = 10;
  const HALF = SIDE / 2;
  const has = (s, q) => s[q];
  /** Which of the sixteen cells: column and row, from the first four letters. */
  const cellAt = (s) => [has(s, 'b') ? (has(s, 'd') ? 1 : 0) : has(s, 'd') ? 2 : 3, has(s, 'a') ? (has(s, 'c') ? 1 : 0) : has(s, 'c') ? 2 : 3];
  const flipX = (on, pts) => (on ? pts.map(([x, y]) => [SIDE - x, y]) : pts);
  const flipY = (on, pts) => (on ? pts.map(([x, y]) => [x, SIDE - y]) : pts);
  /** The whole cell, for four letters. A corner cell takes the border too. */
  function whole(col, row) {
    const [right, down] = [col > 1, row > 1];
    const [i, j] = [right ? 3 - col : col, down ? 3 - row : row];
    const [m, n] = [EDGE, EDGE + CORE];
    const pts = i === 1 && j === 1 ? [[n, n], [HALF, n], [HALF, HALF], [n, HALF]]
      : i === 1 ? [[n, m], [HALF, m], [HALF, n], [n, n]]
        : j === 1 ? [[m, n], [n, n], [n, HALF], [m, HALF]]
          : [[0, 0], [HALF, 0], [HALF, m], [n, m], [n, n], [m, n], [m, HALF], [0, HALF]];
    return flipY(down, flipX(right, pts));
  }
  const coreOf = (col, row) => [EDGE + col * CORE, EDGE + row * CORE];
  const PAD = 7;
  const LAT = 9;
  /** The part of a cell that holds the class, when more letters divide it. */
  function part(s, n) {
    const [col, row] = cellAt(s);
    if (n === 4) return whole(col, row);
    const [x, y] = coreOf(col, row);
    const c = CORE;
    if (n === 5) return s.e ? [[x, y], [x + c, y], [x, y + c]] : [[x + c, y], [x + c, y + c], [x, y + c]];
    const turn = (pts) => pts.map(([u, v]) => [x + (s.h ? u : 1 - u) * c, y + (s.e ? v : 1 - v) * c]);
    if (n === 6) return turn([[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]]);
    const k = 0.25;
    if (n === 7) return turn(s.k ? [[k, k], [0.5, k], [0.5, 0.5], [k, 0.5]] : [[0, 0], [0.5, 0], [0.5, k], [k, k], [k, 0.5], [0, 0.5]]);
    // A lattice: k is its lying oblong and l its upright one.
    const [p, q] = [LAT / CORE, LAT / CORE + (1 - (2 * LAT) / CORE) / 4];
    return turn(s.k && s.l ? [[q, q], [0.5, q], [0.5, 0.5], [q, 0.5]] : s.l ? [[q, p], [0.5, p], [0.5, q], [q, q]] : s.k ? [[p, q], [q, q], [q, 0.5], [p, 0.5]] : [[0, 0], [0.5, 0], [0.5, p], [q, p], [q, q], [p, q], [p, 0.5], [0, 0.5]]);
  }
  const classOf = (s) => LETTERS.slice(0, s.letters).map((q) => (s[q] ? q : `${q}'`)).join('');
  /** The class whose cell a point of the drawing is in. */
  function classAt(px, py, n) {
    const [x, y] = [px - X0, py - X0];
    if (x < 0 || y < 0 || x > SIDE || y > SIDE) return null;
    const between = (v, from, to) => v >= from && v <= to;
    const [m, k] = [EDGE, EDGE + CORE];
    const s = { a: y < HALF, b: x < HALF, c: between(y, k, SIDE - k) && between(x, m, SIDE - m), d: between(x, k, SIDE - k) && between(y, m, SIDE - m) };
    const [cx, cy] = coreOf(...cellAt(s));
    const hold = (v) => Math.min(1, Math.max(0, v));
    const [u, v] = [hold((x - cx) / CORE), hold((y - cy) / CORE)];
    if (n === 5) s.e = u + v < 1;
    if (n > 5) Object.assign(s, { e: v < 0.5, h: u < 0.5 });
    if (n === 7) s.k = between(u, 0.25, 0.75) && between(v, 0.25, 0.75);
    if (n === 8) { const [p, q] = [LAT / CORE, LAT / CORE + (1 - (2 * LAT) / CORE) / 4]; Object.assign(s, { k: between(v, q, 1 - q) && between(u, p, 1 - p), l: between(u, q, 1 - q) && between(v, p, 1 - p) }); }
    return s;
  }
  const FIGURE = {
    about: 'The boards that Lewis Carroll drew for four, five, six, seven and eight letters. The reader takes a cell and sees which class it holds.',
    size: [360, 360],
    minHeightPx: 560,
    fits: true,
    defaults: { letters: 4, lit: true, a: true, b: true, c: false, d: false, e: true, h: true, k: true, l: true },
    parameters: { letters: { type: 'number', min: 4, max: 8, default: 4, step: 1 }, lit: { type: 'boolean', default: true }, ...Object.fromEntries(LETTERS.map((q) => [q, { type: 'boolean', default: !'cd'.includes(q) }])) },
    text: { en: { title: 'The boards for more letters', count: 'Letters', words: ['', '', '', '', 'four', 'five', 'six', 'seven', 'eight'], whole: 'Class', cells: 'Cells' } },
    draw(s) {
      const n = Math.round(s.letters);
      const g = (v) => X0 + v;
      const thick = n === 4 ? 2 : 3;
      const box = (x, y, w, h, width) => tag('rect', { x: g(x), y: g(y), width: w, height: h, fill: 'none', stroke: 'currentColor', 'stroke-width': width });
      const out = [];
      if (s.lit) out.push(poly(part(s, n).map(([x, y]) => [g(x), g(y)]), { fill: RED, stroke: 'none', 'fill-opacity': 0.75 }));
      out.push(box(0, 0, SIDE, SIDE, thick + 1), box(EDGE, EDGE + CORE, SIDE - 2 * EDGE, 2 * CORE, thick), box(EDGE + CORE, EDGE, 2 * CORE, SIDE - 2 * EDGE, thick));
      out.push(line(g(HALF), g(0), g(HALF), g(SIDE), { 'stroke-width': thick }), line(g(0), g(HALF), g(SIDE), g(HALF), { 'stroke-width': thick }));
      const fine = [];
      const l = (x1, y1, x2, y2) => fine.push(`M ${at(g(x1))} ${at(g(y1))} L ${at(g(x2))} ${at(g(y2))}`);
      for (let col = 0; col < 4; col += 1) for (let row = 0; row < 4; row += 1) {
        const [x, y] = coreOf(col, row);
        const c = CORE;
        const corner = col % 3 === 0 && row % 3 === 0;
        const reach = corner ? EDGE - PAD : -PAD;
        const [l0, r0, t0, b0] = [col === 0 && corner ? reach : -PAD, col === 3 && corner ? reach : -PAD, row === 0 && corner ? reach : -PAD, row === 3 && corner ? reach : -PAD];
        if (n === 5) l(x + PAD, y + c - PAD, x + c - PAD, y + PAD);
        if (n > 5) { l(x - l0, y + c / 2, x + c + r0, y + c / 2); l(x + c / 2, y - t0, x + c / 2, y + c + b0); }
        const sq = (u, v, w, h) => fine.push(`M ${at(g(x + u))} ${at(g(y + v))} h ${at(w)} v ${at(h)} h ${at(-w)} Z`);
        if (n === 7) sq(c / 4, c / 4, c / 2, c / 2);
        if (n === 8) { const q = (c - 2 * LAT) / 4; sq(LAT, LAT + q, 4 * q, 2 * q); sq(LAT + q, LAT, 2 * q, 4 * q); }
      }
      if (fine.length) out.push(path(fine.join(' '), { 'stroke-width': n === 8 ? 0.9 : 1.2 }));
      return out.join('');
    },
    says: true,
    say: (s, t) => `${t.words[s.letters][0].toUpperCase()}${t.words[s.letters].slice(1)} letters, ${2 ** s.letters} Cells.${s.lit ? ` The one in red holds the class ${print(classOf(s))}.` : ''}`,
    rows: (s, t) => [{ [t.count]: String(s.letters), [t.cells]: String(2 ** s.letters), [t.whole]: print(classOf(s)) }],
    controls: [
      { type: 'range', key: 'letters', min: 4, max: 8, label: (t, s) => `${t.count}: ${s.letters}` },
      ...LETTERS.map((q, i) => ({ type: 'check', key: q, label: () => q, when: (s) => i < s.letters })),
    ],
    wire({ drawing, state, go }) {
      drawing.style.cursor = 'pointer';
      drawing.addEventListener('click', (e) => {
        const m = drawing.getScreenCTM().inverse();
        const found = classAt(e.clientX * m.a + e.clientY * m.c + m.e, e.clientX * m.b + e.clientY * m.d + m.f, state.letters);
        if (found) go({ ...found, lit: true });
      });
    },
    summary: { en: 'A square cut into halves for a and b and by two oblongs for c and d: sixteen cells. For more letters each cell is cut again, by a slanting line, by a cross, by a cross with a small square, and by a copy of the whole.', 'es-MX': 'Un cuadrado partido en mitades para a y b y por dos rectángulos para c y d: dieciséis celdas. Con más letras cada celda se parte de nuevo: con una línea inclinada, con una cruz, con una cruz y un cuadrado pequeño, y con una copia del todo.' },
    plates: [4, 5, 6, 7, 8].map((n) => ({ id: `f${9 + n}`, params: { letters: n, lit: false }, label: { en: `The Diagram for ${['four', 'five', 'six', 'seven', 'eight'][n - 4]} letters, with ${2 ** n} Cells.`, 'es-MX': `El diagrama para ${['cuatro', 'cinco', 'seis', 'siete', 'ocho'][n - 4]} letras, con ${2 ** n} celdas.` } })),
  };

  // ---- The channel. The same shape as `acceptFigureChannel` in the figure kit, in plain JavaScript. ----

  function acceptFigureChannel(scope, handlers) {
    const listener = (event) => {
      const { data, source, ports } = event;
      if (source !== scope.parent || ports.length !== 1) return;
      if (data?.type !== 'nauta-press:figure-channel' || data.protocol !== 1) return;
      scope.removeEventListener('message', listener);
      const port = ports[0];
      const send = (method, params) => port.postMessage({ jsonrpc: '2.0', method, params });
      const channel = {
        resize: (params) => send('host:resize', params),
        stateChanged: (params) => send('figure:stateChanged', params),
        captureReady: (params) => send('figure:captureReady', params),
        navigateRef: (params) => send('host:navigateRef', params),
      };
      port.onmessage = ({ data: message }) => {
        if (message?.jsonrpc !== '2.0') return;
        if (message.method === 'figure:init') handlers.onInit(message.params, channel);
        else if (message.method === 'figure:setState') handlers.onSetState(message.params, channel);
      };
    };
    scope.addEventListener('message', listener);
  }

  // ---- What every figure of these editions shares: controls, steps, motion and the report to the page. ----

  const root = document.documentElement;
  const drawing = document.getElementById('drawing');
  const controls = document.getElementById('controls');
  // What the figure says of its state, in the reader's language. A plate serves every language, so it carries letters and no words.
  const said = document.createElement('p');
  said.id = 'said';
  if (FIGURE.says) drawing.after(said);
  const state = { ...FIGURE.defaults };
  let lang = root.lang in FIGURE.text ? root.lang : Object.keys(FIGURE.text)[0];
  let t = FIGURE.text[lang];
  let still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let capturing = false;
  let channel = null;
  let playing = 0;
  let frame = 0;
  const widgets = [];

  const top = (key) => (FIGURE.max?.[key] ? FIGURE.max[key](state) : Infinity);
  function settle() {
    for (const key of Object.keys(FIGURE.max ?? {})) state[key] = Math.min(state[key], top(key));
  }

  function draw(seen = state, phase = 1) {
    drawing.innerHTML = FIGURE.draw(seen, t, phase, FIGURE.from);
    drawing.setAttribute('aria-label', FIGURE.say(state, t));
    if (FIGURE.says) said.textContent = FIGURE.say(state, t);
  }

  function show() {
    draw();
    for (const w of widgets) w();
    if (FIGURE.fits) fit();
  }

  /** For a figure whose controls come and go: it asks the page for the height that its content takes. */
  function fit() {
    if (!channel) return;
    const [w, h] = FIGURE.size;
    drawing.style.maxHeight = `${Math.round(h * 1.3)}px`;
    delete root.dataset.tight;
    const parts = [...drawing.parentElement.children].filter((e) => e !== drawing);
    const tall = Math.ceil(Math.min((drawing.clientWidth * h) / w, h * 1.3) + parts.reduce((sum, e) => sum + e.offsetHeight, 0) + 8);
    if (Math.abs(tall - innerHeight) > 4) channel.resize({ heightPx: tall });
    // A page gives a figure its least height, except in a guide on a small screen: there the drawing and its steps come first.
    if (innerHeight < FIGURE.minHeightPx) root.dataset.tight = '';
  }

  function report(announce) {
    channel?.stateChanged({
      params: { ...state },
      tableRows: FIGURE.rows(state, t),
      ...(announce ? { liveAnnouncement: FIGURE.say(state, t) } : {}),
    });
  }

  /** Moves to a new state: at once, or drawing what lies between when the reader has not asked for stillness. */
  function go(changes, announce = true) {
    const before = { ...state };
    Object.assign(state, changes);
    settle();
    cancelAnimationFrame(frame);
    const glide = (FIGURE.glide ?? []).filter((k) => typeof state[k] === 'number' && before[k] !== state[k]);
    if (still || capturing || glide.length === 0) show();
    else {
      for (const w of widgets) w();
      const start = performance.now();
      const long = FIGURE.glideMs ?? 700;
      const tick = (now) => {
        // The first frame can carry a time from just before the start: a motion never goes back beyond where it began.
        const p = Math.min(1, Math.max(0, now - start) / long);
        const e = 1 - (1 - p) ** 3;
        const seen = { ...state };
        for (const k of glide) seen[k] = before[k] + (state[k] - before[k]) * e;
        draw(p < 1 ? seen : state, p);
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    report(announce);
  }

  function stop() {
    clearInterval(playing);
    playing = 0;
  }

  const el = (name, props = {}, ...inside) => {
    const e = Object.assign(document.createElement(name), props);
    e.append(...inside);
    return e;
  };

  const MAKE = {
    range(c) {
      const words = el('span');
      const input = el('input', { type: 'range', min: String(c.min), step: String(c.step ?? 1) });
      input.oninput = () => { stop(); cancelAnimationFrame(frame); state[c.key] = Number(input.value); settle(); show(); report(false); };
      input.onchange = () => report(true);
      widgets.push(() => {
        input.max = String(Math.min(c.max ?? Infinity, top(c.key)));
        input.value = String(state[c.key]);
        words.textContent = c.label(t, state);
        input.setAttribute('aria-valuetext', c.value ? c.value(t, state) : String(state[c.key]));
      });
      return el('label', { className: 'range' }, words, input);
    },
    select(c) {
      const words = el('span');
      const input = el('select');
      input.onchange = () => { stop(); go({ [c.key]: input.value, ...(typeof c.also === 'function' ? c.also(input.value) : c.also ?? {}) }); };
      widgets.push(() => {
        const list = c.options(t);
        if (input.options.length !== list.length || input.options[0].textContent !== list[0][1]) input.replaceChildren(...list.map(([value, label]) => el('option', { value }, label)));
        input.value = String(state[c.key]);
        words.textContent = c.label(t);
      });
      return el('label', {}, words, input);
    },
    check(c) {
      const words = el('span');
      const input = el('input', { type: 'checkbox' });
      input.onchange = () => { stop(); go({ [c.key]: input.checked }); };
      widgets.push(() => { input.checked = state[c.key]; words.textContent = c.label(t); });
      return el('label', {}, input, words);
    },
    steps(c) {
      const back = el('button', { type: 'button' });
      const next = el('button', { type: 'button' });
      const run = el('button', { type: 'button' });
      const count = el('span', { className: 'count' });
      const last = () => Math.min(c.max ?? Infinity, top(c.key));
      back.onclick = () => { stop(); if (state[c.key] > 0) go({ [c.key]: Math.ceil(state[c.key]) - 1 }); };
      next.onclick = () => { stop(); go({ [c.key]: state[c.key] >= last() ? 0 : Math.floor(state[c.key]) + 1 }); };
      run.onclick = () => {
        if (playing) { stop(); show(); report(true); return; }
        const forward = () => {
          if (state[c.key] >= last()) { stop(); show(); report(true); return; }
          go({ [c.key]: Math.floor(state[c.key]) + 1 }, false);
        };
        if (state[c.key] >= last()) go({ [c.key]: 0 }, false);
        playing = setInterval(forward, c.everyMs ?? 1100);
        forward();
      };
      widgets.push(() => {
        back.textContent = c.words(t).back;
        next.textContent = state[c.key] >= last() ? c.words(t).again : c.words(t).next;
        run.textContent = playing ? c.words(t).stop : c.words(t).run;
        back.setAttribute('aria-disabled', String(state[c.key] <= 0));
        run.hidden = still;
        count.textContent = c.words(t).count(state[c.key], last());
      });
      return el('div', { className: 'steps' }, back, next, run, count);
    },
    list(c) {
      const box = el('ol', { className: 'list' });
      widgets.push(() => {
        const items = c.items(t, state);
        while (box.children.length > items.length) box.lastChild.remove();
        items.forEach((item, i) => {
          if (!box.children[i]) {
            const b = el('button', { type: 'button' });
            b.onclick = () => { stop(); const to = c.to(state, i); if (to) go(to); };
            box.append(el('li', {}, b));
          }
          const b = box.children[i].firstChild;
          b.textContent = item.words;
          b.setAttribute('aria-pressed', String(item.taken));
        });
      });
      return box;
    },
    note(c) {
      const words = el('p', { className: 'note' });
      widgets.push(() => { words.textContent = c.when && !c.when(state) ? '' : c.text(t, state); });
      return words;
    },
    act(c) {
      const b = el('button', { type: 'button' });
      b.onclick = () => { stop(); const to = c.to(state); if (to) go(to); };
      widgets.push(() => { b.textContent = c.label(t, state); b.setAttribute('aria-disabled', String(!c.to(state))); });
      return b;
    },
    goto(c) {
      const b = el('button', { type: 'button' });
      b.onclick = () => { const to = c.to(state); if (to) channel?.navigateRef({ targetNodeId: to }); };
      widgets.push(() => { b.hidden = !channel || !c.to(state); b.textContent = c.label(t, state); });
      return b;
    },
  };

  function write() {
    document.title = t.title;
    root.lang = lang;
  }

  controls.append(...FIGURE.controls.map((c) => {
    const made = MAKE[c.type](c);
    if (c.when) widgets.push(() => { made.hidden = !c.when(state); });
    return made;
  }));
  FIGURE.wire?.({ drawing, state, go, stop, show, report: () => report(true), still: () => still });
  write();
  show();

  acceptFigureChannel(window, {
    onInit(params, opened) {
      channel = opened;
      if (params.locale in FIGURE.text) lang = params.locale;
      t = FIGURE.text[lang];
      capturing = params.mode === 'capture';
      still = still || params.reducedMotion === true;
      root.dataset.theme = params.theme;
      Object.assign(state, params.initialParams);
      settle();
      write();
      show();
      if (FIGURE.fits) { fit(); addEventListener('resize', fit); }
      else channel.resize({ heightPx: document.querySelector('main').scrollHeight });
      report(false);
    },
    onSetState(params) {
      stop();
      go(params.params, !capturing);
      if (capturing && params.stepId) channel.captureReady({ plateId: params.stepId, svgMarkup: new XMLSerializer().serializeToString(drawing) });
    },
  });

})();
