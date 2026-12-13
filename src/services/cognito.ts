import type { CampusUser, CognitoSession } from '../types/ride';

const SESSION_STORAGE_KEY = 'sharedride_cognito_session';

export interface CognitoConfig {
  region: string;
  userPoolId: string;
  clientId: string;
  domain: string;
}

export function getCognitoConfig(): CognitoConfig {
  const env =
    typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : ({} as Record<string, string>);
  return {
    region: String(env.VITE_COGNITO_REGION ?? '').trim(),
    userPoolId: String(env.VITE_COGNITO_USER_POOL_ID ?? '').trim(),
    clientId: String(env.VITE_COGNITO_CLIENT_ID ?? '').trim(),
    domain: String(env.VITE_COGNITO_DOMAIN ?? '').trim().replace(/\/+$/, ''),
  };
}

export function isCognitoConfigured(): boolean {
  const cfg = getCognitoConfig();
  return Boolean(cfg.region && cfg.clientId);
}

export function getCampusDomainsFromEnv(): string[] | undefined {
  const env =
    typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : ({} as Record<string, string>);
  const raw = String(env.VITE_CAMPUS_EMAIL_DOMAINS ?? '').trim();
  if (!raw) return undefined;
  return raw
    .split(',')
    .map((d) => d.trim().toLowerCase().replace(/^@/, ''))
    .filter(Boolean);
}

export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function userFromIdToken(idToken: string, fallbackEmail: string): CampusUser {
  const claims = decodeJwtPayload(idToken);
  return {
    sub: String(claims?.sub ?? ''),
    email: String(claims?.email ?? fallbackEmail),
    name: typeof claims?.name === 'string' ? claims.name : undefined,
    emailVerified: claims?.email_verified === true,
  };
}

export function getStoredCognitoSession(): CognitoSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as CognitoSession;
    if (!session.idToken || Date.now() >= session.expiresAt) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function saveCognitoSession(session: CognitoSession): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

export function clearCognitoSession(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(SESSION_STORAGE_KEY);
}

async function callCognitoIdp(
  targetAction: string,
  body: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const cfg = getCognitoConfig();
  if (!cfg.region || !cfg.clientId) {
    throw new Error(
      'Amazon Cognito is not configured. Set VITE_COGNITO_REGION and VITE_COGNITO_CLIENT_ID in your .env file.'
    );
  }

  const endpoint = `https://cognito-idp.${cfg.region}.amazonaws.com/`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-amz-json-1.1',
      'X-Amz-Target': `AWSCognitoIdentityProviderService.${targetAction}`,
    },
    body: JSON.stringify(body),
  });

  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const message =
      (typeof data.message === 'string' && data.message) ||
      (typeof data.Message === 'string' && data.Message) ||
      `Cognito request failed (${response.status}).`;
    throw new Error(message);
  }
  return data;
}

export async function signInWithCognito(
  email: string,
  password: string
): Promise<CognitoSession> {
  const cfg = getCognitoConfig();
  const data = await callCognitoIdp('InitiateAuth', {
    AuthFlow: 'USER_PASSWORD_AUTH',
    ClientId: cfg.clientId,
    AuthParameters: {
      USERNAME: email.trim().toLowerCase(),
      PASSWORD: password,
    },
  });

  const authResult = (data.AuthenticationResult ?? {}) as Record<string, unknown>;
  const idToken = String(authResult.IdToken ?? '');
  const accessToken = String(authResult.AccessToken ?? '');
  const refreshToken =
    typeof authResult.RefreshToken === 'string' ? authResult.RefreshToken : undefined;
  const expiresInSec = Number(authResult.ExpiresIn ?? 3600);

  if (!idToken || !accessToken) {
    throw new Error('Cognito did not return valid authentication tokens.');
  }

  const session: CognitoSession = {
    idToken,
    accessToken,
    refreshToken,
    expiresAt: Date.now() + expiresInSec * 1000,
    user: userFromIdToken(idToken, email.trim().toLowerCase()),
  };

  saveCognitoSession(session);
  return session;
}

export async function signUpWithCognito(
  email: string,
  password: string,
  fullName: string
): Promise<{ userConfirmed: boolean; deliveryDestination?: string }> {
  const cfg = getCognitoConfig();
  const normalizedEmail = email.trim().toLowerCase();
  const data = await callCognitoIdp('SignUp', {
    ClientId: cfg.clientId,
    Username: normalizedEmail,
    Password: password,
    UserAttributes: [
      { Name: 'email', Value: normalizedEmail },
      ...(fullName.trim() ? [{ Name: 'name', Value: fullName.trim() }] : []),
    ],
  });

  const details = (data.CodeDeliveryDetails ?? {}) as Record<string, unknown>;
  return {
    userConfirmed: Boolean(data.UserConfirmed),
    deliveryDestination:
      typeof details.Destination === 'string' ? details.Destination : undefined,
  };
}

export async function confirmSignUpWithCognito(
  email: string,
  confirmationCode: string
): Promise<void> {
  const cfg = getCognitoConfig();
  await callCognitoIdp('ConfirmSignUp', {
    ClientId: cfg.clientId,
    Username: email.trim().toLowerCase(),
    ConfirmationCode: confirmationCode.trim(),
  });
}

export function buildCognitoHostedUiUrl(): string | null {
  const cfg = getCognitoConfig();
  if (!cfg.domain || !cfg.clientId || typeof window === 'undefined') {
    return null;
  }
  const baseDomain = cfg.domain.startsWith('https://') ? cfg.domain : `https://${cfg.domain}`;
  const redirectUri = window.location.origin;
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    response_type: 'token',
    scope: 'email openid profile',
    redirect_uri: redirectUri,
  });
  return `${baseDomain}/login?${params.toString()}`;
}

export function parseHostedUiHashCallback(): CognitoSession | null {
  if (typeof window === 'undefined' || !window.location.hash) return null;
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash.includes('id_token=')) return null;

  const params = new URLSearchParams(hash);
  const idToken = params.get('id_token');
  const accessToken = params.get('access_token');
  const expiresInSec = Number(params.get('expires_in') ?? '3600');

  if (!idToken || !accessToken) return null;

  const session: CognitoSession = {
    idToken,
    accessToken,
    expiresAt: Date.now() + expiresInSec * 1000,
    user: userFromIdToken(idToken, ''),
  };

  saveCognitoSession(session);
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
  return session;
}
