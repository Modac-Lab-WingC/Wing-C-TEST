import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';
import { Textarea } from '@wing/ui/components/textarea';
import { cn } from '@wing/ui/lib/utils';
import { Play, Send } from 'lucide-react';

import type { PreviewState } from '@/features/exam/hooks/use-preview';
import { usePreviewRequest, type PreviewRequestState } from '@/features/exam/hooks/use-preview-request';
import type { PreviewMethod, PreviewResponse } from '@/features/exam/types/exam';
import { prettyBody, type ApiEndpoint } from '@/features/exam/utils/api-endpoints';

const METHODS: readonly PreviewMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const SUCCESS_STATUS_MAX = 399;

interface ApiPreviewPanelProps {
  sessionId: string;
  preview: PreviewState;
  endpoints: ApiEndpoint[];
  runCommand: string | null;
}

function ApiIntro({ preview, runCommand }: { preview: PreviewState; runCommand: string | null }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-xs text-muted-foreground">
      <p>
        터미널에서 <code className="font-mono text-foreground">{runCommand ?? './gradlew bootRun'}</code> 으로 서버를
        실행하면 여기서 API 를 직접 호출해 볼 수 있습니다.
      </p>
      <p>처음 실행할 때는 빌드 때문에 20~40초 정도 걸립니다. 코드를 고친 뒤에는 다시 실행해야 반영됩니다.</p>
      <Button size="sm" disabled={preview.starting} onClick={() => void preview.start()}>
        <Play data-icon="inline-start" />
        {preview.starting ? '서버 실행 중…' : '서버 실행'}
      </Button>
      {preview.error !== null && <p className="whitespace-pre-wrap text-destructive">{preview.error}</p>}
    </div>
  );
}

function EndpointChips({ endpoints, request }: { endpoints: ApiEndpoint[]; request: PreviewRequestState }) {
  if (endpoints.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-wrap gap-1 border-b px-2 py-1.5">
      {endpoints.map((endpoint) => (
        <button
          key={`${endpoint.method} ${endpoint.path}`}
          type="button"
          className="rounded border px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground hover:text-foreground"
          onClick={() => {
            request.setMethod(endpoint.method);
            request.setPath(endpoint.path);
          }}
        >
          {endpoint.method} {endpoint.path}
        </button>
      ))}
    </div>
  );
}

function RequestBar({ request }: { request: PreviewRequestState }) {
  return (
    <form
      className="flex shrink-0 items-center gap-1 border-b px-2 py-1"
      onSubmit={(event) => {
        event.preventDefault();
        void request.send();
      }}
    >
      <select
        aria-label="HTTP 메서드"
        value={request.method}
        className="h-6 rounded border bg-background px-1 font-mono text-xs"
        onChange={(event) => {
          request.setMethod(event.target.value as PreviewMethod);
        }}
      >
        {METHODS.map((method) => (
          <option key={method} value={method}>
            {method}
          </option>
        ))}
      </select>
      <Input
        value={request.path}
        aria-label="요청 경로"
        className="h-6 flex-1 font-mono text-xs"
        onChange={(event) => {
          request.setPath(event.target.value);
        }}
      />
      <Button type="submit" size="xs" disabled={request.sending}>
        <Send data-icon="inline-start" />
        {request.sending ? '보내는 중…' : '보내기'}
      </Button>
    </form>
  );
}

function ResponseView({ response }: { response: PreviewResponse | null }) {
  if (response === null) {
    return <p className="p-2 text-xs text-muted-foreground">요청을 보내면 응답이 여기에 보입니다.</p>;
  }
  const ok = response.status > 0 && response.status <= SUCCESS_STATUS_MAX;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 px-2 py-1 text-xs text-muted-foreground">
        <Badge variant={ok ? 'default' : 'destructive'}>{response.status === 0 ? '연결 실패' : response.status}</Badge>
        <span className="tabular-nums">{response.durationMs} ms</span>
        {response.contentType !== null && <span className="font-mono">{response.contentType}</span>}
      </div>
      <pre className={cn('min-h-0 flex-1 overflow-auto px-2 pb-2 font-mono text-xs whitespace-pre-wrap')}>
        {prettyBody(response.body)}
      </pre>
    </div>
  );
}

export function ApiPreviewPanel({ sessionId, preview, endpoints, runCommand }: ApiPreviewPanelProps) {
  const request = usePreviewRequest(sessionId, endpoints[0] ?? { method: 'GET', path: '/' });
  if (preview.server === null) {
    return <ApiIntro preview={preview} runCommand={runCommand} />;
  }
  return (
    <div className="flex h-full flex-col">
      <EndpointChips endpoints={endpoints} request={request} />
      <RequestBar request={request} />
      {request.method !== 'GET' && (
        <Textarea
          value={request.body}
          aria-label="요청 본문 (JSON)"
          placeholder='요청 본문 (JSON) 예: {"memberId": 1}'
          className="h-20 shrink-0 resize-y rounded-none border-x-0 border-t-0 font-mono text-xs"
          onChange={(event) => {
            request.setBody(event.target.value);
          }}
        />
      )}
      {request.error !== null && (
        <p className="px-2 py-1 text-xs whitespace-pre-wrap text-destructive">{request.error}</p>
      )}
      <ResponseView response={request.response} />
    </div>
  );
}
