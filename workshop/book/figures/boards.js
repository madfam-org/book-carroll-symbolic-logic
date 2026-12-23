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
