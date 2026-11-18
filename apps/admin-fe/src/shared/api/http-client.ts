// ! 모든 API 호출은 여기를 거친다. /api 는 Vite proxy(로컬) 또는 nginx(compose) 가 backend 로 넘긴다.
const API_PREFIX = '/api';

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

export async function getJson<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('Accept', 'application/json');

  const response = await fetch(`${API_PREFIX}${path}`, { ...init, headers });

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
  const response = await fetch(`${API_PREFIX}${path}`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const fallback = `POST ${path} 실패 (${String(response.status)})`;
    throw new HttpError(response.status, await errorMessageOf(response, fallback));
  }

  return (await response.json()) as T;
}
