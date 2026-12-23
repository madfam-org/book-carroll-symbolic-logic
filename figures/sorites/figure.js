// The sixty Soriteses of the book. The reader joins the Premisses one by one, and the letters that cancel are underscored as he did.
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

  // The sixty sets of Premisses of § 9: the class of things, the letters, the Premisses in words and in letters («!» marks a term said to exist), the Conclusion.
  const SETS = [
    {"u": "persons", "d": [["a", "able to manage a crocodile"], ["b", "babies"], ["c", "despised"], ["d", "logical"]], "p": ["Babies are illogical;", "Nobody is despised who can manage a crocodile;", "Illogical persons are despised."], "f": ["b! d", "a c", "d'! c'"], "c": "Babies cannot manage crocodiles."},
    {"u": "things of mine", "d": [["a", "made of tin"], ["b", "my saucepans"], ["c", "useful"], ["d", "your presents"]], "p": ["My saucepans are the only things I have that are made of tin;", "I find all your presents very useful;", "None of my saucepans are of the slightest use."], "f": ["a! b'", "d! c'", "b c"], "c": "Your presents to me are not made of tin."},
    {"u": "my potatoes", "d": [["a", "boiled"], ["b", "eatable"], ["c", "in this dish"], ["d", "new"]], "p": ["No potatoes of mine, that are new, have been boiled;", "All my potatoes in this dish are fit to eat;", "No unboiled potatoes of mine are fit to eat."], "f": ["d a", "c! b'", "a' b"], "c": "All my potatoes in this dish are old ones."},
    {"u": "persons", "d": [["a", "in the kitchen"], ["b", "Jews"], ["c", "my servants"], ["d", "saying “shpoonj.”"]], "p": ["There are no Jews in the kitchen;", "No Gentiles say “shpoonj”;", "My servants are all in the kitchen."], "f": ["b a", "b' d", "c! a'"], "c": "My servants never say “shpoonj.”"},
    {"u": "creatures", "d": [["a", "ducks"], ["b", "my poultry"], ["c", "officers"], ["d", "willing to waltz"]], "p": ["No ducks waltz;", "No officers ever decline to waltz;", "All my poultry are ducks."], "f": ["a d", "c d'", "b! a'"], "c": "My poultry are not officers."},
    {"u": "persons", "d": [["a", "able to do Logic"], ["b", "fit to serve on a jury"], ["c", "sane"], ["d", "your sons"]], "p": ["Every one who is sane can do Logic;", "No lunatics are fit to serve on a jury;", "None of your sons can do Logic."], "f": ["c! a'", "c' b", "d a"], "c": "None of your sons are fit to serve on a jury."},
    {"u": "things of mine", "d": [["a", "cigars"], ["b", "in this box"], ["c", "pencils"], ["d", "sugar-plums"]], "p": ["There are no pencils of mine in this box;", "No sugar-plums of mine are cigars;", "The whole of my property, that is not in this box, consists of cigars."], "f": ["c b", "d a", "b'! a'"], "c": "No pencils of mine are sugar-plums."},
    {"u": "persons", "d": [["a", "always blundering"], ["b", "competent"], ["c", "experienced"], ["d", "Jenkins"]], "p": ["No experienced person is incompetent;", "Jenkins is always blundering;", "No competent person is always blundering."], "f": ["c b'", "d! a'", "b a"], "c": "Jenkins is inexperienced."},
    {"u": "things", "d": [["a", "comets"], ["b", "curly-tailed"], ["c", "terriers"], ["d", "wandering among the signs of the zodiac"]], "p": ["No terriers wander among the signs of the zodiac;", "Nothing, that does not wander among the signs of the zodiac, is a comet;", "Nothing but a terrier has a curly tail."], "f": ["c d", "d' a", "c' b"], "c": "No comet has a curly tail."},
    {"u": "creatures", "d": [["a", "able to read"], ["b", "hedge-hogs"], ["c", "taking in the Times"], ["d", "well-educated"]], "p": ["No one takes in the Times, unless he is well-educated;", "No hedge-hogs can read;", "Those who cannot read are not well-educated."], "f": ["d' c", "b a", "a'! d"], "c": "No hedge-hog takes in the Times."},
    {"u": "things", "d": [["a", "nice"], ["b", "puddings"], ["c", "this dish"], ["d", "wholesome"]], "p": ["All puddings are nice;", "This dish is a pudding;", "No nice things are wholesome."], "f": ["b! a'", "c! b'", "a d"], "c": "This dish is unwholesome."},
    {"u": "persons", "d": [["a", "able to remember the battle of Waterloo"], ["b", "my gardener"], ["c", "well worth listening to on military subjects"], ["d", "very old"]], "p": ["My gardener is well worth listening to on military subjects;", "No one can remember the battle of Waterloo, unless he is very old;", "Nobody is really worth listening to on military subjects, unless he can remember the battle of Waterloo."], "f": ["b! c'", "d' a", "a' c"], "c": "My gardener is very old."},
    {"u": "birds", "d": [["a", "humming-birds"], ["b", "large"], ["c", "living on honey"], ["d", "richly coloured"]], "p": ["All humming-birds are richly coloured;", "No large birds live on honey;", "Birds that do not live on honey are dull in colour."], "f": ["a! d'", "b c", "c'! d"], "c": "All humming-birds are small."},
    {"u": "persons", "d": [["a", "good hands at a bargain"], ["b", "hook-nosed"], ["c", "Jews"], ["d", "making money"]], "p": ["No Gentiles have hooked noses;", "A man who is a good hand at a bargain always makes money;", "No Jew is ever a bad hand at a bargain."], "f": ["c' b", "a! d'", "c a'"], "c": "No one with a hooked nose ever fails to make money."},
    {"u": "ducks in this village", "d": [["a", "belonging to Mrs. Bond"], ["b", "branded ‘B’"], ["c", "gray"], ["d", "wearing lace-collars"]], "p": ["All ducks in this village, that are branded ‘B,’ belong to Mrs. Bond;", "Ducks in this village never wear lace collars, unless they are branded ‘B’;", "Mrs. Bond has no gray ducks in this village."], "f": ["b! a'", "b'! d", "c a"], "c": "No gray ducks in this village wear lace collars."},
    {"u": "things in this cupboard", "d": [["a", "able to hold water"], ["b", "cracked"], ["c", "jugs"], ["d", "old"]], "p": ["All the old articles in this cupboard are cracked;", "No jug in this cupboard is new;", "Nothing in this cupboard, that is cracked, will hold water."], "f": ["d! b'", "c d'", "b a"], "c": "No jug in this cupboard will hold water."},
    {"u": "fruit", "d": [["a", "grown in the shade"], ["b", "ripe"], ["c", "these apples"], ["d", "wholesome"]], "p": ["All unripe fruit is unwholesome;", "All these apples are wholesome;", "No fruit, grown in the shade, is ripe."], "f": ["b'! d", "c! d'", "a b"], "c": "These apples were grown in the sun."},
    {"u": "puppies", "d": [["a", "caring to do worsted-work"], ["b", "grateful for the loan of a skipping-rope"], ["c", "lame"], ["d", "willing to lie still"]], "p": ["Puppies, that will not lie still, are always grateful for the loan of a skipping-rope;", "A lame puppy would not say “thank you” if you offered to lend it a skipping-rope.", "None but lame puppies ever care to do worsted-work."], "f": ["d'! b'", "c! b", "c' a"], "c": "Puppies, that will not lie still, never care to do worsted work."},
    {"u": "names", "d": [["a", "beginning with a vowel"], ["b", "in this list"], ["c", "melodious"], ["d", "suitable for the hero of a romance"]], "p": ["No name in this list is unsuitable for the hero of a romance;", "Names beginning with a vowel are always melodious;", "No name is suitable for the hero of a romance, if it begins with a consonant."], "f": ["b d'", "a! c'", "a' d"], "c": "No name in this list is unmelodious."},
    {"u": "M.P.’s", "d": [["a", "belonging to the House of Commons"], ["b", "having perfect self-command"], ["c", "one who may ride in a donkey-race"], ["d", "wearing a coronet"]], "p": ["All members of the House of Commons have perfect self-command;", "No M.P., who wears a coronet, should ride in a donkey-race;", "All members of the House of Lords wear coronets."], "f": ["a! b'", "d c", "a'! d'"], "c": "No M.P. should ride in a donkey-race, unless he has perfect self-command."},
    {"u": "goods in this shop", "d": [["a", "allowed to be carried away"], ["b", "bought and paid for"], ["c", "labeled “sold”"], ["d", "on sale"]], "p": ["No goods in this shop, that have been bought and paid for, are still on sale;", "None of the goods may be carried away, unless labeled “sold”;", "None of the goods are labeled “sold,” unless they have been bought and paid for."], "f": ["b d", "c' a", "b' c"], "c": "No goods in this shop, that are still on sale, may be carried away."},
    {"u": "acrobatic feats", "d": [["a", "announced in the bills of a circus"], ["b", "attempted in a circus"], ["c", "involving the turning of a quadruple somersault"], ["d", "possible"]], "p": ["No acrobatic feats, that are not announced in the bills of a circus, are ever attempted there;", "No acrobatic feat is possible, if it involves turning a quadruple somersault;", "No impossible acrobatic feat is ever announced in a circus bill."], "f": ["a' b", "c d", "d' a"], "c": "No acrobatic feat, which involves turning a quadruple somersault, is ever attempted in a circus."},
    {"u": "creatures", "d": [["a", "guinea-pigs"], ["b", "hopelessly ignorant of music"], ["c", "keeping silence while the Moonlight-Sonata is being played"], ["d", "really appreciating Beethoven"]], "p": ["Nobody, who really appreciates Beethoven, fails to keep silence while the Moonlight-Sonata is being played;", "Guinea-pigs are hopelessly ignorant of music;", "No one, who is hopelessly ignorant of music, ever keeps silence while the Moonlight-Sonata is being played."], "f": ["d c'", "a! b'", "b c"], "c": "Guinea-pigs never really appreciate Beethoven."},
    {"u": "flowers", "d": [["a", "coloured"], ["b", "grown in the open air"], ["c", "liked by me"], ["d", "scented"]], "p": ["Coloured flowers are always scented;", "I dislike flowers that are not grown in the open air;", "No flowers grown in the open air are colourless."], "f": ["a! d'", "b'! c", "b a'"], "c": "No scentless flowers please me."},
    {"u": "persons", "d": [["a", "good company"], ["b", "really well-informed"], ["c", "showy talkers"], ["d", "thinking too much of one’s self"]], "p": ["Showy talkers think too much of themselves;", "No really well-informed people are bad company;", "People who think too much of themselves are not good company."], "f": ["c! d'", "b a'", "d! a"], "c": "Showy talkers are not really well-informed."},
    {"u": "boys in this school", "d": [["a", "boarders"], ["b", "industrious"], ["c", "learning Greek"], ["d", "red-haired"], ["e", "under 12"]], "p": ["No boys under 12 are admitted to this school as boarders;", "All the industrious boys have red hair;", "None of the day-boys learn Greek;", "None but those under 12 are idle."], "f": ["e a", "b! d'", "a'! c", "e' b'"], "c": "None but red-haired boys learn Greek in this school."},
    {"u": "articles of food", "d": [["a", "agreeing with me"], ["b", "allowed by my doctor"], ["c", "suitable for supper"], ["d", "very rich"], ["e", "wedding-cake"]], "p": ["The only articles of food, that my doctor allows me, are such as are not very rich;", "Nothing that agrees with me is unsuitable for supper;", "Wedding-cake is always very rich;", "My doctor allows me all articles of food that are suitable for supper."], "f": ["b! d", "a c'", "e! d'", "c! b'"], "c": "Wedding-cake always disagrees with me."},
    {"u": "discussions in our Debating-Club", "d": [["a", "checked when too noisy"], ["b", "dangerous to the peacefulness of our Debating-Club"], ["c", "going on while Tomkins is in the chair"], ["d", "likely to rouse the British Lion"], ["e", "wisely conducted"]], "p": ["No discussions in our Debating-Club are likely to rouse the British Lion, so long as they are checked when they become too noisy;", "Discussions, unwisely conducted, endanger the peacefulness of our Debating-Club;", "Discussions, that go on while Tomkins is in the Chair, are likely to rouse the British Lion;", "Discussions in our Debating-Club, when wisely conducted, are always checked when they become too noisy."], "f": ["a d", "e'! b'", "c! d'", "e! a'"], "c": "Discussions, that go on while Tomkins is in the chair, endanger the peacefulness of our Debating-Club."},
    {"u": "my children", "d": [["a", "fat"], ["b", "gluttons"], ["c", "healthy"], ["d", "sons"], ["e", "taking exercise"]], "p": ["All my sons are slim;", "No child of mine is healthy who takes no exercise;", "All gluttons, who are children of mine, are fat;", "No daughter of mine takes any exercise."], "f": ["d! a", "e' c", "b! a'", "d' e"], "c": "All gluttons, who are children of mine, are unhealthy."},
    {"u": "things", "d": [["a", "able to be had for a song"], ["b", "eggs of the Great Auk"], ["c", "rubbish"], ["d", "sold in the street"], ["e", "very valuable"]], "p": ["Things sold in the street are of no great value;", "Nothing but rubbish can be had for a song;", "Eggs of the Great Auk are very valuable;", "It is only what is sold in the street that is really rubbish."], "f": ["d! e", "c' a", "b! e'", "c! d'"], "c": "An egg of the Great Auk is not to be had for a song."},
    {"u": "books sold here", "d": [["a", "authorised editions"], ["b", "gilt-edged"], ["c", "having red labels"], ["d", "in the front shop"], ["e", "priced at 5s. and upwards"]], "p": ["No books sold here have gilt edges, except what are in the front shop;", "All the authorised editions have red labels;", "All the books with red labels are priced at 5s. and upwards;", "None but authorised editions are ever placed in the front shop."], "f": ["d' b", "a! c'", "c! e'", "a' d"], "c": "No books sold here have gilt edges, unless they are priced at 5s. and upwards."},
    {"u": "remedies for bleeding", "d": [["a", "able to check bleeding"], ["b", "despicable"], ["c", "mockeries"], ["d", "Tincture of Calendula"], ["e", "useful when you cut your finger"]], "p": ["Remedies for bleeding, which fail to check it, are a mockery;", "Tincture of Calendula is not to be despised;", "Remedies, which will check the bleeding when you cut your finger, are useful;", "All mock remedies for bleeding are despicable."], "f": ["a'! c'", "d! b", "a! e'", "c! b'"], "c": "When you cut your finger, you will find Tincture of Calendula useful."},
    {"u": "things met with at sea", "d": [["a", "entered in log"], ["b", "mermaids"], ["c", "met with by me"], ["d", "noticed"], ["e", "worth remembering"]], "p": ["None of the unnoticed things, met with at sea, are mermaids;", "Things entered in the log, as met with at sea, are sure to be worth remembering;", "I have never met with anything worth remembering, when on a voyage;", "Things met with at sea, that are noticed, are sure to be recorded in the log"], "f": ["d' b", "a! e'", "e c", "d! a'"], "c": "I have never come across a mermaid at sea."},
    {"u": "books in this library", "d": [["a", "bound"], ["b", "healthy in tone"], ["c", "recommended by me"], ["d", "romances"], ["e", "well-written"]], "p": ["The only books in this library, that I do not recommend for reading, are unhealthy in tone;", "The bound books are all well-written;", "All the romances are healthy in tone;", "I do not recommend you to read any of the unbound books."], "f": ["c'! b", "a! e'", "d! b'", "a'! c"], "c": "All the romances in this library are well-written."},
    {"u": "birds", "d": [["a", "in this aviary"], ["b", "living on mince-pies"], ["c", "my"], ["d", "9 feet high"], ["e", "ostriches"]], "p": ["No birds, except ostriches, are 9 feet high;", "There are no birds in this aviary that belong to any one but me;", "No ostrich lives on mince-pies;", "I have no birds less than 9 feet high."], "f": ["e' d", "c' a", "e b", "d' c"], "c": "No bird in this aviary lives on mince-pies."},
    {"u": "plum-puddings", "d": [["a", "boiled in a cloth"], ["b", "distinguishable from soup"], ["c", "mere porridge"], ["d", "really solid"], ["e", "served at my table"]], "p": ["A plum-pudding, that is not really solid, is mere porridge;", "Every plum-pudding, served at my table, has been boiled in a cloth;", "A plum-pudding that is mere porridge is indistinguishable from soup;", "No plum-puddings are really solid, except what are served at my table."], "f": ["d'! c'", "e! a'", "c! b", "e' d"], "c": "No plum-pudding, that has not been boiled in a cloth, can be distinguished from soup."},
    {"u": "poems", "d": [["a", "affected"], ["b", "ancient"], ["c", "interesting"], ["d", "on the subject of soap-bubbles"], ["e", "popular among people of real taste"], ["h", "written by you"]], "p": ["No interesting poems are unpopular among people of real taste;", "No modern poetry is free from affectation;", "All your poems are on the subject of soap-bubbles;", "No affected poetry is popular among people of real taste;", "No ancient poem is on the subject of soap-bubbles."], "f": ["c e'", "b' a'", "h! d'", "a e", "b d"], "c": "All your poems are uninteresting."},
    {"u": "fruit at this Show", "d": [["a", "belonging to the Committee"], ["b", "getting prizes"], ["c", "grown in a hot-house"], ["d", "my peaches"], ["e", "ripe"], ["h", "sold off in the evening"]], "p": ["All the fruit at this Show, that fails to get a prize, is the property of the Committee;", "None of my peaches have got prizes;", "None of the fruit, sold off in the evening, is unripe;", "None of the ripe fruit has been grown in a hot-house;", "All fruit, that belongs to the Committee, is sold off in the evening."], "f": ["b'! a'", "d b", "h e'", "e c", "a! h'"], "c": "None of my peaches have been grown in a hot-house."},
    {"u": "persons", "d": [["a", "honest"], ["b", "pawnbrokers"], ["c", "promise-breakers"], ["d", "trustworthy"], ["e", "very communicative"], ["h", "wine-drinkers"]], "p": ["Promise-breakers are untrustworthy;", "Wine-drinkers are very communicative;", "A man who keeps his promises is honest;", "No teetotalers are pawnbrokers;", "One can always trust a very communicative person."], "f": ["c! d", "h! e'", "c'! a'", "h' b", "e! d'"], "c": "No pawnbroker is dishonest."},
    {"u": "kittens", "d": [["a", "green-eyed"], ["b", "loving fish"], ["c", "tailed"], ["d", "teachable"], ["e", "whiskered"], ["h", "willing to play with a gorilla"]], "p": ["No kitten, that loves fish, is unteachable;", "No kitten without a tail will play with a gorilla;", "Kittens with whiskers always love fish;", "No teachable kitten has green eyes;", "No kittens have tails unless they have whiskers."], "f": ["b d'", "c' h", "e! b'", "d a", "e' c"], "c": "No kitten with green eyes will play with a gorilla."},
    {"u": "men in this College", "d": [["a", "cricketers"], ["b", "dining at the higher table"], ["c", "Etonians"], ["d", "my friends"], ["e", "rowing-men"], ["h", "Scholars"]], "p": ["All the Eton men in this College play cricket;", "None but the Scholars dine at the higher table;", "None of the cricketers row;", "My friends in this College all come from Eton;", "All the Scholars are rowing-men."], "f": ["c! a'", "h' b", "a e", "d! c'", "h! e'"], "c": "All my friends dine at the lower table."},
    {"u": "my boxes", "d": [["a", "boxes that I dare open"], ["b", "full of live scorpions"], ["c", "here"], ["d", "made of rose-wood"], ["e", "painted"], ["h", "writing-desks"]], "p": ["There is no box of mine here that I dare open;", "My writing-desk is made of rose-wood;", "All my boxes are painted, except what are here;", "There is no box of mine that I dare not open, unless it is full of live scorpions;", "All my rose-wood boxes are unpainted."], "f": ["c a", "h! d'", "c'! e'", "b' a'", "d! e"], "c": "My writing-desk is full of live scorpions."},
    {"u": "persons", "d": [["a", "admiring pigsties"], ["b", "Jews"], ["c", "knowing Hebrew"], ["d", "Mandarins"], ["e", "objecting to pork"], ["h", "reading Hogg’s poems"]], "p": ["Gentiles have no objection to pork;", "Nobody who admires pigsties ever reads Hogg’s poems;", "No Mandarin knows Hebrew;", "Every one, who does not object to pork, admires pigsties;", "No Jew is ignorant of Hebrew."], "f": ["b'! e", "a h", "d c", "e'! a'", "b c'"], "c": "No Mandarin ever reads Hogg’s poems."},
    {"u": "writers", "d": [["a", "able to stir the hearts of men"], ["b", "clever"], ["c", "Shakespeare"], ["d", "true poets"], ["e", "understanding human nature"], ["h", "writer of ‘Hamlet.’"]], "p": ["All writers, who understand human nature, are clever;", "No one is a true poet unless he can stir the hearts of men;", "Shakespeare wrote “Hamlet”;", "No writer, who does not understand human nature, can stir the hearts of men;", "None but a true poet could have written “Hamlet.”"], "f": ["e! b'", "a' d", "c! h'", "e' a", "d' h"], "c": "Shakespeare was clever."},
    {"u": "things", "d": [["a", "able to bear the weight of a wheel-barrow"], ["b", "acceptable to me"], ["c", "despised by me"], ["d", "rainbows"], ["e", "useful as a bridge"], ["h", "worth writing an ode to"]], "p": ["I despise anything that cannot be used as a bridge;", "Everything, that is worth writing an ode to, would be a welcome gift to me;", "A rainbow will not bear the weight of a wheel-barrow;", "Whatever can be used as a bridge will bear the weight of a wheel-barrow;", "I would not take, as a gift, a thing that I despise."], "f": ["e'! c'", "h b'", "d! a", "e! a'", "c! b"], "c": "Rainbows are not worth writing odes to."},
    {"u": "Logic-examples worked by me", "d": [["a", "arranged in regular order, like the examples I am used to"], ["b", "easy"], ["c", "grumbled at by me"], ["d", "making my head ache"], ["e", "these Soriteses"], ["h", "understood by me"]], "p": ["When I work a Logic-example without grumbling, you may be sure it is one that I can understand;", "These Soriteses are not arranged in regular order, like the examples I am used to;", "No easy example ever make my head ache;", "I ca’n’t understand examples that are not arranged in regular order, like those I am used to;", "I never grumble at an example, unless it gives me a headache."], "f": ["c'! h'", "e! a", "b d", "a'! h", "d' c"], "c": "These Sorites-examples are difficult."},
    {"u": "my ideas", "d": [["a", "able to be expressed as a Syllogism"], ["b", "about Bath-buns"], ["c", "coming true"], ["d", "dreams"], ["e", "really ridiculous"], ["h", "referred to my solicitor"], ["k", "worth writing down"]], "p": ["Every idea of mine, that cannot be expressed as a Syllogism, is really ridiculous;", "None of my ideas about Bath-buns are worth writing down;", "No idea of mine, that fails to come true, can be expressed as a Syllogism;", "I never have any really ridiculous idea, that I do not at once refer to my solicitor;", "My dreams are all about Bath-buns;", "I never refer any idea of mine to my solicitor, unless it is worth writing down."], "f": ["a'! e'", "b k", "c' a", "e h'", "d! b'", "k' h"], "c": "All my dreams come true."},
    {"u": "the pictures here", "d": [["a", "battle-pieces"], ["b", "English"], ["c", "framed"], ["d", "oil-paintings"], ["e", "sold"], ["h", "valuable"], ["k", "varnished"]], "p": ["None of the pictures here, except the battle-pieces, are valuable;", "None of the unframed ones are varnished;", "All the battle-pieces are painted in oils;", "All those that have been sold are valuable;", "All the English ones are varnished;", "All those in frames have been sold."], "f": ["a' h", "c' k", "a! d'", "e! h'", "b! k'", "c! e'"], "c": "All the English pictures here are painted in oils."},
    {"u": "animals", "d": [["a", "able to toss one over a gate"], ["b", "buffaloes"], ["c", "donkeys"], ["d", "easy to swallow"], ["e", "excitable"], ["h", "horned"], ["k", "kicking"]], "p": ["Animals, that do not kick, are always unexcitable;", "Donkeys have no horns;", "A buffalo can always toss one over a gate;", "No animals that kick are easy to swallow;", "No hornless animal can toss one over a gate;", "All animals are excitable, except buffaloes."], "f": ["k'! e", "c! h", "b! a'", "k d", "h' a", "b'! e'"], "c": "Donkeys are not easy to swallow."},
    {"u": "persons", "d": [["a", "going to a party"], ["b", "having brushed one’s hair"], ["c", "having self-command"], ["d", "looking fascinating"], ["e", "opium-eaters"], ["h", "tidy"], ["k", "wearing white kid gloves"]], "p": ["No one, who is going to a party, ever fails to brush his hair;", "No one looks fascinating, if he is untidy;", "Opium-eaters have no self-command;", "Every one, who has brushed his hair, looks fascinating;", "No one wears white kid gloves, unless he is going to a party;", "A man is always untidy, if he has no self-command."], "f": ["a b'", "h' d", "e! c", "b! d'", "a' k", "c'! h"], "c": "Opium-eaters never wear white kid gloves."},
    {"u": "husbands", "d": [["a", "always coming home for his tea"], ["b", "always giving his wife new dresses"], ["c", "cross-grained"], ["d", "good"], ["e", "hanging up his hat on the gas-jet"], ["h", "kept in proper order"], ["k", "methodical"]], "p": ["No husband, who is always giving his wife new dresses, can be a cross-grained man;", "A methodical husband always comes home for his tea;", "No one, who hangs up his hat on the gas-jet, can be a man that is kept in proper order by his wife;", "A good husband is always giving his wife new dresses;", "No husband can fail to be cross-grained, if his wife does not keep him in proper order;", "An unmethodical husband always hangs up his hat on the gas-jet."], "f": ["b c", "k! a'", "e h", "d! b'", "h' c'", "k'! e'"], "c": "A good husband always comes home for his tea."},
    {"u": "things", "d": [["a", "absolutely ugly"], ["b", "bathing-machines"], ["c", "encrusted with salt"], ["d", "kept near the sea"], ["e", "made of mother-of-pearl"], ["h", "quite dry"], ["k", "things that may be kept in a drawing-room"]], "p": ["Everything, not absolutely ugly, may be kept in a drawing-room;", "Nothing, that is encrusted with salt, is ever quite dry;", "Nothing should be kept in a drawing-room, unless it is free from damp;", "Bathing-machines are always kept near the sea;", "Nothing, that is made of mother-of-pearl, can be absolutely ugly;", "Whatever is kept near the sea gets encrusted with salt."], "f": ["a'! k'", "c h", "h' k", "b! d'", "e a", "d! c'"], "c": "Bathing-machines are never made of mother-of-pearl."},
    {"u": "days", "d": [["a", "called by me ‘lucky’"], ["b", "cloudy"], ["c", "days when people take umbrellas"], ["d", "days when Robinson is civil to me"], ["e", "rainy"], ["h", "turning out fine"], ["k", "Wednesdays"]], "p": ["I call no day “unlucky,” when Robinson is civil to me;", "Wednesdays are always cloudy;", "When people take umbrellas, the day never turns out fine;", "The only days when Robinson is uncivil to me are Wednesdays;", "Everybody takes his umbrella with him when it is raining;", "My “lucky” days always turn out fine."], "f": ["d a'", "k! b'", "c! h", "d'! k'", "e! c'", "a! h'"], "c": "Rainy days are always cloudy."},
    {"u": "fishes", "d": [["a", "able to dance a minuet"], ["b", "certain that he is well fitted out"], ["c", "contemptible"], ["d", "having 3 rows of teeth"], ["e", "heavy"], ["h", "kind to children"], ["k", "sharks"]], "p": ["No shark ever doubts that it is well fitted out;", "A fish, that cannot dance a minuet, is contemptible;", "No fish is quite certain that it is well fitted out, unless it has three rows of teeth;", "All fishes, except sharks, are kind to children;", "No heavy fish can dance a minuet;", "A fish with three rows of teeth is not to be despised."], "f": ["k b'", "a'! c'", "d' b", "k'! h'", "e a", "d! c"], "c": "No heavy fish is unkind to children."},
    {"u": "human beings", "d": [["a", "engine-drivers"], ["b", "having common sense"], ["c", "hop-scotch players"], ["d", "knowing what real happiness is"], ["e", "living on barley-sugar"], ["h", "mere babies"], ["k", "my footmen"]], "p": ["All the human race, except my footmen, have a certain amount of common-sense;", "No one, who lives on barley-sugar, can be anything but a mere baby;", "None but a hop-scotch player knows what real happiness is;", "No mere baby has a grain of common sense;", "No engine-driver ever plays hop-scotch;", "No footman of mine is ignorant of what true happiness is."], "f": ["k'! b'", "e h'", "c' d", "h b", "a c", "k d'"], "c": "No engine-driver lives on barley-sugar."},
    {"u": "animals", "d": [["a", "admitted to my study"], ["b", "animals that I trust"], ["c", "dogs"], ["d", "gnawing bones"], ["e", "in the yard"], ["h", "my"], ["k", "willing to beg when told"]], "p": ["I trust every animal that belongs to me;", "Dogs gnaw bones;", "I admit no animals into my study, unless they will beg when told to do so;", "All the animals in the yard are mine;", "I admit every animal, that I trust, into my study;", "The only animals, that are really willing to beg when told to do so, are dogs."], "f": ["h! b'", "c! d'", "k' a", "e! h'", "b! a'", "k! c'"], "c": "All the animals in the yard gnaw bones."},
    {"u": "animals", "d": [["a", "able to guess a conundrum"], ["b", "badgers"], ["c", "in that field"], ["d", "mortally offended"], ["e", "my"], ["h", "noticed by me"], ["k", "properly trained in a Board-School"], ["l", "rushing about wildly and howling"]], "p": ["Animals are always mortally offended if I fail to notice them;", "The only animals that belong to me are in that field;", "No animal can guess a conundrum, unless it has been properly trained in a Board-School;", "None of the animals in that field are badgers;", "When an animal is mortally offended, it always rushes about wildly and howls;", "I never notice any animal, unless it belongs to me;", "No animal, that has been properly trained in a Board-School, ever rushes about wildly and howls."], "f": ["h'! d'", "e! c'", "k' a", "c b", "d! l'", "e' h", "k l"], "c": "No badger can guess a conundrum."},
    {"u": "cheques received by me", "d": [["a", "brought back to me"], ["b", "cheques that I am anxious about"], ["c", "honoured"], ["d", "marked with a cross"], ["e", "marked ‘not negotiable’"], ["h", "on that file"], ["k", "over £100"], ["l", "payable to bearer"], ["m", "your"]], "p": ["I never put a cheque, received by me, on that file, unless I am anxious about it;", "All the cheques received by me, that are not marked with a cross, are payable to bearer;", "None of them are ever brought back to me, unless they have been dishonoured at the Bank;", "All of them, that are marked with a cross, are for amounts of over £100;", "All of them, that are not on that file, are marked “not negotiable”;", "No cheque of yours, received by me, has ever been dishonoured;", "I am never anxious about a cheque, received by me, unless it should happen to be brought back to me;", "None of the cheques received by me, that are marked “not negotiable,” are for amounts of over £100."], "f": ["b' h", "d'! l'", "c a", "d! k'", "h'! e'", "m c'", "a' b", "e k"], "c": "No cheque of yours, received by me, is payable to order."},
    {"u": "letters in this room", "d": [["a", "beginning with “Dear Sir”"], ["b", "crossed"], ["c", "dated"], ["d", "filed"], ["e", "in black ink"], ["h", "in third person"], ["k", "letters that I can read"], ["l", "on blue paper"], ["m", "on one sheet"], ["n", "written by Brown"]], "p": ["All the dated letters in this room are written on blue paper;", "None of them are in black ink, except those that are written in the third person;", "I have not filed any of them that I can read;", "None of them, that are written on one sheet, are undated;", "All of them, that are not crossed, are in black ink;", "All of them, written by Brown, begin with “Dear Sir”;", "All of them, written on blue paper, are filed;", "None of them, written on more than one sheet, are crossed;", "None of them, that begin with “Dear Sir,” are written in the third person."], "f": ["c! l'", "h' e", "k d", "m c'", "b'! e'", "n! a'", "l! d'", "m' b", "a h"], "c": "I cannot read any of Brown’s letters."},
    {"u": "animals", "d": [["a", "avoided by me"], ["b", "carnivora"], ["c", "cats"], ["d", "detested by me"], ["e", "in this house"], ["h", "kangaroos"], ["k", "killing mice"], ["l", "loving to gaze at the moon"], ["m", "prowling at night"], ["n", "suitable for pets"], ["r", "taking to me"]], "p": ["The only animals in this house are cats;", "Every animal is suitable for a pet, that loves to gaze at the moon;", "When I detest an animal, I avoid it;", "No animals are carnivorous, unless they prowl at night;", "No cats fails to kill mice;", "No animals ever take to me, except what are in this house;", "Kangaroos are not suitable for pets;", "None but carnivora kill mice;", "I detest animals that do not take to me;", "Animals, that prowl at night, always love to gaze at the moon."], "f": ["e! c'", "l! n'", "d! a'", "m' b", "c k'", "e' r", "h! n", "b' k", "r'! d'", "m! l'"], "c": "I always avoid a kangaroo."},
  ];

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
