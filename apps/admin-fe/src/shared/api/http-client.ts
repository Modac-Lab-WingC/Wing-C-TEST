// ! 모든 API 호출은 여기를 거친다. /api 는 Vite proxy(로컬) 또는 nginx(compose) 가 backend 로 넘긴다.
import {
  type AdminCredentials,
  basicAuthorization,
  discardAdminCredentials,
  loadAdminCredentials,
} from '@/shared/api/admin-credentials';

const API_PREFIX = '/api';
const UNAUTHORIZED_STATUS = 401;
const LOGIN_CHECK_PATH = '/health';

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

function requireCredentials(): AdminCredentials {
  const credentials = loadAdminCredentials();
  if (credentials === null) {
    throw new HttpError(UNAUTHORIZED_STATUS, '관리자 계정으로 로그인하세요.');
  }
  return credentials;
}

async function send(path: string, credentials: AdminCredentials, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  headers.set('Authorization', basicAuthorization(credentials));

  const response = await fetch(`${API_PREFIX}${path}`, { ...init, headers, credentials: 'omit' });
  if (response.status === UNAUTHORIZED_STATUS) {
    discardAdminCredentials(credentials);
  }
  return response;
}

export async function getJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await send(path, requireCredentials(), init);

  if (!response.ok) {
    throw new HttpError(response.status, `GET ${path} 실패 (${String(response.status)})`);
  }

  return (await response.json()) as T;
}

async function errorMessageOf(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { error?: { message?: unknown } };
    return typeof body.error?.message === 'string' ? body.error.message : fallback;
  } catch {
    return fallback;
  }
}

export async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await send(path, requireCredentials(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const fallback = `POST ${path} 실패 (${String(response.status)})`;
    throw new HttpError(response.status, await errorMessageOf(response, fallback));
  }

  return (await response.json()) as T;
}

export async function verifyCredentials(credentials: AdminCredentials): Promise<void> {
  const response = await send(LOGIN_CHECK_PATH, credentials);

  if (!response.ok) {
    const message =
      response.status === UNAUTHORIZED_STATUS
        ? '아이디나 비밀번호가 맞지 않습니다.'
        : `로그인을 확인하지 못했습니다 (${String(response.status)})`;
    throw new HttpError(response.status, message);
  }
}
