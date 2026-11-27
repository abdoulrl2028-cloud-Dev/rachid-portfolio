const WIN_ANSI: Record<string, string> = {
  á: "\\341",
  à: "\\340",
  â: "\\342",
  ã: "\\343",
  é: "\\351",
  è: "\\350",
  ê: "\\352",
  í: "\\355",
  ó: "\\363",
  ò: "\\362",
  ô: "\\364",
  õ: "\\365",
  ú: "\\372",
  ù: "\\371",
  ç: "\\347",
  Á: "\\301",
  À: "\\300",
  Â: "\\302",
  Ã: "\\303",
  É: "\\311",
  Ê: "\\312",
  Í: "\\315",
  Ó: "\\323",
  Ô: "\\324",
  Õ: "\\325",
  Ú: "\\332",
  Ç: "\\307",
  "•": "-",
  "·": "-",
  "—": "-",
  "–": "-",
};

function escapePdf(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[^\x20-\x7e]/g, (char) => WIN_ANSI[char] ?? "?");
}

function wrap(text: string, width = 92): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > width) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function buildPdf(lines: string[]): Uint8Array {
  const wrapped = lines.flatMap((line) => (line === "" ? [""] : wrap(line)));
  const pages: string[][] = [];
  for (let index = 0; index < wrapped.length; index += 46) {
    pages.push(wrapped.slice(index, index + 46));
  }
  const objects: string[] = [];
  const pageIds: number[] = [];
  let nextId = 3;
  const fontId = 3;
  nextId = 4;
  for (const page of pages.length ? pages : [[""]]) {
    const contentId = nextId++;
    const pageId = nextId++;
    pageIds.push(pageId);
    const commands = page
      .map((line, lineIndex) => {
        const y = 800 - lineIndex * 16;
        return `BT /F1 11 Tf 48 ${y} Td (${escapePdf(line)}) Tj ET`;
      })
      .join("\n");
    objects[contentId] = `<< /Length ${commands.length} >>\nstream\n${commands}\nendstream`;
    objects[pageId] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Contents ${contentId} 0 R /Resources << /Font << /F1 ${fontId} 0 R >> >> >>`;
  }
  const kids = pageIds.map((id) => `${id} 0 R`).join(" ");
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = `<< /Type /Pages /Count ${pageIds.length} /Kids [${kids}] >>`;
  objects[fontId] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (let id = 1; id < objects.length; id += 1) {
    if (!objects[id]) continue;
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xref = pdf.length;
  const size = objects.length;
  pdf += `xref\n0 ${size}\n`;
  pdf += "0000000000 65535 f \n";
  for (let id = 1; id < size; id += 1) {
    pdf += `${String(offsets[id] || 0).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${size} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(pdf);
}
