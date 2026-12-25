import { uploadData } from 'aws-amplify/storage';
import { documentStorageConfigured } from '@/features/auth/amplify-client';

export async function saveBatch(csv: File, template: File, generated: Blob) {
  if (!documentStorageConfigured) {
    throw new Error('Private storage is not configured. Your PDF was downloaded but was not saved to AWS.');
  }

  const batchId = crypto.randomUUID();
  const files = [
    { name: 'data.csv', data: csv, contentType: 'text/csv' },
    { name: 'template.pdf', data: template, contentType: 'application/pdf' },
    { name: 'generated.pdf', data: generated, contentType: 'application/pdf' },
  ];
  const results = await Promise.allSettled(files.map(file => uploadData({
    path: ({ identityId }) => {
      if (!identityId) throw new Error('An authenticated AWS identity is required.');
      return `private/${identityId}/${batchId}/${file.name}`;
    },
    data: file.data,
    options: { contentType: file.contentType },
  }).result));

  if (results.some(result => result.status === 'rejected')) {
    throw new Error('Your PDF was downloaded, but some files could not be saved to AWS. Check your storage configuration and try again.');
  }
}
