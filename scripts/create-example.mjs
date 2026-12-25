import { writeFileSync } from 'node:fs';

// Create a small, dependency-free sample template for the example CSV.
const content = [
  '0.14 0.29 0.24 RG 3 w 30 30 782 535 re S',
  '0.14 0.29 0.24 rg',
  'BT /F1 30 Tf 60 490 Td (Certificate of Completion) Tj ET',
  'BT /F1 12 Tf 60 455 Td (Recipient) Tj ET',
  'BT /F1 12 Tf 60 90 Td (Certificate Studio - Example Template) Tj ET',
].join('\n');
const objects = [
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
];
let pdf = '%PDF-1.4\n';
const offsets = [0];
for (let i = 0; i < objects.length; i++) {
  offsets.push(Buffer.byteLength(pdf));
  pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
}
const xref = Buffer.byteLength(pdf);
pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
pdf += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
writeFileSync(new URL('../public/examples/template.pdf', import.meta.url), pdf);
