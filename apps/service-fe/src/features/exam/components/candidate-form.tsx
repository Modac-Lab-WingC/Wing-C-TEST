import { Button } from '@wing/ui/components/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@wing/ui/components/card';
import { Input } from '@wing/ui/components/input';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';

const CANDIDATE_ID_PATTERN = /^[\p{L}\p{N}._@+-]{1,100}$/u;

interface CandidateFormProps {
  initialValue?: string;
  onConfirm: (candidateId: string) => void;
}

export function CandidateForm({ initialValue = '', onConfirm }: CandidateFormProps) {
  const [draft, setDraft] = useState(initialValue);
  const value = draft.trim().toLowerCase();
  const valid = CANDIDATE_ID_PATTERN.test(value);
  const showHint = draft.trim() !== '' && !valid;

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-lg">응시자 확인</CardTitle>
        <CardDescription>
          안내받은 응시 코드나 이메일을 입력하세요. 같은 ID로 들어오면 어느 기기에서든 진행 중인 응시를 이어서 할 수
          있습니다.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-3"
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
          <Input
            id="candidate-id"
            value={draft}
            autoComplete="off"
            autoFocus
            aria-invalid={showHint}
            aria-describedby="candidate-id-hint"
            placeholder="예: kim@example.com 또는 A-1024"
            onChange={(event) => {
              setDraft(event.target.value);
            }}
          />
          <p id="candidate-id-hint" className="text-xs text-muted-foreground">
            {showHint ? '영문·숫자·한글과 . _ @ + - 만 쓸 수 있습니다 (100자 이내).' : '대소문자는 구분하지 않습니다.'}
          </p>
          <Button type="submit" disabled={!valid} className="w-full">
            과제 고르기
            <ArrowRight data-icon="inline-end" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
