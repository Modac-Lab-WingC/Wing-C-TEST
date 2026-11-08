// ! domain 은 받은 값만으로 계산한다. 시각·환경 변수·DB 를 직접 보지 않는다.
export type HealthStatus = 'ok' | 'degraded';

export interface HealthSnapshot {
  readonly status: HealthStatus;
  readonly uptimeSeconds: number;
}

const WARM_UP_SECONDS = 5;

export function evaluateHealth(uptimeSeconds: number): HealthSnapshot {
  const rounded = Math.floor(uptimeSeconds);

  return {
    status: rounded < WARM_UP_SECONDS ? 'degraded' : 'ok',
    uptimeSeconds: rounded,
  };
}
