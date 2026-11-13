// ! 모든 API 호출은 여기를 거친다. /api 는 Vite proxy(로컬) 또는 nginx(compose) 가 backend 로 넘긴다.
const API_PREFIX = '/api';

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

async function toHttpError(response: Response, fallback: string): Promise<HttpError> {
  try {
    const { error } = (await response.json()) as ApiErrorBody;
    const code = typeof error?.code === 'string' ? error.code : null;
    const message = typeof error?.message === 'string' && error.message !== '' ? error.message : fallback;
    return new HttpError(response.status, message, code);
  } catch {
    return new HttpError(response.status, fallback);
  }
}

const BAD_GATEWAY = 502;
const SERVICE_UNAVAILABLE = 503;
const GATEWAY_TIMEOUT = 504;
const RETRYABLE_STATUSES = new Set([BAD_GATEWAY, SERVICE_UNAVAILABLE, GATEWAY_TIMEOUT]);
const MAX_GET_ATTEMPTS = 4;
const RETRY_DELAY_MS = 700;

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
  let response = await fetch(url, init);
  for (let attempt = 1; attempt < MAX_GET_ATTEMPTS && RETRYABLE_STATUSES.has(response.status); attempt += 1) {
    await wait(RETRY_DELAY_MS * attempt, init.signal);
    response = await fetch(url, init);
  }
  return response;
}

export async function getJson<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('Accept', 'application/json');

  const response = await fetchWithRetry(`${API_PREFIX}${path}`, { ...init, headers });

  if (!response.ok) {
    throw await toHttpError(response, `GET ${path} 실패 (${String(response.status)})`);
  }

  return (await response.json()) as T;
}

const NO_CONTENT = 204;

export async function sendJson<T>(
  method: 'POST' | 'PUT',
  path: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(`${API_PREFIX}${path}`, {
    method,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    throw await toHttpError(response, `${method} ${path} 실패 (${String(response.status)})`);
  }

  if (response.status === NO_CONTENT) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
