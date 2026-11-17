import { Button } from '@wing/ui/components/button';
import { Textarea } from '@wing/ui/components/textarea';
import { cn } from '@wing/ui/lib/utils';
import { SendHorizontal } from 'lucide-react';
import { useRef, type KeyboardEvent } from 'react';

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  submitLabel: string;
  notice: string | null;
  inputDisabled: boolean;
  sendDisabled: boolean;
  onSend: (message: string) => void;
  attached?: boolean;
}

export function ChatComposer({
  value: draft,
  onChange: setDraft,
  placeholder,
  submitLabel,
  notice,
  inputDisabled,
  sendDisabled,
  onSend,
  attached = false,
}: ChatComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const blocked = inputDisabled || sendDisabled;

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
    <div className={cn('space-y-2 p-3', !attached && 'border-t')}>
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
