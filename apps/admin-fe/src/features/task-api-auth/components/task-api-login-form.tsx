import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';
import { useState } from 'react';

import { verifyTaskApiCredentials } from '@/shared/api/task-api-client';
import { saveTaskApiCredentials } from '@/shared/api/task-api-credentials';

const FALLBACK_ERROR = '로그인하지 못했습니다.';

interface TaskApiLoginFormProps {
  onLoggedIn: () => void;
}

export function TaskApiLoginForm({ onLoggedIn }: TaskApiLoginFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const login = () => {
    const credentials = { username: username.trim(), password };
    setSubmitting(true);
    setError(null);
    verifyTaskApiCredentials(credentials).then(
      () => {
        saveTaskApiCredentials(credentials);
        onLoggedIn();
      },
      (reason: unknown) => {
        setError(reason instanceof Error ? reason.message : FALLBACK_ERROR);
        setSubmitting(false);
      },
    );
  };

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-3 rounded-xl border bg-card p-5 text-card-foreground"
      onSubmit={(event) => {
        event.preventDefault();
        login();
      }}
    >
      <div className="flex flex-col gap-1">
        <h1 className="text-base font-semibold">Task API 로그인</h1>
        <p className="text-xs text-muted-foreground">
          이 화면에 들어올 때 쓴 계정과 같습니다. 이 탭을 닫으면 지워집니다.
        </p>
      </div>
      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
        아이디
        <Input
          value={username}
          autoComplete="username"
          required
          onChange={(event) => {
            setUsername(event.target.value);
          }}
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
        비밀번호
        <Input
          type="password"
          value={password}
          autoComplete="current-password"
          required
          onChange={(event) => {
            setPassword(event.target.value);
          }}
        />
      </label>
      {error !== null && <p className="text-xs text-destructive">{error}</p>}
      <Button type="submit" disabled={submitting}>
        {submitting ? '확인하는 중…' : '로그인'}
      </Button>
    </form>
  );
}
