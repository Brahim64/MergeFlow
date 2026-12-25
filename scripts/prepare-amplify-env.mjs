import { writeFileSync } from 'node:fs';

const keys = [
  'NEXT_PUBLIC_COGNITO_USER_POOL_ID',
  'NEXT_PUBLIC_COGNITO_CLIENT_ID',
  'NEXT_PUBLIC_COGNITO_DOMAIN',
  'NEXT_PUBLIC_AUTH_REDIRECT_URL',
];
const storageKeys = [
  'NEXT_PUBLIC_COGNITO_IDENTITY_POOL_ID',
  'NEXT_PUBLIC_DOCUMENTS_BUCKET',
  'NEXT_PUBLIC_DOCUMENTS_BUCKET_REGION',
];

if (storageKeys.some(key => process.env[key]?.trim())) {
  for (const key of storageKeys) {
    if (!process.env[key]?.trim()) throw new Error('Missing Amplify storage variable: ' + key);
  }
  keys.push(...storageKeys);
}

for (const key of keys) {
  if (!process.env[key]?.trim()) throw new Error('Missing Amplify build variable: ' + key);
}

const domain = process.env.NEXT_PUBLIC_COGNITO_DOMAIN;
if (!/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(domain) || /^cognito-idp\./i.test(domain)) {
  throw new Error('NEXT_PUBLIC_COGNITO_DOMAIN must be the managed login hostname without a scheme or path.');
}

writeFileSync('.env.production', keys.map(key => key + '=' + JSON.stringify(process.env[key])).join('\n') + '\n');
