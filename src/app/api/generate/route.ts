import { generateDocuments, InputError } from '@/features/document-generation/generate';
import { PdfInputError } from '@/features/document-generation/pdf';
import { verifyAccessToken } from '@/features/auth/verify-token';
import { readGenerationForm } from '@/features/document-generation/read-form';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const hasAuthorization = request.headers.has('authorization');
  const user = hasAuthorization ? await verifyAccessToken(request) : null;
  if (hasAuthorization && !user) {
    return Response.json({ error: 'Your session is invalid. Please sign in again.' }, { status: 401 });
  }
  let form: FormData;
  try {
    form = await readGenerationForm(request);
  } catch (error) {
    if (error instanceof InputError) return Response.json({ error: error.message }, { status: error.status });
    return Response.json({ error: 'Invalid multipart request.' }, { status: 400 });
  }
  try {
    const bytes = await generateDocuments(form, Boolean(user));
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
