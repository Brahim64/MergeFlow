# MergeFlow

The interface uses shadcn/ui components and Tailwind CSS. Component source lives in `src/components/ui`, and theme tokens live in `src/app/globals.css`. The shadcn configuration is in `components.json`.

A Next.js App Router workspace for generating personalized documents from a CSV and a PDF template. Each CSV record receives a copy of the template. The result downloads as one combined PDF.

## Getting started

Install Node.js 20.9 or later, then run the following commands in this folder.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Upload `examples/students.csv` and `examples/template.pdf` to try the flow. The example PDF can be recreated with `node scripts/create-example.mjs`.

## Field placement

Drag CSV columns onto the first template page, or use the add button beside each column. Move placed boxes by dragging them and resize them with the bottom-right handle. Select a box to edit its X, Y, width, height and font size in the sidebar. Measurements are in PDF points, with X and Y measured from the bottom-left of the page. The preview uses the first CSV record. Text wraps to the box width and is limited by its height. All template pages are copied for each record. The preview currently displays the page without its rotation setting.

## Structure

- `src/app` contains the page composition, layout, styles and HTTP route.
- `src/features/document-workspace` manages uploads, generation requests and downloads.
- `src/features/field-editor` contains the PDF preview, field controls and layout interaction hooks.
- `src/features/document-generation` validates generation requests and renders PDFs.
- `src/components/ui` contains the shadcn/ui primitives.
- `src/lib/csv.ts` parses and validates CSV records.
- `src/lib/types.ts` defines shared data types.
- `examples` contains sample input files.
- `scripts` contains the example template generator.

Each field has a text font selector with Helvetica, Times Roman and Courier variants, plus the embedded Noto Sans Arabic font. Select Noto Sans Arabic for Arabic text. The selected font is used in the preview and PDF output.

## Libraries

Next.js, React and TypeScript provide the application foundation. Papa Parse handles CSV, pdf-lib writes PDFs, Zod validates request data, and Lucide supplies icons. ExcelJS and docx are installed for future Excel input and Word document generation. Their application flows are not implemented yet.

## Current limits

The API accepts up to 1,000 records, 5 MB of CSV and 15 MB of PDF per request. Standard PDF fonts support WinAnsi characters. Noto Sans Arabic is bundled under the SIL Open Font License in `public/fonts`. Other scripts may require additional fonts. Text placement is manual and long values can be truncated to fit. The template must be an unencrypted PDF supported by pdf-lib. Files are processed in memory and are not intentionally persisted by the application.

For production, add authentication, request limits at the reverse proxy, rate limiting and a background job queue for large batches. The request size checks run after multipart parsing.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```
