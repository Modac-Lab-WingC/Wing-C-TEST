import { type ReactNode, useState, useSyncExternalStore } from 'react';

import { SiteLoginForm } from '@/features/site-access/components/site-login-form';
import { loadSiteCredentials, subscribeSiteCredentials } from '@/shared/api/site-credentials';

const FIRST_LOGIN_DESCRIPTION = '안내받은 접속 아이디와 비밀번호를 입력하세요. 이 탭을 닫으면 지워집니다.';
const RELOGIN_DESCRIPTION = '접속이 끊겼습니다. 다시 로그인하면 하던 작업을 그대로 이어 갑니다.';

interface SiteAccessGateProps {
  children: ReactNode;
}

export function SiteAccessGate({ children }: SiteAccessGateProps) {
  const credentials = useSyncExternalStore(subscribeSiteCredentials, loadSiteCredentials);
  const [entered, setEntered] = useState(credentials !== null);

  if (credentials !== null && !entered) {
    setEntered(true);
  }

  if (!entered) {
    return (
      <div className="flex h-svh items-center justify-center bg-background p-4 text-foreground">
        <SiteLoginForm description={FIRST_LOGIN_DESCRIPTION} />
      </div>
    );
  }
  return (
    <>
      {children}
      {credentials === null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 p-4 text-foreground backdrop-blur-sm">
          <SiteLoginForm description={RELOGIN_DESCRIPTION} />
        </div>
      )}
    </>
  );
}
