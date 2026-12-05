import { useEffect, useRef } from "react";
import poster from "../assets/pulse/poster.webp?url";
import { useTimeline } from "./hooks";
import { anchorOf, fragmentShader, GROUPS, type Group, loadBody, type V3, vertexShader } from "./pulse-cloud";
import { PulseMark } from "./pulse-mark";
import type { MiniProps } from "./types";
import "./pulse.css";

/*
 * Pulse Reflect's own body: the anatomical point cloud it draws (three.js, the same data and
 * shaders, see pulse-cloud.ts), turning slowly. Results land on it one at a time: the organ
 * lights in the result's colour and a label is led out to it, as on reflect.pulse.nitish.sh.
 *
 * three.js and the cloud (870 KB) load only once the miniature first plays. Until then, and
 * without WebGL or JavaScript, a still of the same scene shows (assets/pulse/poster.webp, taken
 * from this component with scripts/lab-shot.mjs).
 */

type Tone = "watch" | "good";
/** Reflect's dark hues: amber for a result to watch, green for one in range. */
const TONE: Record<Tone, string> = { watch: "#ffc24d", good: "#5be38f" };
const NEUTRAL = "#e9eef5";

interface Finding {
  group: Group;
  /** Which side of the body to take the organ from (the kidneys: one of the two). */
  xSign?: -1 | 1;
  side: "left" | "right";
  title: string;
  value: string;
  tone: Tone;
}
/** Example results. */
const FINDINGS: Finding[] = [
  { group: "liver", side: "left", title: "Liver", value: "ALT 66 → 52", tone: "watch" },
  { group: "heart", side: "right", title: "Heart", value: "LDL 131 ↑", tone: "watch" },
  { group: "thyroid", side: "left", title: "Thyroid", value: "TSH 2.1", tone: "good" },
  { group: "kidney", xSign: 1, side: "right", title: "Kidneys", value: "Creatinine 0.9", tone: "good" },
];

// The body alone; one result per step; all four held; cleared.
const BEATS = [1600, 1700, 1700, 1700, 1700, 3000, 900] as const;
const REST = 5;
const shownAt = (step: number) => (step === 6 ? 0 : Math.min(step, FINDINGS.length));

interface Engine {
  start(): void;
  stop(): void;
  dispose(): void;
}

async function createEngine(
  host: HTMLDivElement,
  svg: SVGSVGElement,
  labels: (HTMLDivElement | null)[],
  shown: { current: number },
): Promise<Engine> {
  const [THREE, { EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }, cloud] = await Promise.all([
    import("three"),
    import("three/examples/jsm/postprocessing/EffectComposer.js"),
    import("three/examples/jsm/postprocessing/RenderPass.js"),
    import("three/examples/jsm/postprocessing/UnrealBloomPass.js"),
    import("three/examples/jsm/postprocessing/OutputPass.js"),
    loadBody(),
  ]);

  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 1);
  renderer.domElement.className = "pulse-canvas";
  host.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.05, 50);
  const figure = new THREE.Group();
  scene.add(figure);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.32, 0.35, 0.05));
  composer.addPass(new OutputPass());

  const colors = GROUPS.map(() => new THREE.Color(NEUTRAL));
  const glow = GROUPS.map(() => 0);
  const uniforms = {
    uTime: { value: 0 },
    uSize: { value: 4 },
    uReveal: { value: 0 },
    uScan: { value: -1 },
    uGain: { value: 1 },
    uColors: { value: colors },
    uGlow: { value: glow },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(cloud.positions, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(cloud.normals, 3));
  geo.setAttribute("aGroup", new THREE.BufferAttribute(cloud.groups, 1));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(cloud.seeds, 1));
  geo.setAttribute("aSize", new THREE.BufferAttribute(cloud.sizes, 1));
  figure.add(new THREE.Points(geo, material));

  const anchors = FINDINGS.map((f) => anchorOf(cloud, f.group, f.xSign));
  const height = cloud.height;

  let w = 1;
  let h = 1;
  let em = 16;
  // Label sizes, measured on resize, not every frame (reading them each frame forced a layout).
  let sizes = labels.map(() => ({ w: 0, h: 0 }));
  const measureLabels = () => {
    sizes = labels.map((el) => ({ w: el?.offsetWidth ?? 0, h: el?.offsetHeight ?? 0 }));
  };
  const fov = (camera.fov * Math.PI) / 180;
  /** Distance at which `span` metres of height fill the frame. */
  const fit = (span: number) => span / 2 / Math.tan(fov / 2);
  const resize = () => {
    w = host.clientWidth;
    h = host.clientHeight;
    if (!w || !h) return;
    em = parseFloat(getComputedStyle(host).fontSize) || 16;
    // Sharp on a retina screen, but never more than about 1.2 million pixels to draw and bloom.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2, Math.sqrt(1.2e6 / (w * h))));
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const dist = fit(height * 1.16);
    camera.position.set(0, height / 2 + 0.03, dist);
    camera.lookAt(0, height / 2 - 0.01, 0);
    // As in Reflect: a point is 1.5 px across in a 900 px tall frame. Below one device pixel it
    // cannot get smaller, so the figure would turn solid: dim it instead.
    const px = 1.5 * (h / 900) * renderer.getPixelRatio();
    uniforms.uSize.value = px * dist;
    uniforms.uGain.value = Math.min(1, Math.max(0.25, px ** 1.5));
    measureLabels();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  const v = new THREE.Vector3();
  const project = (p: V3) => {
    v.set(p[0], p[1], p[2]).applyMatrix4(figure.matrixWorld).project(camera);
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h };
  };

  const target = new THREE.Color();
  const fade = FINDINGS.map(() => 0);
  let t = 0;
  let last = 0;
  let raf = 0;

  // 30 frames a second is plenty for a slow turn, and halves the cost.
  const lines = FINDINGS.map(() => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    path.setAttribute("fill", "none");
    svg.append(path, dot);
    return { path, dot };
  });
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (now - last < 31) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    t += dt;
    uniforms.uTime.value = t;
    uniforms.uReveal.value = Math.min(1, t / 1.6);
    uniforms.uScan.value = ((t * 0.25) % 3.4) - 0.7;
    figure.rotation.y = Math.sin(t * 0.3) * 0.5;
    figure.updateMatrixWorld();

    // Organ colours blend over about a second: a result lands, it does not switch on.
    const k = 1 - Math.exp(-dt * 3);
    const n = shown.current;
    GROUPS.forEach((g, i) => {
      const at = FINDINGS.findIndex((f) => f.group === g);
      const tone = at >= 0 && at < n ? FINDINGS[at]!.tone : null;
      const color = tone ? TONE[tone] : NEUTRAL;
      const level = tone
        ? tone === "watch" ? 1.05 : 0.8
        : g === "skin" ? 0.6 : g === "bones" || g === "brain" || g === "lungs" ? 0.16 : g === "blood" ? 0.22 : 0.34;
      colors[i]!.lerp(target.set(color), k);
      glow[i]! += (level - glow[i]!) * k;
    });
    composer.render();

    // Labels: a column each side of the body, a leader line from each to its organ.
    const top = project([0, height, 0]).y;
    const bodyPx = project([0, 0, 0]).y - top;
    const cx = w / 2;
    const offset = bodyPx * 0.27;
    const ease = 1 - Math.exp(-dt * 6);
    for (const side of ["left", "right"] as const) {
      // Top to bottom by where the organ is, so leader lines never cross.
      const column = FINDINGS.map((f, i) => ({ f, i, el: labels[i], a3: anchors[i] }))
        .filter((it) => it.f.side === side && it.el && it.a3)
        .map((it) => ({ ...it, p: project(it.a3!) }))
        .sort((a, b) => a.p.y - b.p.y);
      let prevY = -Infinity;
      for (const { f, i, el, p } of column) {
        if (!el) continue;
        fade[i]! += ((i < n ? 1 : 0) - fade[i]!) * ease;
        const y = Math.max(p.y, prevY + 4.6 * em);
        prevY = y;
        const lw = sizes[i]?.w ?? 0;
        const x = side === "left" ? cx - offset - lw : cx + offset;
        el.style.transform = `translate(${x}px, ${y - (sizes[i]?.h ?? 0) / 2}px)`;
        el.style.opacity = String(fade[i]);
        const edge = side === "left" ? x + lw + 0.7 * em : x - 0.7 * em;
        const elbow = side === "left" ? Math.min(edge + 1.6 * em, p.x - 0.5 * em) : Math.max(edge - 1.6 * em, p.x + 0.5 * em);
        const c = TONE[f.tone];
        const { path, dot } = lines[i]!;
        path.setAttribute("d", `M${edge.toFixed(1)},${y.toFixed(1)} H${elbow.toFixed(1)} L${p.x.toFixed(1)},${p.y.toFixed(1)}`);
        path.setAttribute("stroke", c);
        path.setAttribute("stroke-opacity", (0.4 * fade[i]!).toFixed(3));
        path.setAttribute("stroke-width", String(Math.max(1, em * 0.07)));
        dot.setAttribute("cx", p.x.toFixed(1));
        dot.setAttribute("cy", p.y.toFixed(1));
        dot.setAttribute("r", (em * 0.22).toFixed(2));
        dot.setAttribute("fill", c);
        dot.setAttribute("fill-opacity", fade[i]!.toFixed(3));
      }
    }
  };

  return {
    start() {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      geo.dispose();
      material.dispose();
      composer.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

export function PulseMini({ playing }: MiniProps) {
  const step = useTimeline(BEATS, playing, REST);
  const hostRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shown = useRef(0);
  shown.current = shownAt(step);

  const engine = useRef<Engine | null>(null);
  const loading = useRef(false);
  const wanted = useRef(false);
  const gone = useRef(false);

  useEffect(() => {
    wanted.current = playing;
    if (!playing) {
      engine.current?.stop();
      return;
    }
    if (engine.current) {
      engine.current.start();
      return;
    }
    if (loading.current || !hostRef.current || !svgRef.current) return;
    loading.current = true;
    const host = hostRef.current;
    createEngine(host, svgRef.current, labelRefs.current, shown)
      .then((e) => {
        if (gone.current) return e.dispose();
        engine.current = e;
        host.dataset.live = "true";
        if (wanted.current) e.start();
      })
      .catch(() => {
        // No WebGL: the poster stays.
        loading.current = false;
      });
  }, [playing]);

  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      engine.current?.dispose();
      engine.current = null;
      loading.current = false;
    };
  }, []);

  return (
    <div className="pulse-panel" ref={hostRef}>
      <img className="pulse-poster" src={poster} alt="" decoding="async" draggable={false} />
      <svg className="pulse-lines" ref={svgRef} />
      <div className="pulse-head">
        <PulseMark />
        <b>Pulse</b>
        <span>Reflect</span>
      </div>
      {FINDINGS.map((f, i) => (
        <div
          key={f.group}
          className="pulse-label"
          data-side={f.side}
          style={{ ["--c" as string]: TONE[f.tone] }}
          ref={(el) => {
            labelRefs.current[i] = el;
          }}
        >
          <small>{f.title}</small>
          <b>{f.value}</b>
        </div>
      ))}
    </div>
  );
}

