import type { WorkspaceKind } from '#domain/entity/exam/exam-package.entity.js';

export interface PreviewServerSpec {
  readonly port: number;
  readonly ready: RegExp;
  readonly api: boolean;
  command(ttlSeconds: number): string;
}

const VITE_SPEC: PreviewServerSpec = {
  port: 5173,
  ready: /ready in|Local:/,
  api: false,
  command: (ttlSeconds) => `exec timeout ${String(ttlSeconds)} npx vite --host 0.0.0.0 --port 5173 --strictPort`,
};

const SPRING_JAR = '"$(ls build/libs/*.jar | grep -v -- -plain.jar | head -n 1)"';

const SPRING_SPEC: PreviewServerSpec = {
  port: 8080,
  ready: /Started \S+ in [\d.]+ seconds/,
  api: true,
  command: (ttlSeconds) =>
    `./gradlew --offline -q bootJar -x test && exec timeout ${String(ttlSeconds)} java -jar ${SPRING_JAR} --server.port=8080`,
};

export function previewServerSpec(kind: WorkspaceKind): PreviewServerSpec {
  return kind === 'backend' ? SPRING_SPEC : VITE_SPEC;
}
