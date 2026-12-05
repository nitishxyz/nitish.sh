/* Pulse's mark: three wobbly "cookie" rings, recovery green, strain blue, sleep violet (whoop/site/src/lib/cookie.ts). */

function cookiePath(cx: number, cy: number, r: number, lobes: number, depth: number, perLobe = 8): string {
  const n = lobes * perLobe;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI;
    const rr = r * (1 - depth + depth * Math.cos(lobes * a));
    pts.push([cx + rr * Math.sin(a), cy - rr * Math.cos(a)]);
  }
  const f = (v: number) => Math.round(v).toString();
  const at = (i: number) => pts[(i + n) % n] as [number, number];
  let d = `M${f(at(0)[0])} ${f(at(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}

const RINGS = [
  { r: 360, lobes: 10, depth: 13 / 360, frac: 0.76, color: "#22D466" },
  { r: 250, lobes: 8, depth: 10 / 250, frac: 0.6, color: "#2F7BFF" },
  { r: 140, lobes: 6, depth: 7 / 140, frac: 0.86, color: "#8B5CFF" },
].map((ring) => ({ ...ring, d: cookiePath(512, 512, ring.r, ring.lobes, ring.depth) }));

export function PulseMark() {
  return (
    <svg className="pulse-mark" viewBox="92 92 840 840" fill="none" strokeWidth="80" strokeLinecap="round" aria-hidden="true">
      {RINGS.map((ring) => (
        <g key={ring.r}>
          <path d={ring.d} stroke={ring.color} strokeOpacity="0.2" />
          <path d={ring.d} pathLength={1} stroke={ring.color} strokeDasharray={`${ring.frac} 1`} />
        </g>
      ))}
    </svg>
  );
}
