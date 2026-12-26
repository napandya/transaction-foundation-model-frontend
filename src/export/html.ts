import type { Slide } from './slides';
import type { Maker } from './theme';

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ENTITIES[c] ?? c);

export const makeHtml: Maker = (slides, { classification, title }) => {
  const chart = (c: NonNullable<Slide['chart']>) => {
    const mx = Math.max(...c.points.map((q) => q[0])),
      my = Math.ceil(Math.max(...c.points.map((q) => q[1])));
    const X = (v: number) => (40 + (v / mx) * 545).toFixed(1),
      Y = (v: number) => (330 - (v / my) * 300).toFixed(1);
    const step = Math.max(1, Math.ceil(my / 5));
    let g = '';
    for (let v = 0; v <= my; v += step)
      g += `<line x1="40" x2="585" y1="${Y(v)}" y2="${Y(v)}" stroke="#e6ecfb"/><text x="32" y="${Number(Y(v)) + 5}" text-anchor="end">${v}</text>`;
    return `<svg viewBox="0 0 600 370" role="img" aria-label="${esc(c.y)} by ${esc(c.x)}">${g}<path d="M${c.points.map((q) => `${X(q[0])} ${Y(q[1])}`).join('L')}" fill="none" stroke="#2457d6" stroke-width="3"/><text x="40" y="354">0</text><text x="585" y="354" text-anchor="end">${mx.toLocaleString('en-US')}</text><text x="312" y="354" text-anchor="middle">${esc(c.x)}</text><text x="40" y="16">${esc(c.y)}</text></svg>`;
  };
  const body = slides
    .map(
      (s, i) =>
        `<section${i ? '' : ' class="first"'}><h${i ? 2 : 1}>${esc(s.title)}</h${i ? 2 : 1}><div class="b">${s.points ? `<ul>${s.points.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${s.chart ? chart(s.chart) : ''}${s.stats ? `<div class="n">${s.stats.map(([v, l]) => `<p><b>${esc(v)}</b>${esc(l)}</p>`).join('')}</div>` : ''}${s.table ? `<table><tr>${s.table.head.map((t) => `<th>${esc(t)}</th>`).join('')}</tr>${s.table.rows.map((r) => `<tr>${r.map((t) => `<td>${esc(t)}</td>`).join('')}</tr>`).join('')}</table>` : ''}</div>${s.note ? `<div class="k">${s.note.map((t) => `<p>${esc(t)}</p>`).join('')}</div>` : ''}<footer><span>${esc(classification)}</span><span>${i + 1} of ${slides.length}</span></footer></section>`,
    )
    .join('');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(title)}</title><style>
*{box-sizing:border-box}html{scroll-snap-type:y mandatory}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#050a1c;background:#fff}
section{min-height:100vh;scroll-snap-align:start;padding:7vh 6vw 4vh;display:flex;flex-direction:column;gap:4vh}.first{background:#050a1c;color:#fff;justify-content:flex-end}
h1{font-size:clamp(34px,5.5vw,84px)}h2{font-size:clamp(28px,3.8vw,60px)}h1,h2{margin:0;line-height:1.05;letter-spacing:-.03em;max-width:18em}
.b{flex:1;display:flex;flex-wrap:wrap;gap:4vw}.first .b{flex:none}ul{flex:1 1 300px;margin:0;padding:0;list-style:none;font-size:clamp(17px,1.7vw,28px);line-height:1.35}li{padding:.6em 0;border-top:1px solid #d5dcef;overflow-wrap:anywhere}.first li{border-color:#33437f}
svg{flex:2 1 420px;max-width:900px;height:auto;align-self:flex-start;font-size:14px;fill:#46517a}table{width:100%;border-collapse:collapse;font-size:clamp(15px,1.6vw,26px);align-self:flex-start}th,td{text-align:left;padding:.7em .5em .7em 0;border-bottom:1px solid #d5dcef}td:first-child{font-weight:700}
.k p{margin:0 0 .6em;color:#46517a;font-size:clamp(14px,1.2vw,20px)}.b table{flex:none}
.n{flex:1;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:4vw;align-content:center}.n p{margin:0;border-top:6px solid #2457d6;padding-top:3vh;font-size:clamp(17px,1.6vw,26px);line-height:1.35}.n b{display:block;color:#2457d6;font-size:clamp(56px,8vw,130px);letter-spacing:-.04em;line-height:1.1}
footer{display:flex;justify-content:space-between;font-size:14px;color:#46517a}.first footer{color:#c3cfec}
@page{size:13.33in 7.5in;margin:0}@media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}section{height:7.5in;min-height:0;break-after:page}}
</style></head><body>${body}<script>addEventListener('keydown',function(e){var d={ArrowRight:1,ArrowDown:1,PageDown:1,' ':1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1}[e.key];if(!d)return;e.preventDefault();var s=document.querySelectorAll('section'),n=Math.round(scrollY/innerHeight)+d;s[Math.max(0,Math.min(s.length-1,n))].scrollIntoView()})</script></body></html>`;
  return Promise.resolve(new Blob([html], { type: 'text/html' }));
};
