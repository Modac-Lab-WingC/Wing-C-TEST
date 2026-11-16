export class WorkspacePathTakenError extends Error {
  constructor(readonly path: string) {
    super(`이미 있는 경로입니다: ${path}`);
    this.name = 'WorkspacePathTakenError';
  }
}
