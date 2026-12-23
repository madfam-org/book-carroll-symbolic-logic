// The boards of the book, each with the marks of one place in it. They are shown small, among the words.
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

  const IDS = ["b-empty", "b-i-a", "b-i-b", "b-i-c", "b-i-d", "b-o-a", "b-o-a-i-b", "b-o-a-i-b-c", "b-o-a-i-c", "b-o-b", "b-o-b-i-a", "b-o-b-i-a-d", "b-o-c", "b-o-c-i-a", "b-o-d", "b-o-d-i-b", "bc-i-a", "bc-i-a-b", "bc-i-a-c", "bc-i-ab", "bc-i-ac", "bc-i-b", "bc-i-b-d", "bc-i-bd", "bc-i-c", "bc-i-c-d", "bc-i-cd", "bc-i-d", "bc-o-a", "bc-o-a-i-b", "bc-o-a-i-c", "bc-o-ab", "bc-o-ac", "bc-o-b", "bc-o-b-i-a", "bc-o-b-i-d", "bc-o-bd", "bc-o-c", "bc-o-c-i-a", "bc-o-c-i-d", "bc-o-cd", "bc-o-d", "bc-o-d-i-b", "bc-o-d-i-c", "br-o-b-i-a", "t-empty", "t-i-ac-ef", "t-i-ef", "t-i-ef-eg", "t-o-ab", "t-o-ab-i-c", "t-o-ab-i-d", "t-o-ab-i-ef-eg", "t-o-abc-i-d", "t-o-abc-i-ef", "t-o-abd-i-c", "t-o-abd-i-c-ef", "t-o-abdg-i-ef", "t-o-abdh-i-c", "t-o-abeg-i-c", "t-o-abeg-i-c-f", "t-o-abeg-i-f", "t-o-abeg-i-fh", "t-o-abfh", "t-o-abfh-i-cd", "t-o-abfh-i-d-e", "t-o-abfh-i-e", "t-o-abfh-i-eg", "t-o-ac-i-b-eg", "t-o-ac-i-d", "t-o-ac-i-d-eg", "t-o-ac-i-ef", "t-o-acd-i-b", "t-o-acd-i-eg", "t-o-acef", "t-o-acef-i-b-g", "t-o-acef-i-g", "t-o-acfh-i-b", "t-o-acfh-i-bd", "t-o-acfh-i-e", "t-o-acgh", "t-o-acgh-i-bd-ef", "t-o-acgh-i-e", "t-o-acgh-i-ef", "t-o-bcd-i-a", "t-o-bcd-i-fh", "t-o-bd-i-a", "t-o-bd-i-a-fh", "t-o-bd-i-c-fh", "t-o-bd-i-ef-fh", "t-o-bd-i-gh", "t-o-bdef-i-h", "t-o-bdgh-i-ac", "t-o-bdgh-i-c-f", "t-o-bdgh-i-ef", "t-o-cd", "t-o-cdeg", "t-o-cdeg-i-a", "t-o-cdeg-i-h", "t-o-cdfh", "t-o-cdfh-i-b", "t-o-cdfh-i-eg", "t-o-cdfh-i-g", "t-o-cdg-i-a", "t-o-ceg-i-a-h", "t-o-ef-i-ab-ac", "t-o-ef-i-ab-bd", "t-o-ef-i-ac", "t-o-ef-i-ac-gh", "t-o-ef-i-bd", "t-o-ef-i-g", "t-o-ef-i-h", "t-o-efg", "t-o-efg-i-ab", "t-o-efg-i-ab-ac", "t-o-efg-i-ac", "t-o-efg-i-h", "t-o-efh-i-bd", "t-o-eg", "t-o-eg-i-ac-f", "t-o-eg-i-cd", "t-o-eg-i-f", "t-o-eg-i-h", "t-o-egh", "t-o-egh-i-ac", "t-o-fgh", "t-o-fgh-i-cd", "t-o-fgh-i-e", "t-o-fh-i-ab-eg", "t-o-fh-i-bd-cd", "t-o-fh-i-cd", "t-o-fh-i-e", "t-o-gh", "t-o-gh-i-ac-ef", "t-o-gh-i-e", "t-o-gh-i-e-ef", "t-o-gh-i-f", "tc-i-ab", "tc-i-ac", "tc-i-bd", "tc-i-cd", "tc-i-ef", "tc-i-eg", "tc-i-fh", "tc-i-gh", "tc-o-ab", "tc-o-ab-i-cd", "tc-o-ab-i-ef", "tc-o-ac", "tc-o-ac-i-bd", "tc-o-ac-i-eg", "tc-o-bd", "tc-o-bd-i-ac", "tc-o-bd-i-fh", "tc-o-cd", "tc-o-cd-i-ab", "tc-o-cd-i-gh", "tc-o-ef", "tc-o-ef-i-ab", "tc-o-ef-i-gh", "tc-o-eg", "tc-o-eg-i-ac", "tc-o-eg-i-fh", "tc-o-fh", "tc-o-fh-i-bd", "tc-o-fh-i-eg", "tc-o-gh", "tc-o-gh-i-cd", "tc-o-gh-i-ef", "tr-o-ab-i-ef", "tr-o-abfh-i-e", "tr-o-fh"];

  const SPECIAL = {};
  const read = (id) => {
    const m = /^([tb])([cr]?)(?:-o-([a-h]+))?(?:-i-(.+))?$/.exec(id);
    return { kind: m[1], counters: m[2] !== '', zeros: m[3] ?? '', ones: m[4] ? m[4].split('-') : [] };
  };
  const place = (kind, m, or) => (m.length === 1 ? nameOf(kind, m) : `${nameOf(kind, m[0])} ${or} ${nameOf(kind, m[1])}`);
  const SAID = {
    en: { empty: 'empty', full: 'occupied', or: 'or', and: 'and', b: 'Smaller Diagram', t: 'Larger Diagram', bare: 'with no marks' },
    'es-MX': { empty: 'vacías', full: 'ocupadas', or: 'o', and: 'y', b: 'Diagrama menor', t: 'Diagrama mayor', bare: 'sin marcas' },
  };
  function label(id, lang = 'en') {
    const w = SAID[lang];
    const { kind, zeros, ones } = read(id);
    const parts = [];
    if (zeros) parts.push(`${w.empty}: ${listed([...zeros].map((c) => nameOf(kind, c)), w.and)}`);
    if (ones.length) parts.push(`${w.full}: ${listed(ones.map((m) => place(kind, m, w.or)), w.and)}`);
    return `${w[kind]}, ${parts.length ? parts.join('; ') : w.bare}.`;
  }
  const FIGURE = {
    about: 'The boards of the book, each with the marks of one place in it. They are shown small, among the words.',
    size: [200, 200],
    minHeightPx: 220,
    defaults: { board: 't-empty' },
    parameters: { board: { type: 'enum', values: [...IDS], default: 't-empty' } },
    text: { en: { title: 'The boards of the book' } },
    draw({ board: id }) {
      const s = read(id.replace('-empty', ''));
      return s.kind === 't' ? board('t', 10, 10, 180, s) : board('b', 45, 45, 110, { ...s, size: 11.2 });
    },
    say: ({ board: id }) => label(id.replace('-empty', '')),
    rows: ({ board: id }) => [{ 'What is marked': label(id.replace('-empty', '')) }],
    controls: [],
    summary: { en: 'Two square boards, one with four cells and one with eight. A cell that is empty carries an O and one that is occupied an I, or a grey and a red counter.', 'es-MX': 'Dos tableros cuadrados, uno de cuatro celdas y otro de ocho. La celda vacía lleva una O y la ocupada una I, o bien una ficha gris y una roja.' },
    plates: IDS.map((id) => ({ id, params: { board: id }, label: { en: label(id.replace('-empty', '')), 'es-MX': label(id.replace('-empty', ''), 'es-MX') } })),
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
