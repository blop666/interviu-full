import { extractText } from "unpdf";

// Minimal PDF generator in pure TypeScript
function createMinimalPdf(): Uint8Array {
  const content = `BT /F1 16 Tf 50 780 Td (InterviU - Rapor Wawancara) Tj ET`;
  const streamBytes = Buffer.from(content, "utf-8");

  const objects: string[] = [];
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = "<< /Type /Pages /Kids [3 0 R] /Count 1 >>";
  objects[3] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>`;
  objects[4] = `<< /Length ${streamBytes.length} >>\nstream\n${content}\nendstream`;
  objects[5] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";

  let out = "%PDF-1.4\n";
  const offsets: number[] = [0];

  for (let i = 1; i <= 5; i++) {
    offsets[i] = Buffer.byteLength(out, "utf-8");
    out += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = Buffer.byteLength(out, "utf-8");
  out += "xref\n0 6\n";
  out += "0000000000 65535 f \n";
  for (let i = 1; i <= 5; i++) {
    out += `${offsets[i].toString().padStart(10, "0")} 00000 n \n`;
  }
  out += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(out, "utf-8");
}

async function test() {
  const pdfBytes = createMinimalPdf();
  const parsed = await extractText(new Uint8Array(pdfBytes));
  console.log("PDF parsed successfully! Text:", parsed.text);
}

test().catch(console.error);
