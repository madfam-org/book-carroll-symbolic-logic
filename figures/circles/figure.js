// The circles and ellipses of Euler and Venn that the Appendix compares with the boards. They are shown small, among the words.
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
