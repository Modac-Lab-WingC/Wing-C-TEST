import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';

import { usePostingCompanyEditor } from '@/features/spec/hooks/use-posting-company-editor';
import { FormMessage } from '@/shared/ui/form-parts';

const COMPANY_MAX = 200;
const NAME_MAX = 200;

interface PostingCompanyEditorProps {
  postingId: string;
  company: string | null;
  onSaved: (company: string | null) => void;
}

function EditForm({ editor, hasCompany }: { editor: ReturnType<typeof usePostingCompanyEditor>; hasCompany: boolean }) {
  return (
    <div className="flex flex-col gap-2 rounded-md border p-2">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          className="h-8 max-w-56"
          value={editor.value}
          maxLength={COMPANY_MAX}
          placeholder="회사 이름"
          aria-label="회사 이름"
          onChange={(event) => {
            editor.setValue(event.target.value);
          }}
        />
        <Input
          className="h-8 max-w-48"
          value={editor.setBy}
          maxLength={NAME_MAX}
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
            editor.save(editor.value);
          }}
        >
          공고에 저장
        </Button>
        {hasCompany && (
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

export function PostingCompanyEditor({ postingId, company, onSaved }: PostingCompanyEditorProps) {
  const editor = usePostingCompanyEditor(postingId, company, onSaved);
  const hasCompany = company !== null && company !== '';
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        회사
        {hasCompany ? (
          <Badge variant="secondary">{company}</Badge>
        ) : (
          <Badge variant="outline" title="회사가 정해져야 그 회사의 공유된 사례가 과제에 쓰입니다">
            미정
          </Badge>
        )}
        {!editor.editing && (
          <Button type="button" variant="link" size="xs" onClick={editor.open}>
            {hasCompany ? '바꾸기' : '공고에서 정하기'}
          </Button>
        )}
      </div>
      {editor.editing && <EditForm editor={editor} hasCompany={hasCompany} />}
    </div>
  );
}
