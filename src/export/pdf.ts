import { BG, BLUE, GREY, LINE, size, type Maker } from './theme';

export const makePdf: Maker = async (slides, { classification, title }) => {
  const { jsPDF } = await import('jspdf');
  const W = 960,
    H = 540,
    doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: [W, H] });
  doc.setProperties({ title });
  const ink = (c: string) => doc.setTextColor(`#${c}`);
  slides.forEach((s, i) => {
    if (i) doc.addPage([W, H], 'landscape');
    const first = i === 0;
    if (first) {
      doc.setFillColor(`#${BG}`);
      doc.rect(0, 0, W, H, 'F');
    }
    doc.setFont('helvetica', 'bold').setFontSize(first ? 42 : 30);
    ink(first ? 'FFFFFF' : BG);
    const wrap = (t: string, w: number) => doc.splitTextToSize(t, w) as string[];
    const tl = wrap(s.title, W - 100);
    let y = first ? 180 : 70;
    doc.text(tl, 50, y);
    y += tl.length * (first ? 48 : 35) + 14;
    if (s.table) {
      const xs = [50, 440, 600, 770];
      const row = (r: string[], bold: boolean, col: string) => {
        ink(col);
        r.forEach((t, k) => {
          doc
            .setFont('helvetica', bold || k === 0 ? 'bold' : 'normal')
            .setFontSize(16)
            .text(t, xs[k] ?? 50, y);
        });
        doc.setDrawColor(`#${LINE}`).line(50, y + 14, W - 50, y + 14);
        y += 44;
      };
      row(s.table.head, true, GREY);
      s.table.rows.forEach((r) => row(r, false, BG));
    }
    if (s.note) {
      doc.setFont('helvetica', 'normal').setFontSize(13);
      ink(GREY);
      y += 14;
      for (const t of s.note) {
        const l = wrap(t, W - 100);
        doc.text(l, 50, y);
        y += l.length * 17 + 9;
      }
    }
    if (s.stats) {
      const w = (W - 100) / s.stats.length;
      s.stats.forEach(([v, l], k) => {
        const x = 50 + k * w;
        doc.setFillColor(`#${BLUE}`).rect(x, 180, w - 30, 5, 'F');
        doc.setFont('helvetica', 'bold').setFontSize(68);
        ink(BLUE);
        doc.text(v, x, 258);
        doc.setFont('helvetica', 'normal').setFontSize(19);
        ink(BG);
        doc.text(wrap(l, w - 40), x, 300);
      });
    }
    if (s.points) {
      const f = size(s.points.length),
        w = s.chart ? 320 : W - 100;
      doc.setFont('helvetica', 'normal').setFontSize(f);
      ink(first ? 'C3CFEC' : BG);
      for (const t of s.points) {
        const l = wrap(t, w);
        doc.text(l, 50, y);
        y += l.length * f * 1.3 + 12;
      }
    }
    if (s.chart) {
      const pts = s.chart.points,
        x0 = 440,
        x1 = W - 50,
        y0 = 460,
        y1 = 130;
      const mx = Math.max(...pts.map((q) => q[0])),
        my = Math.ceil(Math.max(...pts.map((q) => q[1])));
      doc.setFont('helvetica', 'normal').setFontSize(12);
      ink(GREY);
      const step = Math.max(1, Math.ceil(my / 5));
      for (let v = 0; v <= my; v += step) {
        const yy = y0 - (v / my) * (y0 - y1);
        doc.setDrawColor('#e6ecfb').line(x0, yy, x1, yy);
        doc.text(String(v), x0 - 8, yy + 4, { align: 'right' });
      }
      doc.text('0', x0, y0 + 18);
      doc.text(mx.toLocaleString('en-US'), x1, y0 + 18, { align: 'right' });
      doc.text(s.chart.x, (x0 + x1) / 2, y0 + 18, { align: 'center' });
      doc.text(s.chart.y, x0, y1 - 12);
      doc.setDrawColor(`#${BLUE}`).setLineWidth(2);
      pts.reduce((a, b) => {
        doc.line(
          x0 + (a[0] / mx) * (x1 - x0),
          y0 - (a[1] / my) * (y0 - y1),
          x0 + (b[0] / mx) * (x1 - x0),
          y0 - (b[1] / my) * (y0 - y1),
        );
        return b;
      });
      doc.setLineWidth(0.75);
    }
    doc.setFont('helvetica', 'normal').setFontSize(11);
    ink(first ? 'C3CFEC' : GREY);
    doc.text(classification, 50, H - 22);
    doc.text(`${i + 1} of ${slides.length}`, W - 50, H - 22, { align: 'right' });
  });
  return doc.output('blob');
};
