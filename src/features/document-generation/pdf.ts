import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { FontName } from '@/lib/fonts';
import type { DataRow, FieldPlacement } from '@/lib/types';

export class PdfInputError extends Error {}

// Each record gets a copy of every template page. Text is placed on page one.
export async function generatePdf(template: Uint8Array, rows: DataRow[], fields: FieldPlacement[], firstPageOnly = false) {
  let source: PDFDocument;
  try {
    source = await PDFDocument.load(template);
  } catch {
    throw new PdfInputError('The PDF template could not be read. Use a valid, unencrypted PDF.');
  }
  if (!source.getPageCount()) throw new Error('The template has no pages.');
  const output = await PDFDocument.create();
  output.registerFontkit(fontkit);
  const fonts = new Map<FontName, PDFFont>();
  for (const field of fields) {
    if (fonts.has(field.font)) continue;
    if (field.font === 'NotoSansArabic') {
      const bytes = await readFile(path.join(process.cwd(), 'public/fonts/NotoSansArabic-Regular.ttf'));
      fonts.set(field.font, await output.embedFont(bytes, { subset: true }));
    } else {
      fonts.set(field.font, await output.embedFont(StandardFonts[field.font]));
    }
  }
  const characterSets = new Map([...fonts].map(([name, font]) => [name, new Set(font.getCharacterSet())]));
  for (const [rowIndex, row] of rows.entries()) {
    const pages = await output.copyPages(source, firstPageOnly ? [0] : source.getPageIndices());
    for (const page of pages) output.addPage(page);
    const first = pages[0];
    const box = first.getCropBox();
    for (const field of fields) {
      const font = fonts.get(field.font)!;
      const characters = characterSets.get(field.font)!;
      const value = row[field.column] ?? '';
      const lines: string[] = [];
      for (const paragraph of value.split(/\r?\n/)) {
        let line = '';
        for (const char of paragraph) {
          if (!characters.has(char.codePointAt(0)!)) {
            const code = 'U+' + char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0');
            throw new PdfInputError('Row ' + (rowIndex + 1) + ', column "' + field.column + '": the selected font cannot encode ' + code + '. For Arabic text, choose Noto Sans Arabic.');
          }
          if (line && font.widthOfTextAtSize(line + char, field.size) > field.width) {
            lines.push(line);
            line = '';
          }
          line += char;
        }
        lines.push(line);
      }
      const maxLines = Math.max(0, Math.floor(field.height / (field.size * 1.2)));
      for (const [index, line] of lines.slice(0, maxLines).entries()) {
        first.drawText(line, { x: box.x + field.x, y: box.y + field.y + field.height - field.size - index * field.size * 1.2, size: field.size, font, color: rgb(0.08, 0.12, 0.2) });
      }
    }
  }
  return output.save();
}
