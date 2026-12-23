// Two Premisses about x and m and about y and m, marked on the board of eight cells, and carried to the board of four.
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

  // ---- Two Premisses on the larger board, and what they say on the smaller one. ----

  const FORMS = (letter) => {
    const out = {};
    const add = (Q, s, p) => { out[`${Q.toLowerCase()}-${s}-${p}`] = [Q, s, p]; };
    for (const s of TERMS[letter]) for (const p of TERMS.m) add('All', s, p);
    for (const s of TERMS.m) for (const p of TERMS[letter]) add('All', s, p);
    for (const Q of ['No', 'Some']) for (const s of TERMS[letter]) for (const p of TERMS.m) add(Q, s, p);
    return out;
  };
  const [FIRST, SECOND] = [FORMS('x'), FORMS('y')];
  /** Examples of the book, in its own words. The first two letters of each are the forms of its Premisses. */
  const TALES = {
    serpent: { name: 'the sea-serpent', p: 'all-x-m', q: "no-y'-m", words: ['That story of yours, about your once meeting the sea-serpent, always sets me off yawning;', 'I never yawn, unless when I’m listening to something totally devoid of interest.'], ends: 'That story of yours, about your once meeting the sea-serpent, is totally devoid of interest.', m: 'making me yawn', x: 'that story of yours', y: 'devoid of interest' },
    lions: { name: 'lions and coffee', p: 'all-m-x', q: "some-y'-m", words: ['All lions are fierce;', 'Some lions do not drink coffee.'], ends: 'Some fierce creatures do not drink coffee.', m: 'lions', x: 'fierce', y: 'creatures that drink coffee' },
    pigs: { name: 'pigs and barley-water', p: 'all-x-m', q: 'no-y-m', words: ['All pigs are fat;', 'Nothing that is fed on barley-water is fat.'], ends: 'Pigs are not fed on barley-water.', m: 'fat', x: 'pigs', y: 'fed on barley-water' },
    misers: { name: 'thin misers', p: 'no-x-m', q: 'some-y-m', words: ['No old misers are cheerful;', 'Some old misers are thin.'], ends: 'Some thin persons are not cheerful.', m: 'old misers', x: 'cheerful', y: 'thin' },
    rabbits: { name: 'greedy rabbits', p: "all-m'-x", q: "no-y-m'", words: ['All rabbits, that are not greedy, are black;', 'No old rabbits are free from greediness.'], ends: 'Some black rabbits are not old.', m: 'greedy', x: 'black', y: 'old' },
    walking: { name: 'you and I', p: "all-m'-x", q: "all-y-m'", words: ['Those who are not old like walking;', 'You and I are young.'], ends: 'You and I like walking.', m: 'old', x: 'persons who like walking', y: 'you and I' },
    sugar: { name: 'sugar-plums', p: 'all-x-m', q: 'some-y-m', words: ['Sugar-plums are sweet;', 'Some sweet things are liked by children.'], ends: null, m: 'sweet', x: 'sugar-plums', y: 'liked by children' },
    business: { name: 'your business', p: 'no-x-m', q: "all-y-m'", words: ['I never neglect important business;', 'Your business is unimportant.'], ends: null, m: 'important', x: 'neglected by me', y: 'your' },
  };
  const inSigns = ([Q, s, p]) => (Q === 'Some' ? entity([s, p]) : Q === 'No' ? nullity([s, p]) : nullity([s, flip(p)], [s]));
  /** Which of his Figures the two are, or which Fallacy. */
  function figureOf(p, q) {
    const middle = ([Q, s, t]) => (s[0] === 'm' ? s : Q === 'All' ? flip(t) : t);
    const [zero, one] = [[p, q].filter(([Q]) => Q !== 'Some'), [p, q].filter(([Q]) => Q === 'Some')];
    const like = middle(p) === middle(q);
    if (one.length === 2) return 'No Conclusion: two Entities.';
    if (one.length === 1) return like ? 'Fig. II' : 'No Conclusion: Unlike Eliminands with an Entity-Premiss.';
    const exists = zero.some(([Q, s]) => Q === 'All' && s[0] === 'm');
    if (like) return exists ? 'Fig. III' : 'No Conclusion: Like Eliminands not asserted to exist.';
    return `Fig. I${['', ' (α)', ' (β)'][zero.filter(([Q, s]) => Q === 'All' && s[0] !== 'm').length]}`;
  }
  function work(s) {
    const [p, q] = [FIRST[s.first], SECOND[s.second]];
    const [P, S] = [says(...p), says(...q)];
    const zeros = marksFor('t', [{ none: [...P.none, ...S.none], some: [] }]).zeros;
    const marks = marksFor('t', [P, S]);
    const small = marks ? carry(marks) : null;
    return { p, q, zeros, marks, small, ends: small ? reading(small) : [], figure: figureOf(p, q) };
  }
  const FIGURE = {
    about: 'Two Premisses about x and m and about y and m, marked on the board of eight cells, and carried to the board of four.',
    size: [360, 300],
    minHeightPx: 640,
    fits: true,
    defaults: { tale: 'serpent', first: TALES.serpent.p, second: TALES.serpent.q, step: 0 },
    parameters: {
      tale: { type: 'enum', values: [...Object.keys(TALES), 'letters'], default: 'serpent' },
      first: { type: 'enum', values: Object.keys(FIRST), default: TALES.serpent.p },
      second: { type: 'enum', values: Object.keys(SECOND), default: TALES.serpent.q },
      step: { type: 'number', min: 0, max: 4, default: 0, step: 1 },
    },
    text: { en: {
      title: 'Two Premisses on the larger board', tale: 'Example', letters: 'only letters', first: 'First Premiss', second: 'Second Premiss', larger: 'Larger', smaller: 'Smaller',
      steps: { back: 'Back', next: 'Next', again: 'Start again', run: 'Play', stop: 'Stop', count: (n, last) => `${n} of ${last}` },
      none: 'No Conclusion.', said: ['The board is empty. Which cells do the Premisses make empty, and which do they fill?', 'First the ‘O’s.', 'Then the ‘I’s.', 'Now the smaller Diagram.', 'The Conclusion.'],
    } },
    draw(s, t) {
      const w = work(s);
      const step = Math.round(s.step);
      const out = [];
      [w.p, w.q].forEach((q, i) => {
        const y = 17 + i * 25;
        out.push(text(0, y, `${esc(q[0])} ${lean(q[1])} are ${lean(q[2])}`, { 'font-family': SERIF, 'font-size': 17 }));
        out.push(text(360, y, inSigns(q), { 'font-family': SERIF, 'font-size': 17, 'text-anchor': 'end' }));
      });
      const [big, little] = [[1, 58, 204], [245, 148, 114]];
      out.push(board('t', ...big, step === 0 ? {} : step === 1 ? { zeros: w.zeros } : w.marks ?? { zeros: w.zeros }));
      out.push(text(little[0], little[1] - 9, esc(t.smaller), { 'font-size': 15, fill: QUIET }));
      out.push(board('b', ...little, { size: 11, ...(step > 2 && w.small ? w.small : {}) }));
      if (step > 3) {
        const signs = w.ends.map(([q, a, b]) => inSigns([q, a, b])).join(' † ');
        out.push(text(0, 288, `${inSigns(w.p)} † ${inSigns(w.q)} ¶ ${w.ends.length ? signs : '<tspan>nothing</tspan>'}`, { 'font-family': SERIF, 'font-size': 17 }));
      }
      return out.join('');
    },
    says: true,
    say(s, t) {
      const w = work(s);
      const step = Math.round(s.step);
      const cells = (kind, q) => listed([...q].map((c) => nameOf(kind, c)));
      const spot = (kind, m) => (m.length === 1 ? nameOf(kind, m) : `the line between ${nameOf(kind, m[0])} and ${nameOf(kind, m[1])}`);
      if (step === 0) return t.said[0];
      if (step === 1) return w.zeros ? `${t.said[1]} The Premisses empty ${cells('t', w.zeros)}.` : `${t.said[1]} These Premisses empty no Cell.`;
      if (!w.marks) return 'These two Premisses contradict each other.';
      if (step === 2) return w.marks.ones.length ? `${t.said[2]} Something is in ${listed(w.marks.ones.map((m) => spot('t', m)))}.` : `${t.said[2]} These Premisses fill no Cell.`;
      if (step === 3) {
        const parts = [w.small.zeros ? `${cells('b', w.small.zeros)} ${w.small.zeros.length > 1 ? 'are' : 'is'} empty` : '', w.small.ones.length ? `something is in ${listed(w.small.ones.map((m) => nameOf('b', m)))}` : ''].filter(Boolean);
        return `${t.said[3]} ${parts.length ? `${listed(parts)[0].toUpperCase()}${listed(parts).slice(1)}.` : 'No quarter is wholly empty, and nothing is sure to be in one: it stays blank.'}`;
      }
      const tale = TALES[s.tale];
      return w.ends.length ? `${t.said[4]} ${listed(w.ends.map(([q, a, b]) => phrase(q, a, b)))} (${w.figure}).${tale?.ends ? ` ${tale.ends}` : ''}` : w.figure;
    },
    rows(s) {
      const w = work(s);
      const done = w.marks ?? { zeros: w.zeros, ones: [] };
      return Object.keys(LARGE).map((c) => ({ Cell: nameOf('t', c), Mark: done.zeros.includes(c) ? 'O' : done.ones.includes(c) ? 'I' : done.ones.some((m) => m.includes(c)) ? 'I on its line' : '' }));
    },
    controls: [
      { type: 'steps', key: 'step', max: 4, everyMs: 1900, words: (t) => t.steps },
      { type: 'note', text: (t, s) => `“${TALES[s.tale].words.join(' ')}”`, when: (s) => s.tale !== 'letters' },
      { type: 'select', key: 'tale', label: (t) => t.tale, options: (t) => [...Object.entries(TALES).map(([k, v]) => [k, v.name]), ['letters', t.letters]], also: (k) => ({ step: 0, ...(TALES[k] ? { first: TALES[k].p, second: TALES[k].q } : {}) }) },
      { type: 'select', key: 'first', label: (t) => t.first, options: () => Object.entries(FIRST).map(([k, v]) => [k, phrase(...v)]), also: () => ({ tale: 'letters', step: 0 }) },
      { type: 'select', key: 'second', label: (t) => t.second, options: () => Object.entries(SECOND).map(([k, v]) => [k, phrase(...v)]), also: () => ({ tale: 'letters', step: 0 }) },
      { type: 'note', text: (t, s) => { const q = TALES[s.tale]; return `m = ${q.m}; x = ${q.x}; y = ${q.y}.`; }, when: (s) => s.tale !== 'letters' },
    ],
    summary: { en: 'A square board of eight cells and a smaller one of four. Two Premisses put marks on the larger: an O in each cell they empty, an I where they say something is. What the marks say of x and y alone goes to the smaller board and is the Conclusion.', 'es-MX': 'Un tablero cuadrado de ocho celdas y otro menor de cuatro. Dos premisas ponen marcas en el mayor: una O en cada celda que vacían, una I donde dicen que hay algo. Lo que las marcas dicen sólo de x e y pasa al tablero menor y es la conclusión.' },
    plates: [
      { id: 'the-empty-board', params: { tale: 'serpent', step: 0 }, label: { en: 'Two Premisses about a story, and the two Diagrams with no marks.', 'es-MX': 'Dos premisas sobre un cuento y los dos diagramas sin marcas.' } },
      { id: 'the-empty-cells', params: { tale: 'serpent', step: 1 }, label: { en: 'The two outer Cells of the North Half, and the two inner Cells of the East Half, each have an O.', 'es-MX': 'Las dos celdas exteriores de la mitad norte y las dos interiores de la mitad este llevan una O.' } },
      { id: 'the-full-cell', params: { tale: 'serpent', step: 2 }, label: { en: 'An I stands in the inner North-West Cell, the only one of the inner North Half that is still free.', 'es-MX': 'Hay una I en la celda interior noroeste, la única de la mitad norte interior que sigue libre.' } },
      { id: 'the-smaller-board', params: { tale: 'serpent', step: 3 }, label: { en: 'On the smaller Diagram the North-West Cell has an I and the North-East an O.', 'es-MX': 'En el diagrama menor la celda noroeste lleva una I y la noreste una O.' } },
      { id: 'the-conclusion', params: { tale: 'serpent', step: 4 }, label: { en: 'The Conclusion under both Diagrams: that story is totally devoid of interest.', 'es-MX': 'La conclusión bajo los dos diagramas: ese cuento carece por completo de interés.' } },
    ],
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
