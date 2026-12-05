import { useEffect, useRef, useState } from "react";

/**
 * A scripted loop. `beats` are how long each step lasts (ms); the hook returns the index of
 * the current step and moves on while `playing`, wrapping at the end.
 *
 * `rest` is the step shown in the prerendered HTML, before hydration and whenever the
 * miniature is not playing for the first time: pick the frame that makes the best still
 * (something on screen, mid-action), never an empty one. Playing continues from there.
 */
export function useTimeline(beats: readonly number[], playing: boolean, rest = 0): number {
  const [step, setStep] = useState(rest);
  const beatsRef = useRef(beats);
  beatsRef.current = beats;

  useEffect(() => {
    if (!playing) return;
    const ms = beatsRef.current[step] ?? 1000;
    const id = window.setTimeout(() => setStep((n) => (n + 1) % beatsRef.current.length), ms);
    return () => window.clearTimeout(id);
  }, [playing, step]);

  return step;
}

/** A counter that steps every `ms` while `playing` (the speaker changing, a clock ticking). */
export function useCycle(length: number, ms: number, playing: boolean, start = 0): number {
  const [i, setI] = useState(start);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % length), ms);
    return () => window.clearInterval(id);
  }, [length, ms, playing]);
  return i;
}

/**
 * `text` revealed a character at a time while `active`; all of it otherwise. For a prompt
 * being typed: pass `active` only during the typing step.
 */
export function useTyped(text: string, active: boolean, msPerChar = 38): string {
  const [n, setN] = useState(text.length);
  useEffect(() => {
    if (!active) {
      setN(text.length);
      return;
    }
    setN(0);
    const id = window.setInterval(() => {
      setN((c) => {
        if (c >= text.length) {
          window.clearInterval(id);
          return c;
        }
        return c + 1;
      });
    }, msPerChar);
    return () => window.clearInterval(id);
  }, [text, active, msPerChar]);
  return text.slice(0, n);
}

/** A number easing from `from` to `to` over `ms` whenever `to` changes (a balance counting up). */
export function useCount(to: number, ms = 900, from?: number): number {
  const [value, setValue] = useState(to);
  const prev = useRef(from ?? to);
  useEffect(() => {
    const start = prev.current;
    if (start === to) {
      setValue(to);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      const eased = 1 - (1 - t) ** 3;
      setValue(start + (to - start) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
      else prev.current = to;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      prev.current = to;
    };
  }, [to, ms]);
  return value;
}
