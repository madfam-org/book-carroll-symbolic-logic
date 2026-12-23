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
