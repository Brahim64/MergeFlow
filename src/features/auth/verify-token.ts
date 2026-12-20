import { CognitoJwtVerifier } from 'aws-jwt-verify';

let verifier: ReturnType<typeof CognitoJwtVerifier.create> | undefined;

export async function verifyAccessToken(request: Request) {
  const token = request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
  const userPoolId = process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID;
  const clientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;
  if (!token || !userPoolId || !clientId) return null;
  try {
    verifier ??= CognitoJwtVerifier.create({ userPoolId, clientId, tokenUse: 'access' });
    return await verifier.verify(token);
  } catch {
    return null;
  }
}
