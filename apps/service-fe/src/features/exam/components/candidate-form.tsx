import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';
import { UserRound } from 'lucide-react';
import { useState } from 'react';

const CANDIDATE_ID_PATTERN = /^[\p{L}\p{N}._@+-]{1,100}$/u;

interface CandidateFormProps {
  candidateId: string | null;
  onConfirm: (candidateId: string | null) => void;
}

export function CandidateForm({ candidateId, onConfirm }: CandidateFormProps) {
  const [draft, setDraft] = useState(candidateId ?? '');
  const value = draft.trim().toLowerCase();
  const valid = CANDIDATE_ID_PATTERN.test(value);

  if (candidateId !== null) {
    return (
      <div className="flex items-center gap-2 rounded-md border bg-muted/40 px-3 py-2 text-sm">
        <UserRound className="size-4 text-muted-foreground" />
        <span>
          응시자 <span className="font-medium">{candidateId}</span>
        </span>
        <Button size="xs" variant="ghost" className="ml-auto" onClick={() => onConfirm(null)}>
          바꾸기
        </Button>
      </div>
    );
  }

  return (
    <form
      className="space-y-2 rounded-md border p-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) {
          onConfirm(value);
        }
      }}
    >
      <label htmlFor="candidate-id" className="text-sm font-medium">
        응시자 ID
      </label>
      <p className="text-xs text-muted-foreground">
        안내받은 응시 코드나 이메일을 입력하세요. 같은 ID로 들어오면 어느 기기에서든 진행 중인 응시를 이어서 할 수
        있습니다.
      </p>
      <div className="flex gap-2">
        <Input
          id="candidate-id"
          value={draft}
          autoComplete="off"
          placeholder="예: kim@example.com 또는 A-1024"
          onChange={(event) => {
            setDraft(event.target.value);
          }}
        />
        <Button type="submit" disabled={!valid}>
          확인
        </Button>
      </div>
    </form>
  );
}
