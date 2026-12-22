import type { Env } from './env.ts';

interface AccessClaims {
  iss: string;
  aud: string[];
  exp: number;
}

export async function hasValidAccessToken(request: Request, env: Env): Promise<boolean> {
  const accessToken = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!env.ACCESS_TEAM_URL || !env.ACCESS_AUDIENCE || !accessToken) return false;
  try {
    const [encodedHeader, encodedClaims, encodedSignature] = accessToken.split('.');
    const signingKey = await findSigningKey(decodeJson(encodedHeader), env);
    if (!signingKey) return false;
    const isSignatureValid = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      signingKey,
      decodeBase64Url(encodedSignature),
      new TextEncoder().encode(`${encodedHeader}.${encodedClaims}`)
    );
    return isSignatureValid && areClaimsValid(decodeJson(encodedClaims), env);
  } catch (error) {
    console.error('Access token check failed', error);
    return false;
  }
}

async function findSigningKey(
  tokenHeader: { alg: string; kid: string },
  env: Env
): Promise<CryptoKey | null> {
  if (tokenHeader.alg !== 'RS256') return null;
  const response = await fetch(`${env.ACCESS_TEAM_URL}/cdn-cgi/access/certs`);
  const { keys } = (await response.json()) as { keys: (JsonWebKey & { kid: string })[] };
  const publicKey = keys.find((key) => key.kid === tokenHeader.kid);
  if (!publicKey) return null;
  return crypto.subtle.importKey(
    'jwk',
    publicKey,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  );
}

function areClaimsValid(claims: AccessClaims, env: Env): boolean {
  return (
    claims.iss === env.ACCESS_TEAM_URL &&
    claims.aud.includes(env.ACCESS_AUDIENCE) &&
    claims.exp > Date.now() / 1000
  );
}

function decodeJson(encodedValue: string) {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(encodedValue)));
}

function decodeBase64Url(encodedValue: string) {
  const binaryValue = atob(encodedValue.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(binaryValue, (character) => character.charCodeAt(0));
}
