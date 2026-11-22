import { Button } from '@wing/ui/components/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@wing/ui/components/card';
import { Input } from '@wing/ui/components/input';
import { Label } from '@wing/ui/components/label';
import { Feather } from 'lucide-react';
import { useState } from 'react';

import { saveAdminCredentials } from '@/shared/api/admin-credentials';
import { verifyCredentials } from '@/shared/api/http-client';

const FALLBACK_ERROR = '로그인하지 못했습니다.';

interface AdminLoginFormProps {
  onLoggedIn: () => void;
}

export function AdminLoginForm({ onLoggedIn }: AdminLoginFormProps) {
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
        saveAdminCredentials(credentials);
        onLoggedIn();
      },
      (reason: unknown) => {
        setError(reason instanceof Error ? reason.message : FALLBACK_ERROR);
        setSubmitting(false);
      },
    );
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Feather className="size-5" aria-hidden />
          관리자 로그인
        </CardTitle>
        <CardDescription>Wing·Task API 관리자 계정입니다. 이 탭을 닫으면 지워집니다.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            login();
          }}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="admin-username">아이디</Label>
            <Input
              id="admin-username"
              value={username}
              autoComplete="username"
              required
              autoFocus
              onChange={(event) => {
                setUsername(event.target.value);
              }}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="admin-password">비밀번호</Label>
            <Input
              id="admin-password"
              type="password"
              value={password}
              autoComplete="current-password"
              required
              onChange={(event) => {
                setPassword(event.target.value);
              }}
            />
          </div>
          {error !== null && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? '확인하는 중…' : '로그인'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
