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
