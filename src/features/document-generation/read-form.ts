import { MAX_REQUEST_BYTES } from '@/lib/generation-limits';
import { InputError } from './generate';

export async function readGenerationForm(request: Request): Promise<FormData> {
  const contentType = request.headers.get('content-type');
  if (!contentType?.toLowerCase().startsWith('multipart/form-data')) {
    throw new InputError('A multipart request is required.');
  }
  const length = request.headers.get('content-length');
  if (length && Number(length) > MAX_REQUEST_BYTES) {
    throw new InputError('Upload exceeds the request size limit.', 413);
  }
  if (!request.body) throw new InputError('A multipart request is required.');

  const reader = request.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_REQUEST_BYTES) {
        await reader.cancel();
        throw new InputError('Upload exceeds the request size limit.', 413);
      }
      chunks.push(new Uint8Array(value));
    }
  } finally {
    reader.releaseLock();
  }
  return new Response(new Blob(chunks), { headers: { 'content-type': contentType } }).formData();
}
