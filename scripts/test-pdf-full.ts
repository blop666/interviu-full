import { writeFileSync } from "node:fs";
import { extractText } from "unpdf";

// Character width approximation for standard Helvetica (proportional)
function getCharWidth(char: string, fontSize: number, isBold: boolean): number {
  if (char === " ") return fontSize * 0.28;
  if ("ijl|'!,.:;".includes(char)) return fontSize * 0.28;
  if ("frtI".includes(char)) return fontSize * 0.35;
  if ("abcdeghknopquvxyz".includes(char)) return fontSize * (isBold ? 0.6 : 0.53);
  if ("mwMW_#@".includes(char)) return fontSize * (isBold ? 0.9 : 0.8);
  if ("ABCDEFGHJKLMNOPQRSTUVXYZ".includes(char)) return fontSize * (isBold ? 0.72 : 0.66);
  return fontSize * 0.52;
}

function getTextWidth(text: string, fontSize: number, isBold: boolean): number {
  let width = 0;
  for (let i = 0; i < text.length; i++) {
    width += getCharWidth(text[i], fontSize, isBold);
  }
  return width;
}

function wrapText(text: string, maxWidth: number, fontSize: number, isBold: boolean): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    if (!word) continue;
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (getTextWidth(testLine, fontSize, isBold) <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines.length > 0 ? lines : [""];
}

function sanitizeForPdf(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "");
}

type Color = [number, number, number];

export class SimplePdf {
  private pages: string[] = [""];
  private currentPage = 0;
  private width = 595.28;
  private height = 841.89;

  constructor() {
    this.pages = [""];
    this.currentPage = 0;
  }

  addPage(): void {
    this.pages.push("");
    this.currentPage++;
  }

  getPageCount(): number {
    return this.pages.length;
  }

  private append(cmd: string): void {
    this.pages[this.currentPage] += cmd + "\n";
  }

  setFillColor(c: Color): void {
    this.append(`${c[0].toFixed(3)} ${c[1].toFixed(3)} ${c[2].toFixed(3)} rg`);
  }

  setStrokeColor(c: Color): void {
    this.append(`${c[0].toFixed(3)} ${c[1].toFixed(3)} ${c[2].toFixed(3)} RG`);
  }

  drawRect(x: number, y: number, w: number, h: number, fill = true, stroke = false, fillColor?: Color, strokeColor?: Color, lineWidth = 1): void {
    if (fillColor) this.setFillColor(fillColor);
    if (strokeColor) this.setStrokeColor(strokeColor);
    if (stroke) this.append(`${lineWidth} w`);
    const op = fill && stroke ? "B" : fill ? "f" : "S";
    this.append(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${op}`);
  }

  drawLine(x1: number, y1: number, x2: number, y2: number, color?: Color, lineWidth = 1): void {
    if (color) this.setStrokeColor(color);
    this.append(`${lineWidth} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  }

  drawText(text: string, x: number, y: number, fontSize = 10, isBold = false, isItalic = false, color: Color = [0.1, 0.1, 0.1]): void {
    const font = isBold ? "/F2" : isItalic ? "/F3" : "/F1";
    this.setFillColor(color);
    const sanitized = sanitizeForPdf(text);
    this.append(`BT ${font} ${fontSize} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td (${sanitized}) Tj ET`);
  }

  drawWrapped(
    text: string,
    x: number,
    startY: number,
    maxWidth: number,
    lineHeight: number,
    fontSize = 10,
    isBold = false,
    isItalicOrColor: boolean | Color = false,
    color?: Color,
  ): number {
    const isItalic = typeof isItalicOrColor === "boolean" ? isItalicOrColor : false;
    const resolvedColor: Color =
      Array.isArray(isItalicOrColor)
        ? isItalicOrColor
        : color ?? [0.15, 0.15, 0.15];

    const lines = wrapText(text, maxWidth, fontSize, isBold);
    let currentY = startY;
    for (const line of lines) {
      this.drawText(line, x, currentY, fontSize, isBold, isItalic, resolvedColor);
      currentY -= lineHeight;
    }
    return currentY;
  }

  build(): Uint8Array {
    const totalPages = this.pages.length;
    // Add page numbers in footer
    for (let p = 0; p < totalPages; p++) {
      this.currentPage = p;
      this.drawLine(45, 45, 550, 45, [0.8, 0.8, 0.8], 0.5);
      this.drawText("InterviU - Platform Latihan Wawancara Kerja", 45, 32, 8, false, true, [0.5, 0.5, 0.5]);
      this.drawText(`Halaman ${p + 1} dari ${totalPages}`, 485, 32, 8, false, false, [0.5, 0.5, 0.5]);
    }

    const objects: string[] = [];
    let nextObj = 1;

    const catalogObj = nextObj++;
    const pagesObj = nextObj++;
    const fontRegularObj = nextObj++;
    const fontBoldObj = nextObj++;
    const fontItalicObj = nextObj++;

    const pageObjs: number[] = [];
    const contentObjs: number[] = [];

    for (let i = 0; i < totalPages; i++) {
      pageObjs.push(nextObj++);
      contentObjs.push(nextObj++);
    }

    objects[catalogObj] = `<< /Type /Catalog /Pages ${pagesObj} 0 R >>`;
    objects[pagesObj] = `<< /Type /Pages /Kids [${pageObjs.map((id) => `${id} 0 R`).join(" ")}] /Count ${totalPages} >>`;
    objects[fontRegularObj] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
    objects[fontBoldObj] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";
    objects[fontItalicObj] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique >>";

    for (let i = 0; i < totalPages; i++) {
      const pId = pageObjs[i];
      const cId = contentObjs[i];
      const streamContent = this.pages[i];
      const streamBytes = Buffer.from(streamContent, "utf-8");

      objects[pId] = `<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${this.width} ${this.height}] /Contents ${cId} 0 R /Resources << /Font << /F1 ${fontRegularObj} 0 R /F2 ${fontBoldObj} 0 R /F3 ${fontItalicObj} 0 R >> >> >>`;
      objects[cId] = `<< /Length ${streamBytes.length} >>\nstream\n${streamContent}endstream`;
    }

    let out = "%PDF-1.4\n";
    const offsets: number[] = [0];

    for (let i = 1; i < nextObj; i++) {
      offsets[i] = Buffer.byteLength(out, "utf-8");
      out += `${i} 0 obj\n${objects[i]}\nendobj\n`;
    }

    const xrefOffset = Buffer.byteLength(out, "utf-8");
    out += `xref\n0 ${nextObj}\n`;
    out += "0000000000 65535 f \n";
    for (let i = 1; i < nextObj; i++) {
      out += `${offsets[i].toString().padStart(10, "0")} 00000 n \n`;
    }
    out += `trailer\n<< /Size ${nextObj} /Root ${catalogObj} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

    return Buffer.from(out, "utf-8");
  }
}

async function run() {
  const doc = new SimplePdf();
  doc.drawRect(45, 780, 505, 40, true, false, [0.08, 0.45, 0.8]);
  doc.drawText("InterviU - Rapor Simulasi Wawancara", 55, 795, 16, true, false, [1, 1, 1]);
  doc.drawText("Nama: Budi Lastiastono", 45, 740, 11, true, false, [0.1, 0.1, 0.1]);
  doc.drawWrapped("Ini adalah pengujian teks panjang yang akan otomatis dibungkus dengan baik tanpa terpotong batas margin kanan.", 45, 720, 500, 14, 10, false);
  
  doc.addPage();
  doc.drawText("Halaman Kedua", 45, 780, 14, true, false);

  const bytes = doc.build();
  writeFileSync("tests/fixtures/test-sample-out.pdf", bytes);
  const parsed = await extractText(new Uint8Array(bytes));
  console.log("PDF Pages extracted:", parsed.totalPages);
  console.log("PDF parsed successfully!");
}

run().catch(console.error);
