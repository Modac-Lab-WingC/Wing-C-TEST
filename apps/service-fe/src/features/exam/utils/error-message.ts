import { HttpError, NETWORK_ERROR_CODE, NETWORK_ERROR_MESSAGE } from '@/shared/api/http-client';

export function isNetworkError(error: unknown): boolean {
  return error instanceof HttpError ? error.code === NETWORK_ERROR_CODE : error instanceof TypeError;
}

export function toErrorMessage(error: unknown): string {
  if (!(error instanceof HttpError) && isNetworkError(error)) {
    return NETWORK_ERROR_MESSAGE;
  }
  return error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
}

const SAVE_RETRY_NOTICE = '작성한 내용은 화면에 그대로 있고, 연결이 돌아오면 자동으로 저장합니다.';

export function toSaveErrorMessage(error: unknown): string {
  return `저장 실패: ${toErrorMessage(error)} ${SAVE_RETRY_NOTICE}`;
}
