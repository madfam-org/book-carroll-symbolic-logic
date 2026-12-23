// Each class has a cell of its own, and the middle of that cell gives the class back.
for (let n = 4; n <= 8; n += 1) {
  const seen = new Set();
  for (let k = 0; k < 2 ** n; k += 1) {
    const s = { letters: n, ...Object.fromEntries(LETTERS.slice(0, n).map((q, i) => [q, Boolean((k >> i) & 1)])) };
    const pts = part(s, n);
    // A point just inside the first corner's side of the outline: the middle of a small triangle that lies in the shape.
    const inShape = pts.length === 8 ? [(pts[3][0] + pts[5][0]) / 2, (pts[3][1] + pts[5][1]) / 2] : pts.length === 6 ? [(pts[0][0] + pts[3][0]) / 2, (pts[0][1] + pts[3][1]) / 2] : [pts.reduce((v, q) => v + q[0], 0) / pts.length, pts.reduce((v, q) => v + q[1], 0) / pts.length];
    const back = classAt(inShape[0] + X0, inShape[1] + X0, n);
    if (classOf({ letters: n, ...back }) !== classOf(s)) throw new Error(`${n} letters: ${classOf(s)} comes back as ${classOf({ letters: n, ...back })}`);
    seen.add(classOf(s));
  }
  if (seen.size !== 2 ** n) throw new Error('a cell is missing');
}
