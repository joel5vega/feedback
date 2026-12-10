// Lógica del informe: fusionar feedback con el texto original y exportar a .docx.
import { CATEGORIES, SUBJECTS, subjectLabel } from "./data.js";

const order = (s) => SUBJECTS.findIndex((x) => x.id === s);

/** Texto final de una celda: feedback por asignatura, o el original si no hay ninguno. */
export function mergeCell(student, base, feedback, catId, keepOriginal) {
  const original = base[student.id]?.original?.[catId] ?? "";
  const items = feedback
    .filter((f) => f.studentId === student.id && f[catId])
    .sort((a, b) => order(a.subject) - order(b.subject))
    .map((f) => `${subjectLabel(f.subject)}: ${f[catId]}`);
  if (!items.length) return original;
  return (keepOriginal && original ? [original, ...items] : items).join("\n");
}

/** Construye y descarga el .docx a partir de las filas ya editadas. rows = [{student, tag, cells:[4 textos]}] */
export function downloadDocx(rows) {
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, PageOrientation, AlignmentType } = window.docx;
  const widths = [500, 2400, 3100, 3100, 2900, 3398]; // suma = ancho útil horizontal
  const cell = (children, w, bold) => new TableCell({
    width: { size: w, type: WidthType.DXA },
    margins: { top: 60, bottom: 60, left: 90, right: 90 },
    children,
  });
  const para = (text, o = {}) => new Paragraph({ children: [new TextRun({ text, size: 17, ...o })] });
  const multi = (text) => text.split("\n").map((t) => para(t));

  const header = new TableRow({
    tableHeader: true,
    children: ["N.º", "Nombre del estudiante", ...CATEGORIES.map((c) => `${c.label}\n${c.hint}`)].map((t, i) =>
      cell(t.split("\n").map((l, k) => para(l, { bold: k === 0 })), widths[i])),
  });
  const body = rows.map((r) => new TableRow({
    children: [
      cell([para(String(r.student.n))], widths[0]),
      cell([para(r.student.name), para(r.tag, { italics: true })], widths[1]),
      ...r.cells.map((t, i) => cell(multi(t), widths[i + 2])),
    ],
  }));

  const doc = new Document({
    sections: [{
      properties: { page: {
        size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE },
        margin: { top: 720, bottom: 720, left: 720, right: 720 },
      } },
      children: [
        new Paragraph({ children: [new TextRun({ text: "COPLAN | LUZ A LAS NACIONES • NIVEL PRIMARIO", bold: true, size: 20 })] }),
        new Paragraph({ children: [new TextRun({ text: "Informe individual de estudiantes — Gestión 2026", bold: true, size: 28 })] }),
        new Paragraph({ children: [new TextRun({ text: "Nivel / Curso: 5to A de primaria    Elaborado por: Betania Tenorio Pacheco", size: 18 })], spacing: { after: 160 } }),
        new Table({ width: { size: 15398, type: WidthType.DXA }, columnWidths: widths, rows: [header, ...body] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 160 },
          children: [new TextRun({ text: "USO INTERNO CONFIDENCIAL | Gestión 2026 → 2027", size: 16, color: "777777" })] }),
      ],
    }],
  });

  Packer.toBlob(doc).then((blob) => {
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "Informe_5to_A_2026.docx" });
    a.click();
    URL.revokeObjectURL(a.href);
  });
}
