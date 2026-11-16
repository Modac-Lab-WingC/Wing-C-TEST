import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';
import { ExternalLink, MonitorPlay, RotateCw } from 'lucide-react';
import { useState } from 'react';

import type { PreviewState } from '@/features/exam/hooks/use-preview';
import { previewSandbox } from '@/features/exam/utils/preview-url';

function normalizePath(path: string): string {
  const trimmed = path.trim();
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

function PreviewIntro({ preview }: { preview: PreviewState }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-xs text-muted-foreground">
      <p>작성한 화면을 개발 서버(Vite)로 띄워 확인합니다. 가짜 API(MSW)가 브라우저에서 응답합니다.</p>
      <p>저장하면 몇 초 안에 미리보기에 반영됩니다. 처음 띄울 때는 시간이 조금 걸립니다.</p>
      <Button size="sm" disabled={preview.starting} onClick={() => void preview.start()}>
        <MonitorPlay data-icon="inline-start" />
        {preview.starting ? '미리보기 서버 띄우는 중…' : '미리보기 시작'}
      </Button>
      {preview.error !== null && <p className="text-destructive">{preview.error}</p>}
    </div>
  );
}

export function PreviewPanel({ preview }: { preview: PreviewState }) {
  const [draft, setDraft] = useState<string | null>(null);
  if (preview.server === null) {
    return <PreviewIntro preview={preview} />;
  }
  const url = `${preview.server.baseUrl}${normalizePath(preview.path)}`;
  const commit = () => {
    if (draft !== null) {
      preview.setPath(normalizePath(draft));
      setDraft(null);
      preview.reload();
    }
  };
  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-1 border-b px-2 py-1">
        <Button size="icon-xs" variant="ghost" aria-label="새로고침" title="새로고침" onClick={preview.reload}>
          <RotateCw />
        </Button>
        <span className="font-mono text-xs text-muted-foreground">{preview.server.baseUrl}</span>
        <Input
          value={draft ?? preview.path}
          aria-label="미리보기 경로"
          className="h-6 flex-1 font-mono text-xs"
          onChange={(event) => {
            setDraft(event.target.value);
          }}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              commit();
            }
          }}
        />
        <Button size="xs" variant="ghost" disabled={preview.starting} onClick={() => void preview.start()}>
          서버 다시 확인
        </Button>
        <Button size="icon-xs" variant="ghost" aria-label="새 창으로 열기" title="새 창으로 열기" asChild>
          <a href={url} target="_blank" rel="noreferrer">
            <ExternalLink />
          </a>
        </Button>
      </div>
      {preview.error !== null && <p className="px-2 py-1 text-xs text-destructive">{preview.error}</p>}
      <iframe
        key={preview.reloadKey}
        title="화면 미리보기"
        src={url}
        sandbox={previewSandbox(url)}
        className="min-h-0 flex-1 bg-background"
      />
    </div>
  );
}
