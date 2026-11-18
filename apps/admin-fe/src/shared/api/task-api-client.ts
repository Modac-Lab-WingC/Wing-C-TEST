import { loadTaskApiCredentials, type TaskApiCredentials } from '@/shared/api/task-api-credentials';

const UNAUTHORIZED_STATUS = 401;
const NOT_FOUND_STATUS = 404;
const LOGIN_CHECK_PATH = '/builds?limit=1';

export class TaskApiError extends Error {
  readonly status: number;
  readonly code: string | null;

  constructor(status: number, message: string, code: string | null = null) {
    super(message);
    this.name = 'TaskApiError';
    this.status = status;
    this.code = code;
  }
}

interface ErrorBody {
  error?: { code?: unknown; message?: unknown };
}

export function isTaskApiUnauthorized(error: unknown): boolean {
  return error instanceof TaskApiError && error.status === UNAUTHORIZED_STATUS;
}

export function isTaskApiNotFound(error: unknown): boolean {
  return error instanceof TaskApiError && error.status === NOT_FOUND_STATUS;
}

function baseUrl(): string {
  const value = (import.meta.env.VITE_TASK_API_BASE_URL ?? '').trim().replace(/\/+$/, '');
  if (value === '') {
    throw new TaskApiError(0, 'VITE_TASK_API_BASE_URL 이 설정되지 않았습니다.', 'not_configured');
  }
  return value;
}

function basicAuthorization({ username, password }: TaskApiCredentials): string {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  return `Basic ${btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''))}`;
}

async function toTaskApiError(response: Response): Promise<TaskApiError> {
  const fallback =
    response.status === UNAUTHORIZED_STATUS
      ? 'Task API 계정이 맞지 않습니다.'
      : `Task API 요청이 실패했습니다 (${String(response.status)})`;
  try {
    const { error } = (await response.json()) as ErrorBody;
    const code = typeof error?.code === 'string' ? error.code : null;
    const message = typeof error?.message === 'string' && error.message !== '' ? error.message : fallback;
    return new TaskApiError(response.status, message, code);
  } catch {
    return new TaskApiError(response.status, fallback);
  }
}

function isAbortError(reason: unknown): boolean {
  return reason instanceof DOMException && reason.name === 'AbortError';
}

async function send(path: string, credentials: TaskApiCredentials, signal?: AbortSignal): Promise<Response> {
  const headers = new Headers({ Accept: 'application/json', Authorization: basicAuthorization(credentials) });
  const url = `${baseUrl()}${path}`;
  try {
    return await fetch(url, { headers, credentials: 'omit', signal });
  } catch (reason) {
    if (isAbortError(reason)) {
      throw reason;
    }
    throw new TaskApiError(0, 'Task API 에 연결하지 못했습니다. 주소와 CORS 허용 목록을 확인하세요.', 'network_error');
  }
}

function requireCredentials(): TaskApiCredentials {
  const credentials = loadTaskApiCredentials();
  if (credentials === null) {
    throw new TaskApiError(UNAUTHORIZED_STATUS, 'Task API 계정으로 로그인하세요.', 'login_required');
  }
  return credentials;
}

export async function taskApiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await send(path, requireCredentials(), signal);
  if (!response.ok) {
    throw await toTaskApiError(response);
  }
  return (await response.json()) as T;
}

export async function verifyTaskApiCredentials(credentials: TaskApiCredentials): Promise<void> {
  const response = await send(LOGIN_CHECK_PATH, credentials);
  if (!response.ok) {
    throw await toTaskApiError(response);
  }
}
