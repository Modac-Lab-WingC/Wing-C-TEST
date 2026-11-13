import { Button } from '@wing/ui/components/button';
import { Textarea } from '@wing/ui/components/textarea';
import { SendHorizontal } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

import type { ProblemDraft } from '@/features/exam/types/exam';

interface ChatComposerProps {
  placeholder: string;
  submitLabel: string;
  notice: string | null;
  inputDisabled: boolean;
  sendDisabled: boolean;
  onSend: (message: string) => void;
  prefill?: ProblemDraft | null;
}

export function ChatComposer({
  placeholder,
  submitLabel,
  notice,
  inputDisabled,
  sendDisabled,
  onSend,
  prefill = null,
}: ChatComposerProps) {
  const [draft, setDraft] = useState('');
  const [appliedSeq, setAppliedSeq] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const blocked = inputDisabled || sendDisabled;
  const prefillSeq = prefill?.seq ?? 0;

  if (prefill !== null && prefill.seq !== appliedSeq) {
    setAppliedSeq(prefill.seq);
    setDraft(prefill.text);
  }

  useEffect(() => {
    if (prefillSeq > 0) {
      textareaRef.current?.focus();
    }
  }, [prefillSeq]);

  const submit = () => {
    const message = draft.trim();
    if (message === '' || blocked) {
      return;
    }
    setDraft('');
    onSend(message);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div className="space-y-2 border-t p-3">
      {notice !== null && <p className="text-xs text-muted-foreground">{notice}</p>}
      <Textarea
        ref={textareaRef}
        value={draft}
        rows={3}
        disabled={inputDisabled}
        placeholder={placeholder}
        onChange={(event) => {
          setDraft(event.target.value);
        }}
        onKeyDown={onKeyDown}
      />
      <Button size="sm" className="w-full" disabled={blocked || draft.trim() === ''} onClick={submit}>
        <SendHorizontal data-icon="inline-start" />
        {submitLabel}
      </Button>
    </div>
  );
}
