'use client';

import { Amplify } from 'aws-amplify';
import 'aws-amplify/auth/enable-oauth-listener';

const userPoolId = process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID;
const userPoolClientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;
const domain = process.env.NEXT_PUBLIC_COGNITO_DOMAIN;
const redirectUrl = process.env.NEXT_PUBLIC_AUTH_REDIRECT_URL ??
  (process.env.NODE_ENV === 'development' ? 'http://localhost:3000/' : undefined);

// Cognito OAuth requires the managed login hostname, without a scheme or path.
const validDomain = Boolean(
  domain && /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(domain)
    && !/^cognito-idp\./i.test(domain)
);

export const authConfigured = Boolean(userPoolId && userPoolClientId && validDomain && redirectUrl);

if (authConfigured) {
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: userPoolId!,
        userPoolClientId: userPoolClientId!,
        loginWith: {
          email: true,
          oauth: {
            domain: domain!,
            scopes: ['openid', 'email', 'profile'],
            redirectSignIn: [redirectUrl!],
            redirectSignOut: [redirectUrl!],
            responseType: 'code',
          },
        },
      },
    },
  });
}
