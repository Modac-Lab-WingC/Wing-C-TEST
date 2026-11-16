import { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import EditorWorker from 'monaco-editor/editor/editor.worker?worker';
import CssWorker from 'monaco-editor/language/css/css.worker?worker';
import HtmlWorker from 'monaco-editor/language/html/html.worker?worker';
import JsonWorker from 'monaco-editor/language/json/json.worker?worker';
import TsWorker from 'monaco-editor/language/typescript/ts.worker?worker';

function createWorker(label: string): Worker {
  switch (label) {
    case 'json':
      return new JsonWorker();
    case 'css':
      return new CssWorker();
    case 'html':
      return new HtmlWorker();
    case 'typescript':
    case 'javascript':
      return new TsWorker();
    default:
      return new EditorWorker();
  }
}

let configured = false;

export function configureMonaco(): void {
  if (configured) {
    return;
  }
  configured = true;
  self.MonacoEnvironment = { getWorker: (_workerId, label) => createWorker(label) };
  const { typescriptDefaults, JsxEmit, ModuleKind, ScriptTarget } = monaco.typescript;
  typescriptDefaults.setCompilerOptions({
    jsx: JsxEmit.ReactJSX,
    target: ScriptTarget.ESNext,
    module: ModuleKind.ESNext,
    allowNonTsExtensions: true,
    esModuleInterop: true,
  });
  typescriptDefaults.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: false });
  loader.config({ monaco });
}

const LANGUAGE_BY_EXTENSION: Record<string, string> = {
  ts: 'typescript',
  tsx: 'typescript',
  js: 'javascript',
  jsx: 'javascript',
  json: 'json',
  css: 'css',
  html: 'html',
  md: 'markdown',
  java: 'java',
  kt: 'kotlin',
  gradle: 'java',
  yml: 'yaml',
  yaml: 'yaml',
  sql: 'sql',
  xml: 'xml',
  properties: 'ini',
  sh: 'shell',
  py: 'python',
  go: 'go',
  rs: 'rust',
  rb: 'ruby',
  cs: 'csharp',
  php: 'php',
  swift: 'swift',
  scala: 'scala',
  c: 'c',
  h: 'c',
  cpp: 'cpp',
  hpp: 'cpp',
  toml: 'ini',
  ini: 'ini',
  cfg: 'ini',
  env: 'ini',
  mjs: 'javascript',
  cjs: 'javascript',
  mts: 'typescript',
  cts: 'typescript',
  dockerfile: 'dockerfile',
  kts: 'kotlin',
  scss: 'scss',
  less: 'less',
  graphql: 'graphql',
};

export function languageOf(path: string): string {
  const extension = (path.split('/').pop() ?? '').split('.').pop()?.toLowerCase() ?? '';
  return LANGUAGE_BY_EXTENSION[extension] ?? 'plaintext';
}
