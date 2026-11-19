import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';

import { usePostingCareerEditor } from '@/features/spec/hooks/use-posting-career-editor';
import type { CareerLevelInfo } from '@/shared/types/career-level';
import { CareerLevelBadge } from '@/shared/ui/career-level-badge';
import { CareerLevelChoice } from '@/shared/ui/career-level-choice';
import { FormMessage } from '@/shared/ui/form-parts';
import { isCareerLevelConfirmed } from '@/shared/utils/career-level';

interface PostingCareerEditorProps {
  postingId: string;
  career: CareerLevelInfo;
  onSaved: (next: CareerLevelInfo) => void;
}

function EditForm({ editor, confirmed }: { editor: ReturnType<typeof usePostingCareerEditor>; confirmed: boolean }) {
  return (
    <div className="flex flex-col gap-2 rounded-md border p-2">
      <CareerLevelChoice value={editor.level} onChange={editor.setLevel} disabled={editor.busy} />
      <div className="flex flex-wrap items-center gap-2">
        <Input
          className="h-8 max-w-48"
          value={editor.setBy}
          maxLength={200}
          placeholder="정한 사람"
          aria-label="정한 사람"
          onChange={(event) => {
            editor.setSetBy(event.target.value);
          }}
        />
        <Button
          type="button"
          size="sm"
          disabled={editor.busy}
          onClick={() => {
            editor.save(editor.level);
          }}
        >
          공고에 저장
        </Button>
        {confirmed && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={editor.busy}
            onClick={() => {
              editor.save(null);
            }}
          >
            정한 값 지우기
          </Button>
        )}
        <Button type="button" size="sm" variant="ghost" disabled={editor.busy} onClick={editor.close}>
          취소
        </Button>
      </div>
      <FormMessage message={editor.message} />
    </div>
  );
}

export function PostingCareerEditor({ postingId, career, onSaved }: PostingCareerEditorProps) {
  const editor = usePostingCareerEditor(postingId, career, onSaved);
  const confirmed = isCareerLevelConfirmed(career);
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        신입·경력
        <CareerLevelBadge info={career} />
        {!editor.editing && (
          <Button type="button" variant="link" size="xs" onClick={editor.open}>
            {confirmed ? '바꾸기' : '공고에서 정하기'}
          </Button>
        )}
      </div>
      {editor.editing && <EditForm editor={editor} confirmed={confirmed} />}
    </div>
  );
}
