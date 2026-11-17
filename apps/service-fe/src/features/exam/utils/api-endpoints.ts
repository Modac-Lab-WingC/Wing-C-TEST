import type { PreviewMethod, ProblemView } from '@/features/exam/types/exam';

export interface ApiEndpoint {
  method: PreviewMethod;
  path: string;
}

const ENDPOINT_PATTERN = /`(GET|POST|PUT|PATCH|DELETE)\s+(\/[^`\s]*)`/g;

export function apiEndpointsOf(problem: ProblemView): ApiEndpoint[] {
  const markdown = [problem.intro, ...problem.visibleSections.map((section) => section.markdown)].join('\n');
  const found = [...markdown.matchAll(ENDPOINT_PATTERN)].map((match) => ({
    method: match[1] as PreviewMethod,
    path: match[2] ?? '/',
  }));
  return found.filter(
    (endpoint, index) =>
      found.findIndex((other) => other.method === endpoint.method && other.path === endpoint.path) === index,
  );
}

export function prettyBody(body: string): string {
  try {
    return JSON.stringify(JSON.parse(body), null, 2);
  } catch {
    return body;
  }
}
