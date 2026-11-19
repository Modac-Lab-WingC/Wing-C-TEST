import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';
import { Textarea } from '@wing/ui/components/textarea';

import { PostingSuggestion } from '@/features/spec/components/posting-suggestion';
import { DOCUMENT_ACCEPT } from '@/features/spec/constants/spec-labels';
import type { PostingDraft, PostingRegister as PostingRegisterState } from '@/features/spec/hooks/use-posting-register';
import { ChoiceButtons } from '@/shared/ui/choice-buttons';
import { FormMessage, LabeledField } from '@/shared/ui/form-parts';

const BODY_CHOICES = [
  { value: 'text', label: '원문 붙여 넣기' },
  { value: 'file', label: '파일' },
] as const;

const DEFAULT_TEXT_PLACEHOLDER = '[담당업무] … [자격요건] … 처럼 공고 본문을 그대로 붙여 넣으세요.';

function PostingBody({ register, placeholder }: { register: PostingRegisterState; placeholder: string }) {
  const { draft } = register;
  if (draft.bodyKind === 'file') {
    return (
      <input
        type="file"
        accept={DOCUMENT_ACCEPT}
        className="text-sm"
        onChange={(event) => {
          register.changeDraft({ file: event.target.files?.[0] ?? null });
        }}
      />
    );
  }
  return (
    <Textarea
      rows={7}
      maxLength={40000}
      placeholder={placeholder}
      value={draft.text}
      onChange={(event) => {
        register.changeDraft({ text: event.target.value });
      }}
    />
  );
}

export function PostingRegister({
  register,
  textPlaceholder = DEFAULT_TEXT_PLACEHOLDER,
}: {
  register: PostingRegisterState;
  textPlaceholder?: string;
}) {
  const { draft } = register;
  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-2 md:grid-cols-2">
        <LabeledField label="회사">
          <Input
            value={draft.company}
            maxLength={200}
            disabled={register.lockedCompany !== undefined}
            onChange={(event) => {
              register.changeDraft({ company: event.target.value });
            }}
          />
        </LabeledField>
        <LabeledField label="직무명">
          <Input
            value={draft.title}
            maxLength={300}
            onChange={(event) => {
              register.changeDraft({ title: event.target.value });
            }}
          />
        </LabeledField>
      </div>
      <ChoiceButtons<PostingDraft['bodyKind']>
        label="공고 원문"
        choices={BODY_CHOICES}
        value={draft.bodyKind}
        onChange={(bodyKind) => {
          register.changeDraft({ bodyKind });
        }}
      />
      <PostingBody register={register} placeholder={textPlaceholder} />
      <div>
        <Button type="button" variant="outline" disabled={register.busy !== null} onClick={register.suggest}>
          {register.busy === 'suggest' ? '나누는 중…' : '문장 나누고 직군 추천받기'}
        </Button>
      </div>
      {register.suggestion !== null && <PostingSuggestion register={register} suggestion={register.suggestion} />}
      <FormMessage message={register.message} />
    </div>
  );
}
