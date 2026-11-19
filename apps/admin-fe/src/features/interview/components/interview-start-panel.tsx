import { Button } from '@wing/ui/components/button';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';

import { startInterview } from '@/features/interview/api/interviews';
import { sameCompany } from '@/features/interview/utils/company-match';
import { interviewFailure } from '@/features/interview/utils/interview-errors';
import { rememberInterview } from '@/features/interview/utils/remembered-interviews';
import { FormMessage, type FormMessageValue } from '@/shared/ui/form-parts';

export interface InterviewPosting {
  id: string;
  label: string;
  company: string | null;
}

function startProblem(posting: InterviewPosting | null, companyId: string): string | null {
  if (posting === null) {
    return '위에서 공고를 고르세요.';
  }
  if (posting.company === null) {
    return '공고에 회사가 정해져 있지 않습니다. 고른 공고 카드에서 회사를 먼저 정하세요.';
  }
  if (!sameCompany(posting.company, companyId)) {
    return `이 공고의 회사는 "${posting.company}" 입니다. ${companyId} 공고만 고를 수 있습니다.`;
  }
  return null;
}

export function InterviewStartPanel({ companyId, posting }: { companyId: string; posting: InterviewPosting | null }) {
  const navigate = useNavigate();
  const [starting, setStarting] = useState(false);
  const [message, setMessage] = useState<FormMessageValue | null>(null);
  const problem = startProblem(posting, companyId);

  const start = () => {
    if (posting === null || problem !== null) {
      return;
    }
    setStarting(true);
    setMessage(null);
    startInterview(posting.id)
      .then((interview) => {
        rememberInterview({
          interviewId: interview.interview_id,
          companyId,
          title: interview.title || posting.label,
          startedAt: new Date().toISOString(),
        });
        return navigate({
          to: '/companies/$companyId/interviews/$interviewId',
          params: { companyId, interviewId: interview.interview_id },
        });
      })
      .catch((reason: unknown) => {
        setMessage({ kind: 'error', text: interviewFailure(reason).text });
      })
      .finally(() => {
        setStarting(false);
      });
  };

  return (
    <div className="flex flex-col gap-2">
      {problem !== null && <p className="text-sm text-muted-foreground">{problem}</p>}
      <div>
        <Button type="button" disabled={problem !== null || starting} onClick={start}>
          {starting ? '시작하는 중…' : '이 공고로 인터뷰 시작'}
        </Button>
      </div>
      <FormMessage message={message} />
    </div>
  );
}
