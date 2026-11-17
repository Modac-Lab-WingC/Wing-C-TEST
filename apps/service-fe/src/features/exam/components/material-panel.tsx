import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { FileText } from 'lucide-react';
import { useState } from 'react';

import { requestMaterial } from '@/features/exam/api/exam-api';
import type { ExamStage, StageMaterials } from '@/features/exam/types/exam';
import { toErrorMessage } from '@/features/exam/utils/error-message';

interface MaterialPanelProps {
  sessionId: string;
  stage: ExamStage;
  materials: StageMaterials;
  closed: boolean;
  onChanged: () => void;
}

export function MaterialPanel({ sessionId, stage, materials, closed, onChanged }: MaterialPanelProps) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const receivedIds = new Set(materials.received.map((item) => item.id));

  const request = async (materialId: string) => {
    setPendingId(materialId);
    setError(null);
    try {
      await requestMaterial(sessionId, materialId, stage);
      onChanged();
    } catch (reason) {
      setError(toErrorMessage(reason));
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{closed ? '최종 제출을 마쳐 받은 자료만 볼 수 있습니다.' : '진행자에게 자료를 요청할 수 있습니다.'}</span>
        {materials.limit !== null && (
          <Badge variant="secondary">
            남은 요청 {materials.remaining}/{materials.limit}
          </Badge>
        )}
      </div>
      <ul className="space-y-2">
        {materials.available
          .filter((item) => !closed || receivedIds.has(item.id))
          .map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm">
              <span className="flex items-center gap-2">
                <FileText className="size-4 text-muted-foreground" />
                {item.title}
              </span>
              <Button
                size="xs"
                variant={receivedIds.has(item.id) ? 'ghost' : 'outline'}
                disabled={closed || receivedIds.has(item.id) || materials.remaining === 0 || pendingId !== null}
                onClick={() => void request(item.id)}
              >
                {receivedIds.has(item.id) ? '받음' : '요청'}
              </Button>
            </li>
          ))}
      </ul>
      {error !== null && <p className="text-xs text-destructive">{error}</p>}
      {materials.received.map((item) => (
        <section key={item.id} className="space-y-1">
          <h3 className="text-sm font-medium">{item.title}</h3>
          <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs whitespace-pre-wrap">{item.content}</pre>
        </section>
      ))}
    </div>
  );
}
