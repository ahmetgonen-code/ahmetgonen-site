import type { Report, Grid } from "./reportData";
import { download } from "./scenarioFile";
export async function excel(r: Report, file: string) {
  const { default: write } = await import("write-excel-file/browser");
  const sheet = (sheet: string, data: Grid) => ({
    sheet,
    columns: data[0].map((_, i) => ({
      width: data[0].length > 2 ? 25 : i ? 86 : 48,
    })),
    data: data.map((row, i) =>
      row.map((value) => ({
        value,
        wrap: true,
        ...(typeof value === "number" ? { format: "#,##0.00####" } : {}),
        ...(i === 0
          ? {
              backgroundColor: "#12334D",
              color: "#FFFFFF",
              fontWeight: "bold" as const,
            }
          : { backgroundColor: i % 2 ? "#EAF4F7" : "#FFFFFF" }),
      })),
    ),
  });
  const sheets = r.sections.map(({ title, data }, i) =>
    sheet(
      String(i + 1) + " " + title.replace(/[\\/?*\[\]:]/g, " ").slice(0, 27),
      [[title, r.date + " · " + r.code], ...data],
    ),
  );
  download(
    await write([...sheets, sheet("06 · " + r.code, r.monthly)]).toBlob(),
    file + ".xlsx",
  );
}

export async function pages(r: Report, image?: string) {
  const output: {
    src: string;
    links: { url: string; y: number; h: number }[];
  }[] = [];
  let links: { url: string; y: number; h: number }[] = [];
  const rtl = r.lang === "ar";
  const canvas = document.createElement("canvas");
  canvas.width = 1440;
  canvas.height = 2036;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(1.5, 1.5);
  const num = new Intl.NumberFormat(r.lang, { maximumFractionDigits: 4 });
  const font = (size: number, bold = false) =>
    (ctx.font = (bold ? "bold " : "") + size + "px Arial, sans-serif");
  function lines(text: string, width: number) {
    const rows: string[] = [];
    let row = "";
    for (const word of text.split(/(\s+)/u)) {
      if (row && ctx.measureText(row + word).width > width) {
        rows.push(row.trim());
        row = "";
      }
      for (const c of word) {
        if (ctx.measureText(row + c).width > width) {
          rows.push(row);
          row = "";
        }
        row += c;
      }
    }
    return [...rows, row.trim()];
  }
  const label = (
    text: string,
    x: number,
    y: number,
    w: number,
    color: string,
    right = rtl,
  ) => {
    ctx.fillStyle = color;
    ctx.textAlign = right ? "right" : "left";
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.fillText(text, right ? x + w : x, y, w);
  };
  let y = 0;
  function start(title: string) {
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 960, 1360);
    ctx.fillStyle = "#0B2137";
    ctx.fillRect(0, 0, 960, 106);
    ctx.strokeStyle = "#53EFD8";
    ctx.lineWidth = 3;
    for (const offset of [0, 8, 16]) {
      ctx.beginPath();
      ctx.moveTo(54, 45 + offset);
      ctx.lineTo(73, 54 + offset);
      ctx.lineTo(92, 45 + offset);
      if (!offset) {
        ctx.lineTo(73, 36);
        ctx.closePath();
      }
      ctx.stroke();
    }
    font(25, true);
    label("INDUSTRY 5.5", 110, 63, 280, "#53EFD8", false);
    font(18);
    label(r.date + "   /   " + r.code, 420, 61, 480, "white", true);
    font(30, true);
    label(title, 54, 160, 852, "#12334D");
    font(19);
    label(r.title, 54, 195, 852, "#28697A");
    font(15);
    lines(r.warning, 762)
      .slice(0, 3)
      .forEach((v, i) => label(v, 54, 1282 + i * 19, 762, "#455968"));
    label(
      String(output.length + 1).padStart(2, "0"),
      840,
      1282,
      62,
      "#12334D",
      true,
    );
    y = 222;
  }
  const finish = () => {
    output.push({ src: canvas.toDataURL("image/jpeg", 0.94), links });
    links = [];
  };
  for (const [i, section] of r.sections.entries()) {
    start(section.title);
    if (i === 0 && image) {
      const img = new Image();
      img.src = image;
      await img.decode();
      const ratio = Math.min(852 / img.width, 456 / img.height);
      ctx.drawImage(
        img,
        480 - (img.width * ratio) / 2,
        y,
        img.width * ratio,
        img.height * ratio,
      );
      y += img.height * ratio + 24;
    }
    for (const [j, [a, b]] of section.data.entries()) {
      const v = typeof b === "number" ? num.format(b) : String(b);
      font(18);
      const left = lines(String(a), 393),
        right = lines(v, 393);
      const h = Math.max(left.length, right.length) * 23 + 13;
      if (y + h > 1245) {
        finish();
        start(section.title);
      }
      if (i === 4 && v.startsWith("https://")) links.push({ url: v, y, h });
      ctx.fillStyle = j % 2 ? "#F5F8FA" : "#E7F2F5";
      ctx.fillRect(54, y, 852, h - 2);
      left.forEach((s, k) =>
        label(s, rtl ? 494 : 69, y + 24 + 23 * k, 393, "#294960"),
      );
      right.forEach((s, k) =>
        label(s, rtl ? 69 : 494, y + 24 + 23 * k, 393, "#095867", !rtl),
      );
      y += h;
    }
    finish();
  }
  return output;
}
export async function pdf(
  images: Awaited<ReturnType<typeof pages>>,
  file: string,
) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ format: "a4" });
  images.forEach((img, i) => {
    if (i) doc.addPage();
    doc.addImage(img.src, "JPEG", 0, 0, 210, 297);
    for (const link of img.links)
      doc.link(12, (link.y * 297) / 1357, 186, (link.h * 297) / 1357, {
        url: link.url,
      });
  });
  download(doc.output("blob"), file + ".pdf");
}
export async function printPages(images: Awaited<ReturnType<typeof pages>>) {
  const frame = document.createElement("iframe");
  frame.style.cssText =
    "position:fixed;left:-2000px;width:800px;height:1100px;border:none";
  document.body.append(frame);
  const win = frame.contentWindow!,
    doc = win.document;
  const css = doc.createElement("style");
  css.textContent =
    "@page{size:A4;margin:0}body{margin:0}img{display:block;width:209.8mm;height:296.8mm;break-after:page}img:last-child{break-after:auto}";
  doc.head.append(css);
  try {
    await Promise.all(
      images.map(({ src }) => {
        const img = doc.createElement("img");
        img.src = src;
        doc.body.append(img);
        return img.decode();
      }),
    );
    win.onafterprint = () => frame.remove();
    win.print();
  } finally {
    setTimeout(() => frame.remove(), 120000);
  }
}
