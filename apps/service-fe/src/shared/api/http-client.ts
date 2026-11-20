// ! 모든 API 호출은 여기를 거친다. /api 는 Vite proxy(로컬) 또는 nginx(compose) 가 backend 로 넘긴다.
import {
  basicAuthorization,
  discardSiteCredentials,
  loadSiteCredentials,
  type SiteCredentials,
} from '@/shared/api/site-credentials';

const API_PREFIX = '/api';
const UNAUTHORIZED = 401;
const LOGIN_CHECK_PATH = '/health';
const LOGIN_REQUIRED_CODE = 'login_required';

export class HttpError extends Error {
  readonly status: number;
  readonly code: string | null;

  constructor(status: number, message: string, code: string | null = null) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
  }
}

interface ApiErrorBody {
  error?: { code?: unknown; message?: unknown };
}

const BAD_GATEWAY = 502;
const SERVICE_UNAVAILABLE = 503;
const GATEWAY_TIMEOUT = 504;
const RETRYABLE_STATUSES = new Set([BAD_GATEWAY, SERVICE_UNAVAILABLE, GATEWAY_TIMEOUT]);
const MAX_GET_ATTEMPTS = 4;
const RETRY_DELAY_MS = 700;

export const NETWORK_ERROR_CODE = 'network_error';
export const NETWORK_ERROR_MESSAGE = '서버에 연결하지 못했습니다. 네트워크를 확인해 주세요.';
const GATEWAY_ERROR_MESSAGE = '서버가 잠시 응답하지 않습니다. 잠시 후 다시 시도해 주세요.';

function fallbackMessage(status: number, fallback: string): string {
  return RETRYABLE_STATUSES.has(status) ? GATEWAY_ERROR_MESSAGE : fallback;
}

async function toHttpError(response: Response, fallback: string): Promise<HttpError> {
  const defaultMessage = fallbackMessage(response.status, fallback);
  try {
    const { error } = (await response.json()) as ApiErrorBody;
    const code = typeof error?.code === 'string' ? error.code : null;
    const message = typeof error?.message === 'string' && error.message !== '' ? error.message : defaultMessage;
    return new HttpError(response.status, message, code);
  } catch {
    return new HttpError(response.status, defaultMessage);
  }
}

function isAbortError(reason: unknown): boolean {
  return reason instanceof DOMException && reason.name === 'AbortError';
}

async function request(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (reason) {
    if (reason instanceof TypeError && !isAbortError(reason)) {
      throw new HttpError(0, NETWORK_ERROR_MESSAGE, NETWORK_ERROR_CODE);
    }
    throw reason;
  }
}

function wait(ms: number, signal?: AbortSignal | null): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

async function fetchWithRetry(url: string, init: RequestInit): Promise<Response> {
  let response = await request(url, init);
  for (let attempt = 1; attempt < MAX_GET_ATTEMPTS && RETRYABLE_STATUSES.has(response.status); attempt += 1) {
    await wait(RETRY_DELAY_MS * attempt, init.signal);
    response = await request(url, init);
  }
  return response;
}

function requireCredentials(): SiteCredentials {
  const credentials = loadSiteCredentials();
  if (credentials === null) {
    throw new HttpError(UNAUTHORIZED, '접속 계정으로 로그인하세요.', LOGIN_REQUIRED_CODE);
  }
  return credentials;
}

function isGateRejection(response: Response): boolean {
  return response.status === UNAUTHORIZED && (response.headers.get('WWW-Authenticate') ?? '').startsWith('Basic');
}

async function gatedRequest(
  url: string,
  init: RequestInit,
  credentials: SiteCredentials,
  send: (url: string, init: RequestInit) => Promise<Response>,
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('Authorization', basicAuthorization(credentials));
  const response = await send(url, { ...init, headers, credentials: 'omit' });
  if (isGateRejection(response)) {
    discardSiteCredentials(credentials);
  }
  return response;
}

export async function getJson<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('Accept', 'application/json');

  const response = await gatedRequest(
    `${API_PREFIX}${path}`,
    { ...init, headers },
    requireCredentials(),
    fetchWithRetry,
  );

  if (!response.ok) {
    throw await toHttpError(response, `GET ${path} 실패 (${String(response.status)})`);
  }

  return (await response.json()) as T;
}

const NO_CONTENT = 204;

export interface SendOptions {
  signal?: AbortSignal;
  headers?: HeadersInit;
}

export async function sendJson<T>(
  method: 'POST' | 'PUT',
  path: string,
  body?: unknown,
  options: SendOptions = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  headers.set('Content-Type', 'application/json');
  const response = await gatedRequest(
    `${API_PREFIX}${path}`,
    { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal: options.signal },
    requireCredentials(),
    request,
  );

  if (!response.ok) {
    throw await toHttpError(response, `${method} ${path} 실패 (${String(response.status)})`);
  }

  if (response.status === NO_CONTENT) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function verifyCredentials(credentials: SiteCredentials): Promise<void> {
  const response = await gatedRequest(
    `${API_PREFIX}${LOGIN_CHECK_PATH}`,
    { headers: { Accept: 'application/json' } },
    credentials,
    request,
  );

  if (response.status === UNAUTHORIZED) {
    throw new HttpError(UNAUTHORIZED, '아이디나 비밀번호가 맞지 않습니다.');
  }
  if (!response.ok) {
    throw await toHttpError(response, `로그인을 확인하지 못했습니다 (${String(response.status)})`);
  }
}
