import { useEffect, useRef } from 'react';

// The opening picture: many transactions converge in the model, then leave as one rising ribbon.
const N = 150;
const PX = 0.6;
let s = 7;
const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const seeds: [number, number, number][] = Array.from({ length: N }, () => [rnd(), rnd(), rnd()]);

function yAt(i: number, t: number, T: number, H: number, cy: number, rise: number) {
  const u = i / (N - 1) - 0.5,
    q = seeds[i] ?? [0, 0, 0];
  if (t < PX) {
    const k = 1 - t / PX,
      e = k * k * (3 - 2 * k);
    return H * (cy + e * (u * 1.25 + 0.22) + 0.018 * e * Math.sin(t * 9 + q[0] * 6 + T * 0.5));
  }
  const k = (t - PX) / (1 - PX),
    e = k * k * (3 - 2 * k),
    tw = Math.cos(k * 3.4 + T * 0.25);
  return (
    H *
    (cy -
      rise * e +
      u * (0.02 * Math.sin(Math.min(1, k * 9) * 1.57) + 0.62 * e * tw) +
      0.03 * e * Math.sin(u * 5 + T * 0.4))
  );
}

function draw(c: HTMLCanvasElement, ms: number, cy: number, rise: number) {
  const W = c.clientWidth,
    H = c.clientHeight,
    d = Math.min(2, window.devicePixelRatio || 1);
  if (!W) return;
  if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) {
    c.width = Math.round(W * d);
    c.height = Math.round(H * d);
  }
  const g = c.getContext('2d'),
    T = ms / 1000;
  if (!g) return;
  g.setTransform(d, 0, 0, d, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  const glow = g.createRadialGradient(W * PX, H * cy, 0, W * PX, H * cy, H * 0.55);
  glow.addColorStop(0, 'rgba(120,190,255,.55)');
  glow.addColorStop(0.12, 'rgba(60,120,255,.32)');
  glow.addColorStop(1, 'rgba(20,50,200,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < N; i++) {
    const f = i / (N - 1),
      l = g.createLinearGradient(0, 0, W, 0),
      warm = f > 0.72;
    l.addColorStop(0, 'rgba(50,100,255,.05)');
    l.addColorStop(PX * 0.6, 'rgba(77,134,255,.13)');
    l.addColorStop(PX * 0.86, 'rgba(100,160,255,.34)');
    l.addColorStop(PX, 'rgba(200,235,255,.55)');
    l.addColorStop(PX + (1 - PX) * 0.45, warm ? 'rgba(255,122,102,.55)' : 'rgba(80,150,255,.50)');
    l.addColorStop(
      1,
      warm ? 'rgba(255,170,120,.75)' : f > 0.4 ? 'rgba(127,220,255,.55)' : 'rgba(60,90,255,.60)',
    );
    g.strokeStyle = l;
    g.lineWidth = 1.1;
    g.beginPath();
    for (let k = 0; k <= 72; k++) {
      const t = k / 72,
        y = yAt(i, t, T, H, cy, rise);
      if (k) g.lineTo(t * W, y);
      else g.moveTo(0, y);
    }
    g.stroke();
    if (i % 3 === 0) {
      const [, start, pace] = seeds[i] ?? [0, 0, 0];
      const t = (start + T * (0.03 + 0.03 * pace)) % 1;
      if (t > PX * 0.8) {
        g.fillStyle = 'rgba(220,240,255,.9)';
        g.beginPath();
        g.arc(t * W, yAt(i, t, T, H, cy, rise), 1.6, 0, 7);
        g.fill();
      }
    }
  }
}

export default function Flow({ cy = 0.62, rise = 0.34 }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0,
      last = 0,
      visible = true,
      clock = 6000;
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || ms - last < 32) return; // about 30 frames a second, and none off screen
      clock += Math.min(64, ms - last);
      last = ms;
      draw(c, clock, cy, rise);
    };
    const go = () => {
      cancelAnimationFrame(raf);
      draw(c, clock, cy, rise);
      if (!mq.matches) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver((e) => {
      visible = e[0]?.isIntersecting ?? true;
    });
    const ro = new ResizeObserver(() => draw(c, clock, cy, rise));
    io.observe(c);
    ro.observe(c);
    mq.addEventListener('change', go);
    go();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mq.removeEventListener('change', go);
    };
  }, [cy, rise]);
  return <canvas ref={ref} aria-hidden="true" />;
}
