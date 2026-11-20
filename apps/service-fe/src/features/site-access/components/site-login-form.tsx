import { Button } from '@wing/ui/components/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@wing/ui/components/card';
import { Input } from '@wing/ui/components/input';
import { useState } from 'react';

import { verifyCredentials } from '@/shared/api/http-client';
import { saveSiteCredentials } from '@/shared/api/site-credentials';

const FALLBACK_ERROR = '로그인하지 못했습니다.';

interface SiteLoginFormProps {
  description: string;
}

export function SiteLoginForm({ description }: SiteLoginFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const login = () => {
    const credentials = { username: username.trim(), password };
    setSubmitting(true);
    setError(null);
    verifyCredentials(credentials).then(
      () => {
        saveSiteCredentials(credentials);
      },
      (reason: unknown) => {
        setError(reason instanceof Error ? reason.message : FALLBACK_ERROR);
        setSubmitting(false);
      },
    );
  };

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-lg">로그인</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            login();
          }}
        >
          <label htmlFor="site-username" className="text-sm font-medium">
            아이디
          </label>
          <Input
            id="site-username"
            value={username}
            autoComplete="username"
            autoFocus
            required
            onChange={(event) => {
              setUsername(event.target.value);
            }}
          />
          <label htmlFor="site-password" className="text-sm font-medium">
            비밀번호
          </label>
          <Input
            id="site-password"
            type="password"
            value={password}
            autoComplete="current-password"
            required
            onChange={(event) => {
              setPassword(event.target.value);
            }}
          />
          {error !== null && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? '확인하는 중…' : '로그인'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
