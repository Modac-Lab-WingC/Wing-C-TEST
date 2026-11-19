import { Button } from '@wing/ui/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@wing/ui/components/dialog';
import { Textarea } from '@wing/ui/components/textarea';
import { useState } from 'react';

import { sendProject } from '@/features/interview/api/interviews';
import type { InterviewController } from '@/features/interview/hooks/use-interview';

const PROJECT_MAX = 20000;
const PROJECT_PLACEHOLDER = '[개요]\n…\n[기능 명세]\n…\n[데이터 모델]\n…\n[알려진 문제]\n…';

export function ProjectDialog({ controller }: { controller: InterviewController }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const { interview } = controller;
  const talked = (interview.incident_messages ?? []).some((message) => message.role === 'user');
  const submit = () => {
    setOpen(false);
    void controller
      .run('프로젝트 설명을 읽는 중', (revision) =>
        sendProject(interview.interview_id, { text: text.trim(), revision }),
      )
      .then((sent) => {
        if (sent) {
          setText('');
        }
      });
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" disabled={controller.busy !== null || controller.readOnly}>
          프로젝트 설명 한 번에 넣기
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>프로젝트 설명 넣기</DialogTitle>
          <DialogDescription>
            [개요]·[기능 명세]·[데이터 모델]·[알려진 문제] 태그로 나눠 쓸 수 있습니다. 태그가 없으면 전부 개요로 봅니다.
          </DialogDescription>
        </DialogHeader>
        {talked && (
          <p className="rounded-lg border border-destructive/50 p-3 text-sm text-destructive">
            사례 대화를 처음부터 다시 합니다. 지금까지 나눈 사례 대화는 이어지지 않습니다.
          </p>
        )}
        <Textarea
          rows={12}
          maxLength={PROJECT_MAX}
          placeholder={PROJECT_PLACEHOLDER}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
          }}
        />
        <DialogFooter>
          <Button type="button" disabled={text.trim() === ''} onClick={submit}>
            {talked ? '대화를 다시 시작하고 넣기' : '넣기'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
