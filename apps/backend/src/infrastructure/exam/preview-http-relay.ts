import type { PreviewRequest, PreviewResponse } from '#domain/repository/exam/exam-preview.repository.js';

const RELAY_TIMEOUT_MS = 30_000;
const MAX_RESPONSE_LENGTH = 200_000;

function relayFailure(error: unknown): PreviewResponse {
  const timedOut = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
  return {
    status: 0,
    contentType: null,
    body: timedOut ? '서버 응답 시간이 초과되었습니다.' : '서버에 연결하지 못했습니다. 서버가 실행 중인지 확인하세요.',
    durationMs: 0,
  };
}

export async function relayPreviewRequest(baseUrl: string, request: PreviewRequest): Promise<PreviewResponse> {
  const startedAt = Date.now();
  const hasBody = request.body !== null && request.method !== 'GET';
  try {
    const response = await fetch(`${baseUrl}${request.path}`, {
      method: request.method,
      headers: hasBody ? { 'Content-Type': request.contentType ?? 'application/json' } : {},
      body: hasBody ? request.body : undefined,
      redirect: 'manual',
      signal: AbortSignal.timeout(RELAY_TIMEOUT_MS),
    });
    const body = await response.text();
    return {
      status: response.status,
      contentType: response.headers.get('content-type'),
      body: body.slice(0, MAX_RESPONSE_LENGTH),
      durationMs: Date.now() - startedAt,
    };
  } catch (error) {
    return relayFailure(error);
  }
}
