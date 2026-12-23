// What the live figures say, against the logic itself worked by brute force and against the printed solutions. node test.mjs
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const load = (files, get) => vm.runInNewContext(`${read('../../figkit/helpers.js')}\n${files.map(read).join('\n')}\n(${get})`, { console });
const ok = (c, m) => { if (!c) { console.log('WRONG', m); process.exitCode = 1; } };
let n = 0;
// 1. Two premisses: every pair, against every way of filling eight cells.
const T = load(['board.js', 'two-premisses.js'], '{ FIRST, SECOND, work, LARGE, SMALL, says, reading, phrase, TALES }');
const cells = Object.values(T.LARGE);
const worlds = Array.from({ length: 256 }, (_, k) => cells.filter((_, i) => (k >> i) & 1));
const holds = (w, s) => s.none.every((q) => !w.some((c) => q.every((t) => c.includes(t)))) && s.some.every((q) => w.some((c) => q.every((t) => c.includes(t))));
const goals = []; for (const [S, P] of [['x', 'y'], ['y', 'x']]) for (const Q of ['All', 'No', 'Some']) for (const s of [S, `${S}'`]) for (const p of [P, `${P}'`]) if (Q === 'All' || S === 'x') goals.push([Q, s, p]);
let ended = 0;
for (const first of Object.keys(T.FIRST)) for (const second of Object.keys(T.SECOND)) {
  const w = T.work({ first, second }); const [P, S] = [T.says(...w.p), T.says(...w.q)];
  const models = worlds.filter((m) => holds(m, P) && holds(m, S)); n += 1;
  if (!models.length) { ok(!w.marks, `${first} ${second} has no model`); continue; }
  const true_ = goals.filter((g) => models.every((m) => holds(m, T.says(...g))));
  const said = w.ends.map((g) => T.says(...g));
  // the ends say all that is true, and nothing that is not
  ok(w.ends.every((g) => models.every((m) => holds(m, T.says(...g)))), `${first} ${second} says too much`);
  const small = worlds.filter((m) => said.every((g) => holds(m, g)));
  ok(true_.every((g) => small.every((m) => holds(m, T.says(...g)))), `${first} ${second}: said ${w.ends.map((g) => T.phrase(...g))}, true ${true_.map((g) => T.phrase(...g))}`);
  ok((w.ends.length > 0) === w.figure.startsWith('Fig'), `${first} ${second}: ${w.figure}`); ended += w.ends.length > 0;
}
for (const [k, q] of Object.entries(T.TALES)) { const w = T.work({ first: q.p, second: q.q }); ok(Boolean(q.ends) === w.ends.length > 0, k); console.log(' ', k, '→', w.ends.map((g) => T.phrase(...g)).join('; ') || w.figure, '|', q.ends, '|', w.figure); }
console.log(n, 'pairs of Premisses,', ended, 'with a Conclusion');
// 2. The smaller board: each proposition that can be asked for is what its own marks say.
const B = load(['board.js', 'smaller-board.js'], '{ ASKED, stateOf, marksFor, told, boardOf, FIGURE }');
for (const [k, q] of Object.entries(B.ASKED)) { const s = { ask: k, ...B.stateOf(B.marksFor('b', [q.says])) }; const say = B.FIGURE.say(s, B.FIGURE.text.en); ok(say.startsWith('Right.') && !B.told(s).off, `${k}: ${say}`); n += 1; const t = B.told(s).said; const turned = q.words.replace(/^(Some|No) (\S+) are (\S+)$/, '$1 $3 are $2'); ok(t.includes(q.words) || t.includes(turned), `${q.words} is read as ${t}`); }
console.log(Object.keys(B.ASKED).length, 'propositions on the smaller board');
// 3. The sixty Soriteses, from every Premiss, against the printed solution.
const S = load(['board.js', 'sets.js', 'sorites.js'], '{ SETS, lineOf, nextFor, put, FIGURE, factorsOf }');
// In the book's own repository the pieces are at its root; in the run folder, under manuscripts/.
const nodes = [new URL('../../../nodes/', import.meta.url), new URL('../../../manuscripts/carroll-symbolic-logic/nodes/', import.meta.url)].find((u) => existsSync(u));
const printed = readFileSync(new URL('sl-833F.md', nodes), 'utf8').split(/\n(?=\d+\. )/).slice(1);
let runs = 0;
S.SETS.forEach((set, i) => {
  const last = printed[i].split('¶').pop().match(/\$([^$]+)\$/)[1].replace(/_[01]/g, '').match(/[a-z]'?/g).sort().join();
  set.p.forEach((_, k) => {
    let s = { set: String(i + 1), order: 0, missed: 0 }; Object.assign(s, S.put(s, k));
    for (let go = 0; go < 12; go += 1) { const m = S.nextFor(s); if (m < 0) break; Object.assign(s, S.put(s, m)); }
    const l = S.lineOf(s); runs += 1;
    ok(l.done && l.open.length === 2 && l.open.map((q) => q.term).sort().join() === last, `No. ${i + 1} from ${k + 1}: ${l.open.map((q) => q.term)} printed ${last}`);
    ok(l.taken.flatMap((q) => q.terms).filter((q) => q.scores === 1).length === set.p.length - 1, `No. ${i + 1}: scores`);
  });
});
console.log(S.SETS.length, 'Soriteses,', runs, 'runs');
// 4. The boards for more letters: the cell of each class gives the class back.
load(['board.js', 'many-letters.js', 'test-many.js'], '0'); console.log('4 to 8 letters: 496 cells');
