// ---- A Sorites by the method of underscoring: the reader takes the Premisses in any order that works. ----

const setOf = (s) => SETS[Math.round(Number(s.set)) - 1] ?? SETS[0];
const factor = (f) => f.split(' ').map((q) => ({ term: q.replace('!', ''), exists: q.endsWith('!') }));
const FACTORS = SETS.map((q) => q.f.map(factor));
const factorsOf = (s) => FACTORS[SETS.indexOf(setOf(s))];
const BASE = 11;
/** The order the reader has taken so far, kept in one number: a digit from 1 to 10 for each Premiss. */
function digits(n) {
  const out = [];
  for (let v = Math.round(n); v > 0; v = Math.floor(v / BASE)) out.push((v % BASE) - 1);
  return out;
}
const packed = (order) => order.reduceRight((v, k) => v * BASE + k + 1, 0);
/**
 * Works the line. A Premiss can follow when one of its letters is in the line, not yet cancelled, with the other sign: there it is
 * underscored once, and here twice. What does not follow is left out, so any number gives a line that is right.
 */
function lineOf(s) {
  const all = factorsOf(s);
  const taken = [];
  let open = [];
  for (const k of digits(s.order)) {
    if (!all[k] || taken.some((q) => q.k === k)) break;
    const terms = all[k].map((q) => ({ ...q, scores: 0 }));
    if (taken.length) {
      const meets = terms.map((q) => open.find((v) => v.term === flip(q.term)));
      const i = meets.findIndex(Boolean);
      if (i < 0) break;
      meets[i].scores = 1;
      terms[i].scores = 2;
      open = open.filter((v) => v !== meets[i]);
      open.push(...terms.filter((_, j) => j !== i));
    } else open = [...terms];
    taken.push({ k, terms });
  }
  return { taken, open, done: taken.length === all.length };
}
const canFollow = (s, k) => { const l = lineOf(s); return !l.taken.some((q) => q.k === k) && (l.taken.length === 0 || factorsOf(s)[k].some((q) => l.open.some((v) => v.term === flip(q.term)))); };
const orderOf = (s) => lineOf(s).taken.map((q) => q.k);
const put = (s, k) => ({ order: packed([...orderOf(s), k]), missed: 0 });
const nextFor = (s) => factorsOf(s).findIndex((_, k) => canFollow(s, k));
const LOWS = { 0: '₀', 1: '₁' };
const inWords = (f) => `${[...f].sort((p, q) => q.exists - p.exists).map((q) => print(q.term) + (q.exists ? LOWS[1] : '')).join('')}${LOWS[0]}`;
const underscored = ({ term, scores }, x, y) => {
  const wide = 9.5 + (term.endsWith("'") ? 4 : 0) + (term[0] === 'm' ? 4 : 0);
  const rule = (k) => line(x + 0.5, y + 5 + k * 3.4, x + 9, y + 5 + k * 3.4, { 'stroke-width': 1.2 });
  return [text(x, y, lean(term), { 'font-family': SERIF, 'font-size': 18 }) + (scores ? rule(0) : '') + (scores > 1 ? rule(1) : ''), wide];
};
const FIGURE = {
  about: 'The sixty Soriteses of the book. The reader joins the Premisses one by one, and the letters that cancel are underscored as he did.',
  size: [360, 146],
  minHeightPx: 560,
  fits: true,
  defaults: { set: '1', order: 0, missed: 0 },
  parameters: { set: { type: 'enum', values: SETS.map((_, i) => String(i + 1)), default: '1' }, order: { type: 'number', min: 0, max: BASE ** 10, default: 0, step: 1 }, missed: { type: 'number', min: 0, max: 10, default: 0, step: 1 } },
  text: { en: {
    title: 'The sixty Soriteses of § 9', set: 'Sorites', name: (q, i) => `No. ${i + 1}: ${q.p.length} Premisses about ${q.u}`,
    line: 'The line so far', start: 'Take any Premiss to begin the line.', left: 'Not cancelled', ends: 'The Conclusion',
    back: 'Take the last one back', next: 'Take one for me', clear: 'Start again',
  } },
  draw(s, t) {
    const l = lineOf(s);
    const out = [text(0, 15, esc(t.line), { 'font-size': 15, fill: QUIET })];
    let [x, y] = [0, 42];
    l.taken.forEach(({ terms }, i) => {
      if (x > 312) { x = 0; y += 32; }
      if (i) { out.push(text(x, y, '†', { 'font-family': SERIF, 'font-size': 16, fill: QUIET })); x += 13; }
      for (const q of terms) { const [drawn, wide] = underscored(q, x, y); out.push(drawn); x += wide + 1.5; }
      x += 4;
    });
    if (!l.taken.length) out.push(text(0, 42, esc(t.start), { 'font-size': 16 }));
    else {
      const top0 = 104;
      const exists = l.open.filter((q) => q.exists).map((q) => q.term);
      out.push(text(0, top0, esc(l.done ? t.ends : t.left), { 'font-size': 15, fill: QUIET }));
      const show = l.done ? nullity(l.open.map((q) => q.term), exists) : l.open.map((q) => lean(q.term)).join('<tspan dx="8">​</tspan>');
      out.push(text(0, top0 + 24, `${l.done ? '¶ ' : ''}${show}`, { 'font-family': SERIF, 'font-size': 20 }));
    }
    return out.join('');
  },
  says: true,
  say(s, t) {
    const l = lineOf(s);
    const set = setOf(s);
    if (s.missed && set.p[s.missed - 1]) return `Premiss ${s.missed} cannot follow yet: neither of its letters is in the line with the other sign.`;
    if (!l.taken.length) return t.start;
    if (l.done) return `All the Premisses are used. ${set.c}`;
    const last = l.taken[l.taken.length - 1].terms.find((q) => q.scores === 2);
    return `${last ? `${print(last.term)} cancels ${print(flip(last.term))}. ` : ''}${l.taken.length} of ${set.p.length} Premisses used. Look for one with ${listed(l.open.filter((v) => factorsOf(s).some((f, k) => canFollow(s, k) && f.some((q) => q.term === flip(v.term)))).map((q) => print(flip(q.term))), 'or')}.`;
  },
  rows: (s) => setOf(s).p.map((q, k) => ({ Premiss: q, 'In letters': inWords(factorsOf(s)[k]), Taken: String((orderOf(s).indexOf(k) + 1) || '') })),
  controls: [
    { type: 'select', key: 'set', label: (t) => t.set, options: (t) => SETS.map((q, i) => [String(i + 1), t.name(q, i)]), also: () => ({ order: 0, missed: 0 }) },
    { type: 'list', items: (t, s) => { const taken = orderOf(s); return setOf(s).p.map((q, k) => ({ words: `(${k + 1}) ${q}  ${inWords(factorsOf(s)[k])}`, taken: taken.includes(k) })); }, to: (s, k) => (orderOf(s).includes(k) ? null : canFollow(s, k) ? put(s, k) : { missed: k + 1 }) },
    { type: 'act', label: (t) => t.next, to: (s) => { const k = nextFor(s); return k < 0 ? null : put(s, k); } },
    { type: 'act', label: (t) => t.back, to: (s) => { const o = orderOf(s); return o.length ? { order: packed(o.slice(0, -1)), missed: 0 } : null; } },
    { type: 'act', label: (t) => t.clear, to: (s) => (s.order > 0 ? { order: 0, missed: 0 } : null) },
    { type: 'note', text: (t, s) => `${setOf(s).d.map(([a, w]) => `${a} = ${w}`).join('; ')}.` },
  ],
  summary: { en: 'A list of Premisses in words and in letters, and a line. Each Premiss joins the line when one of its letters is there with the other sign; the two letters are underscored and cancel. When all are used, two letters are left, and they are the Conclusion.', 'es-MX': 'Una lista de premisas en palabras y en letras, y una línea. Cada premisa entra en la línea cuando una de sus letras ya está ahí con el signo contrario; las dos letras se subrayan y se cancelan. Usadas todas, quedan dos letras, que son la conclusión.' },
  plates: [
    { id: 'the-crocodile', params: { set: '1', order: packed([0, 2, 1]) }, label: { en: 'Three Premisses about babies and crocodiles in one line. The letters d and c are cancelled; what is left says that babies cannot manage crocodiles.', 'es-MX': 'Tres premisas sobre bebés y cocodrilos en una línea. Las letras d y c se cancelan; lo que queda dice que los bebés no pueden manejar cocodrilos.' } },
    { id: 'the-gorilla', params: { set: '40', order: packed([0]) }, label: { en: 'The Sorites of the kitten and the gorilla, with its first Premiss in the line.', 'es-MX': 'El sorites del gatito y el gorila, con su primera premisa en la línea.' } },
  ],
};
