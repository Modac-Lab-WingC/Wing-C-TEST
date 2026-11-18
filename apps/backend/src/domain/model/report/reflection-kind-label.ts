const REFLECTION_KIND_LABELS: Readonly<Partial<Record<string, string>>> = {
  diagnosis: '원인 진단',
  design: '설계 이유',
  ai_collaboration: 'AI 활용',
  prevention: '장애 예방',
};

export function reflectionKindLabel(kind: string): string {
  return REFLECTION_KIND_LABELS[kind] ?? kind;
}
