// The body Pulse Reflect draws: its baked anatomical point cloud and its shaders, taken from
// whoop/reflect/apps/web/src/components/body (body-cloud.ts, shaders.ts) with the app's own
// data model removed. The cloud (public/lab/pulse/male.bin, 54k points, 16 bytes each) is baked
// from BodyParts3D 4.0, CC BY 4.0: credit it wherever this ships.

export const GROUPS = [
  "skin", "deco", "heart", "blood", "liver", "kidney", "metabolic", "thyroid", "vitamins", "bones", "hormones",
  "reproductive", "immunity", "brain", "lungs",
] as const;
export type Group = (typeof GROUPS)[number];
export const groupIndex = (g: Group) => GROUPS.indexOf(g);

export type V3 = [number, number, number];

export interface BodyCloud {
  positions: Float32Array;
  normals: Float32Array;
  groups: Float32Array;
  seeds: Float32Array;
  sizes: Float32Array;
  count: number;
  height: number;
}

let cached: Promise<BodyCloud> | null = null;
export function loadBody(): Promise<BodyCloud> {
  cached ??= fetchBody();
  return cached;
}

async function fetchBody(): Promise<BodyCloud> {
  const [bin, meta] = await Promise.all([
    fetch("/lab/pulse/male.bin").then((r) => r.arrayBuffer()),
    fetch("/lab/pulse/male.json").then((r) => r.json() as Promise<{ count: number; height: number; groups: string[] }>),
  ]);
  const dv = new DataView(bin);
  const n = meta.count;
  const positions = new Float32Array(n * 3);
  const normals = new Float32Array(n * 3);
  const groups = new Float32Array(n);
  const seeds = new Float32Array(n);
  const sizes = new Float32Array(n);
  const remap = meta.groups.map((g) => Math.max(0, GROUPS.indexOf(g as Group)));
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < n; i++) {
    const o = i * 16;
    positions[i * 3] = dv.getFloat32(o, true);
    positions[i * 3 + 1] = dv.getFloat32(o + 4, true);
    positions[i * 3 + 2] = dv.getFloat32(o + 8, true);
    normals[i * 3] = dv.getInt8(o + 12) / 127;
    normals[i * 3 + 1] = dv.getInt8(o + 13) / 127;
    normals[i * 3 + 2] = dv.getInt8(o + 14) / 127;
    const g = remap[dv.getUint8(o + 15)] ?? 0;
    groups[i] = g;
    seeds[i] = rnd();
    // Skin dots are slightly larger but sparse; organs fine and dense.
    sizes[i] = (GROUPS[g] === "skin" ? 1.35 : 0.75) * (0.75 + rnd() * 0.5);
  }
  return { positions, normals, groups, seeds, sizes, count: n, height: meta.height };
}

/**
 * Where a label's leader line lands: the real point of that organ nearest its middle.
 * `xSign` keeps to one side of the body (the figure faces +z, so its left, +x, is screen right).
 */
export function anchorOf(cloud: BodyCloud, group: Group, xSign?: -1 | 1): V3 | null {
  const gi = groupIndex(group);
  const p = cloud.positions;
  let sx = 0, sy = 0, sz = 0, c = 0;
  for (let i = 0; i < cloud.count; i++) {
    if (cloud.groups[i] !== gi) continue;
    if (xSign && Math.sign(p[i * 3]!) !== xSign) continue;
    sx += p[i * 3]!; sy += p[i * 3 + 1]!; sz += p[i * 3 + 2]!; c++;
  }
  if (!c) return null;
  const target: V3 = [sx / c, sy / c, sz / c];
  let best = Infinity;
  let pos = target;
  for (let i = 0; i < cloud.count; i++) {
    if (cloud.groups[i] !== gi) continue;
    if (xSign && Math.sign(p[i * 3]!) !== xSign) continue;
    const d = (p[i * 3]! - target[0]) ** 2 + (p[i * 3 + 1]! - target[1]) ** 2 + (p[i * 3 + 2]! - target[2]) ** 2;
    if (d < best) { best = d; pos = [p[i * 3]!, p[i * 3 + 1]!, p[i * 3 + 2]!]; }
  }
  return pos;
}

/**
 * Points are rim-lit: surface points facing the camera stay faint and silhouettes glow, which
 * reads as a translucent body. Interior (organ) points have no normal and use a flat level.
 */
export const vertexShader = /* glsl */ `
  attribute float aGroup;
  attribute float aSeed;
  attribute float aSize;
  uniform float uTime;
  uniform float uSize;
  uniform float uReveal;
  uniform float uScan;
  uniform float uGain;
  uniform vec3 uColors[${GROUPS.length}];
  uniform float uGlow[${GROUPS.length}];
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    int g = int(aGroup + 0.5);
    vec3 p = position;
    float wob = aSeed * 6.2831;
    p += vec3(sin(uTime * 0.6 + wob * 3.0), cos(uTime * 0.45 + wob * 2.0), sin(uTime * 0.5 + wob)) * 0.001;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);

    float hasN = step(0.01, length(normal));
    vec3 nV = normalize(normalMatrix * (normal + vec3(0.0, 0.0, 1e-4)));
    float facing = clamp(abs(dot(nV, normalize(-mv.xyz))), 0.0, 1.0);
    float rim = hasN * pow(max(1.0 - facing, 0.0), 2.2);
    float reveal = smoothstep(p.y - 0.12, p.y, uReveal * 2.1);

    gl_PointSize = uSize * aSize / -mv.z;
    gl_Position = projectionMatrix * mv;

    float twinkle = 0.75 + 0.25 * sin(uTime * (0.7 + aSeed * 2.0) + aSeed * 50.0);
    float scan = exp(-pow((p.y - uScan) * 30.0, 2.0)) * hasN;
    float base = g == 0 ? 0.3 + rim * 1.2 : 0.85;
    vColor = uColors[g];
    float alpha = (base * uGlow[g] * twinkle + scan * 0.22) * reveal * uGain;
    vAlpha = alpha >= 0.0 ? min(alpha, 4.0) : 0.0;
  }
`;

export const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = 1.0 - smoothstep(0.0, 0.5, d);
    gl_FragColor = vec4(vColor * a * a * vAlpha, 1.0);
  }
`;
