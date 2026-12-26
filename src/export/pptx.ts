import { BG, BLUE, GREY, LINE, size, type Maker } from './theme';

export const makePptx: Maker = async (slides, { classification, title }) => {
  const { default: Pptx } = await import('pptxgenjs');
  const p = new Pptx();
  p.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5 in
  p.title = title;
  slides.forEach((s, i) => {
    const sl = p.addSlide(),
      first = i === 0;
    sl.background = { color: first ? BG : 'FFFFFF' };
    const ink = first ? 'FFFFFF' : BG,
      soft = first ? 'C3CFEC' : GREY;
    sl.addText(s.title, {
      x: 0.7,
      y: first ? 1.6 : 0.5,
      w: 11.9,
      h: first ? 2 : 1.1,
      fontFace: 'Arial',
      fontSize: first ? 44 : 32,
      bold: true,
      color: ink,
      valign: first ? 'bottom' : 'top',
      margin: 0,
      fit: 'shrink',
    });
    const y = first ? 3.9 : 1.9;
    if (s.table) {
      sl.addTable(
        [
          s.table.head.map((t) => ({ text: t, options: { bold: true, color: GREY } })),
          ...s.table.rows.map((r) =>
            r.map((t, k) => ({ text: String(t), options: { bold: k === 0, color: BG } })),
          ),
        ],
        {
          x: 0.7,
          y,
          w: 11.9,
          colW: [5.3, 2.2, 2.2, 2.2],
          rowH: 0.65,
          fontFace: 'Arial',
          fontSize: 18,
          valign: 'middle',
          border: { type: 'solid', pt: 0.75, color: LINE },
        },
      );
    }
    const { note, points } = s;
    if (note)
      sl.addText(
        note.map((t, k) => ({
          text: t,
          options: { breakLine: k < note.length - 1, paraSpaceAfter: 8 },
        })),
        {
          x: 0.7,
          y: 4.7,
          w: 11.9,
          h: 2.1,
          fontFace: 'Arial',
          fontSize: 14,
          color: GREY,
          valign: 'top',
          margin: 0,
          fit: 'shrink',
        },
      );
    if (s.stats) {
      const w = 11.9 / s.stats.length;
      s.stats.forEach(([v, l], k) => {
        const x = 0.7 + k * w;
        sl.addShape(p.ShapeType.rect, {
          x,
          y: 2.5,
          w: w - 0.4,
          h: 0.06,
          fill: { color: BLUE },
          line: { color: BLUE, width: 0 },
        });
        sl.addText(v, {
          x,
          y: 2.75,
          w: w - 0.4,
          h: 1.3,
          fontFace: 'Arial',
          fontSize: 72,
          bold: true,
          color: BLUE,
          valign: 'middle',
          margin: 0,
          fit: 'shrink',
        });
        sl.addText(l, {
          x,
          y: 4.2,
          w: w - 0.4,
          h: 1.6,
          fontFace: 'Arial',
          fontSize: 20,
          color: BG,
          valign: 'top',
          margin: 0,
        });
      });
    }
    if (points) {
      sl.addText(
        points.map((t, k) => ({
          text: t,
          options: { breakLine: k < points.length - 1, paraSpaceAfter: 12 },
        })),
        {
          x: 0.7,
          y,
          w: s.chart ? 4.6 : 11.9,
          h: 4.5,
          fontFace: 'Arial',
          fontSize: size(points.length),
          color: first ? soft : BG,
          valign: 'top',
          margin: 0,
          fit: 'shrink',
        },
      );
    }
    if (s.chart) {
      const pts = s.chart.points;
      sl.addChart(
        p.ChartType.scatter,
        [
          { name: s.chart.x, values: pts.map((q) => q[0]) },
          { name: s.chart.y, values: pts.map((q) => q[1]) },
        ],
        {
          x: 5.6,
          y: 1.8,
          w: 7.1,
          h: 4.7,
          lineSize: 2.5,
          lineDataSymbol: 'none',
          chartColors: [BLUE],
          valAxisMinVal: 0,
          catAxisMinVal: 0,
          catAxisLabelFontSize: 12,
          valAxisLabelFontSize: 12,
          valGridLine: { color: 'E6ECFB', size: 0.75 },
          catGridLine: { style: 'none' },
          showLegend: false,
          showCatAxisTitle: true,
          catAxisTitle: s.chart.x,
          catAxisTitleFontSize: 12,
          showValAxisTitle: true,
          valAxisTitle: s.chart.y,
          valAxisTitleFontSize: 12,
        },
      );
    }
    sl.addText(`${classification}    ${i + 1} of ${slides.length}`, {
      x: 0.7,
      y: 6.95,
      w: 11.9,
      h: 0.3,
      fontFace: 'Arial',
      fontSize: 11,
      color: soft,
      margin: 0,
    });
  });
  return (await p.write({ outputType: 'blob' })) as Blob;
};
