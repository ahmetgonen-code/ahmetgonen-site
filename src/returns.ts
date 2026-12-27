// Cash flows start at t=0. The discount factor x=1/(1+monthly rate).
export function present(flows: number[], annualPercent: number) {
  if (
    !Number.isFinite(annualPercent) ||
    annualPercent <= -100 ||
    flows.some((x) => !Number.isFinite(x))
  )
    throw Error("Invalid rates or flows");
  return flows.reduce(
    (s, x, i) => s + x / (1 + annualPercent / 100) ** (i / 12),
    0,
  );
}
// Isolate positive real polynomial roots between derivative roots, including tangencies.
// The common one-sign-change case requires no recursion (Descartes).
function roots(input: number[]): number[] {
  let first = 0;
  while (input[first] === 0) first++;
  const a = input.slice(first);
  let changes = 0,
    last = 0;
  for (const c of a)
    if (c !== 0) {
      if (last && Math.sign(c) !== last) changes++;
      last = Math.sign(c);
    }
  if (!changes) return [];
  const scale = Math.max(...a.map(Math.abs));
  const coeff = a.map((c) => c / scale);
  const value = (x: number) => coeff.reduceRight((s, c) => s * x + c, 0);
  const extrema =
    changes === 1 ? [] : roots(coeff.slice(1).map((c, i) => c * (i + 1)));
  const stops = [0.25, ...extrema, 2];
  const out: number[] = [];
  const add = (x: number) => {
    if (!out.some((y) => Math.abs(x - y) < 1e-8)) out.push(x);
  };
  for (let i = 0; i < stops.length; i++) {
    let l = stops[i],
      r = stops[i + 1],
      v = value(l);
    const tolerance =
      1e-12 * coeff.reduceRight((s, c) => s * l + Math.abs(c), 0);
    if (Math.abs(v) <= tolerance) {
      add(l);
      continue;
    }
    if (!r || Math.sign(v) === Math.sign(value(r))) continue;
    for (let j = 0; j < 75; j++) {
      const m = (l + r) / 2;
      if (Math.sign(value(m)) === Math.sign(v)) l = m;
      else r = m;
    }
    add((l + r) / 2);
  }
  return out.sort((x, y) => x - y);
}
export function irr(flows: number[]) {
  if (
    !flows.length ||
    flows.length > 241 ||
    flows.some((n) => !Number.isFinite(n))
  )
    return [];
  return roots(flows)
    .map((x) => (x ** -12 - 1) * 100)
    .sort((a, b) => a - b);
}
export function recovery(flows: number[], annualPercent = 0) {
  let balance = flows[0],
    month: number | null = null;
  for (let i = 1; i < flows.length; i++) {
    const amount = flows[i] / (1 + annualPercent / 100) ** (i / 12);
    if (balance < 0 && balance + amount >= 0) month = i - 1 - balance / amount;
    balance += amount;
  }
  return balance >= 0 ? month : null;
}
