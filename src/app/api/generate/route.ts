import { generateDocuments, InputError } from '@/features/document-generation/generate';
import { PdfInputError } from '@/features/document-generation/pdf';
import { verifyAccessToken } from '@/features/auth/verify-token';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!await verifyAccessToken(request)) {
    return Response.json({ error: 'Please sign in to generate documents.' }, { status: 401 });
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: 'Invalid multipart request.' }, { status: 400 });
  }
  try {
    const bytes = await generateDocuments(form);
    return new Response(new Uint8Array(bytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="merged-documents.pdf"',
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    if (error instanceof InputError) return Response.json({ error: error.message }, { status: error.status });
    if (error instanceof PdfInputError) return Response.json({ error: error.message }, { status: 400 });
    console.error('Document generation failed:', error);
    return Response.json({ error: 'Could not generate the PDF. Check the template and font support.' }, { status: 500 });
  }
}
