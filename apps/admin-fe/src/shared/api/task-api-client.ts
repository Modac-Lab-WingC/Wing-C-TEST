import {
  type AdminCredentials,
  basicAuthorization,
  discardAdminCredentials,
  loadAdminCredentials,
} from '@/shared/api/admin-credentials';

const UNAUTHORIZED_STATUS = 401;
const NOT_FOUND_STATUS = 404;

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

export function taskApiErrorCode(error: unknown): string | null {
  return error instanceof TaskApiError ? error.code : null;
}

function baseUrl(): string {
  const value = (import.meta.env.VITE_TASK_API_BASE_URL ?? '').trim().replace(/\/+$/, '');
  if (value === '') {
    throw new TaskApiError(0, 'VITE_TASK_API_BASE_URL 이 설정되지 않았습니다.', 'not_configured');
  }
  return value;
}

async function toTaskApiError(response: Response): Promise<TaskApiError> {
  const fallback =
    response.status === UNAUTHORIZED_STATUS
      ? '관리자 계정이 맞지 않습니다.'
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

interface SendOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: BodyInit;
  contentType?: string;
  accept?: string;
  signal?: AbortSignal;
}

async function fetchTaskApi(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (reason) {
    if (isAbortError(reason)) {
      throw reason;
    }
    throw new TaskApiError(0, 'Task API 에 연결하지 못했습니다. 주소와 CORS 허용 목록을 확인하세요.', 'network_error');
  }
}

function requireCredentials(): AdminCredentials {
  const credentials = loadAdminCredentials();
  if (credentials === null) {
    throw new TaskApiError(UNAUTHORIZED_STATUS, '관리자 계정으로 로그인하세요.', 'login_required');
  }
  return credentials;
}

async function send(path: string, options: SendOptions = {}): Promise<Response> {
  const credentials = requireCredentials();
  const headers = new Headers({
    Accept: options.accept ?? 'application/json',
    Authorization: basicAuthorization(credentials),
  });
  if (options.contentType !== undefined) {
    headers.set('Content-Type', options.contentType);
  }
  const url = `${baseUrl()}${path}`;
  const response = await fetchTaskApi(url, {
    method: options.method ?? 'GET',
    headers,
    body: options.body,
    credentials: 'omit',
    signal: options.signal,
  });
  if (response.status === UNAUTHORIZED_STATUS) {
    discardAdminCredentials(credentials);
  }
  return response;
}

async function request<T>(path: string, options: SendOptions): Promise<T> {
  const response = await send(path, options);
  if (!response.ok) {
    throw await toTaskApiError(response);
  }
  return (await response.json()) as T;
}

export function taskApiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  return request<T>(path, { signal });
}

export function taskApiPostJson<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, { method: 'POST', body: JSON.stringify(body), contentType: 'application/json' });
}

export function taskApiPutJson<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, { method: 'PUT', body: JSON.stringify(body), contentType: 'application/json' });
}

export function taskApiPatchJson<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, { method: 'PATCH', body: JSON.stringify(body), contentType: 'application/json' });
}

export async function taskApiDelete(path: string): Promise<void> {
  const response = await send(path, { method: 'DELETE' });
  if (!response.ok) {
    throw await toTaskApiError(response);
  }
}

export interface TaskApiStreamEvent {
  event: string;
  data: unknown;
}

function parseStreamData(lines: readonly string[]): unknown {
  const text = lines.join('\n');
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function parseStreamBlock(block: string): TaskApiStreamEvent | null {
  let event = 'message';
  const data: string[] = [];
  for (const line of block.split('\n')) {
    if (line.startsWith('event:')) {
      event = line.slice('event:'.length).trim();
    } else if (line.startsWith('data:')) {
      data.push(line.slice('data:'.length).replace(/^ /, ''));
    }
  }
  return data.length === 0 ? null : { event, data: parseStreamData(data) };
}

function takeStreamBlocks(buffer: string): { blocks: string[]; rest: string } {
  const parts = buffer.split('\n\n');
  return { blocks: parts.slice(0, -1), rest: parts.at(-1) ?? '' };
}

async function readStream(
  body: ReadableStream<Uint8Array>,
  onEvent: (event: TaskApiStreamEvent) => void,
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
    const { blocks, rest } = takeStreamBlocks(
      buffer + decoder.decode(chunk.value, { stream: true }).replace(/\r\n/g, '\n'),
    );
    buffer = rest;
    blocks.map(parseStreamBlock).forEach((event) => {
      if (event !== null) {
        onEvent(event);
      }
    });
  }
  const tail = parseStreamBlock(buffer);
  if (tail !== null) {
    onEvent(tail);
  }
}

export async function taskApiPostStream(
  path: string,
  body: unknown,
  onEvent: (event: TaskApiStreamEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  const response = await send(path, {
    method: 'POST',
    body: JSON.stringify(body),
    contentType: 'application/json',
    accept: 'text/event-stream',
    signal,
  });
  if (!response.ok) {
    throw await toTaskApiError(response);
  }
  if (response.body !== null) {
    await readStream(response.body, onEvent);
  }
}

export function taskApiPostForm<T>(path: string, form: FormData): Promise<T> {
  return request<T>(path, { method: 'POST', body: form });
}
