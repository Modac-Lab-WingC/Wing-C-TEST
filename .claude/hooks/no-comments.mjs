#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, extname, isAbsolute, relative, resolve } from 'node:path';

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const MAX_REPORTED = 8;
const BLOCK = 2;

const SCRIPT_EXTENSIONS = new Set(['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs']);
const JSON_EXTENSIONS = new Set(['.json', '.jsonc']);
const CSS_EXTENSIONS = new Set(['.css', '.scss']);
const MARKUP_EXTENSIONS = new Set(['.html', '.md', '.mdx', '.svg', '.xml']);
const HASH_EXTENSIONS = new Set(['.yml', '.yaml', '.sh', '.conf', '.toml']);
const HASH_FILENAMES = new Set([
  'Dockerfile',
  '.gitignore',
  '.dockerignore',
  '.prettierignore',
  '.npmrc',
  '.editorconfig',
  '.nvmrc',
  '.gitattributes',
]);
const IGNORED_PATHS = [/\.gen\.ts$/, /(^|\/)node_modules\//, /(^|\/)dist\//, /(^|\/)coverage\//, /pnpm-lock\.yaml$/];

function languageOf(path) {
  const name = basename(path);
  const extension = extname(path);
  if (SCRIPT_EXTENSIONS.has(extension)) {
    return 'script';
  }
  if (JSON_EXTENSIONS.has(extension)) {
    return 'json';
  }
  if (CSS_EXTENSIONS.has(extension)) {
    return 'css';
  }
  if (MARKUP_EXTENSIONS.has(extension)) {
    return 'markup';
  }
  if (
    HASH_EXTENSIONS.has(extension) ||
    HASH_FILENAMES.has(name) ||
    name.startsWith('.env') ||
    name.startsWith('Dockerfile')
  ) {
    return 'hash';
  }
  return null;
}

function isChecked(path) {
  const relativePath = relative(projectDir, path);
  return languageOf(path) !== null && !IGNORED_PATHS.some((pattern) => pattern.test(relativePath));
}

function loadTypeScript() {
  const require = createRequire(import.meta.url);
  for (const base of ['packages/eslint-config', 'apps/backend', 'apps/service-fe', 'apps/admin-fe', '.']) {
    try {
      return require(require.resolve('typescript', { paths: [resolve(projectDir, base)] }));
    } catch {
      continue;
    }
  }
  return null;
}

const ts = loadTypeScript();

function scriptKindOf(path) {
  const extension = extname(path);
  if (JSON_EXTENSIONS.has(extension)) {
    return ts.ScriptKind.JSON;
  }
  if (extension === '.tsx') {
    return ts.ScriptKind.TSX;
  }
  if (extension === '.jsx') {
    return ts.ScriptKind.JSX;
  }
  if (['.js', '.mjs', '.cjs'].includes(extension)) {
    return ts.ScriptKind.JS;
  }
  return ts.ScriptKind.TS;
}

function isLiteralLike(node) {
  return (
    ts.isStringLiteral(node) ||
    ts.isNoSubstitutionTemplateLiteral(node) ||
    ts.isTemplateHead(node) ||
    ts.isTemplateMiddle(node) ||
    ts.isTemplateTail(node) ||
    ts.isRegularExpressionLiteral(node) ||
    ts.isJsxText(node)
  );
}

function scriptComments(text, path) {
  const sourceFile = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, scriptKindOf(path));
  const literalSpans = [];
  const ranges = new Map();
  const collect = (commentRanges) => {
    for (const range of commentRanges ?? []) {
      ranges.set(range.pos, range.end);
    }
  };
  const visit = (node) => {
    if (isLiteralLike(node)) {
      literalSpans.push([node.getStart(sourceFile), node.getEnd()]);
    }
    collect(ts.getLeadingCommentRanges(text, node.getFullStart()));
    collect(ts.getTrailingCommentRanges(text, node.getEnd()));
    for (const child of node.getChildren(sourceFile)) {
      visit(child);
    }
  };
  visit(sourceFile);
  const insideLiteral = (pos) => literalSpans.some(([start, end]) => pos >= start && pos < end);
  return [...ranges.entries()].filter(([pos]) => !insideLiteral(pos)).map(([pos, end]) => text.slice(pos, end));
}

function cssComments(text) {
  const comments = [];
  let quote = null;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quote !== null) {
      if (char === '\\') {
        index += 1;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === '/' && text[index + 1] === '*') {
      const end = text.indexOf('*/', index + 2);
      const stop = end === -1 ? text.length : end + 2;
      comments.push(text.slice(index, stop));
      index = stop - 1;
    }
  }
  return comments;
}

function markupComments(text) {
  return text.match(/<!--[\s\S]*?-->/g) ?? [];
}

function hashCommentInLine(line) {
  let quote = null;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quote !== null) {
      if (char === '\\') {
        index += 1;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === '#' && (index === 0 || /\s/.test(line[index - 1] ?? ''))) {
      return line.slice(index);
    }
  }
  return null;
}

function hashComments(text) {
  return text
    .split('\n')
    .filter((line, index) => !(index === 0 && line.startsWith('#!')))
    .map(hashCommentInLine)
    .filter((comment) => comment !== null);
}

function commentsOf(text, path) {
  switch (languageOf(path)) {
    case 'script':
    case 'json':
      return ts === null ? [] : scriptComments(text, path);
    case 'css':
      return cssComments(text);
    case 'markup':
      return markupComments(text);
    case 'hash':
      return hashComments(text);
    default:
      return [];
  }
}

function addedComments(before, after, path) {
  const remaining = new Map();
  for (const comment of commentsOf(before, path)) {
    const key = comment.trim();
    remaining.set(key, (remaining.get(key) ?? 0) + 1);
  }
  const added = [];
  for (const comment of commentsOf(after, path)) {
    const key = comment.trim();
    const count = remaining.get(key) ?? 0;
    if (count > 0) {
      remaining.set(key, count - 1);
    } else {
      added.push(key);
    }
  }
  return added;
}

function readStdin() {
  try {
    return JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return {};
  }
}

function readIfExists(path) {
  return existsSync(path) ? readFileSync(path, 'utf8') : '';
}

function applyEdit(text, edit) {
  if (typeof edit.old_string !== 'string' || typeof edit.new_string !== 'string' || !text.includes(edit.old_string)) {
    return null;
  }
  return edit.replace_all === true
    ? text.split(edit.old_string).join(edit.new_string)
    : text.replace(edit.old_string, () => edit.new_string);
}

function contentAfterTool(toolName, input, before) {
  if (toolName === 'Write') {
    return typeof input.content === 'string' ? input.content : null;
  }
  const edits = toolName === 'MultiEdit' ? (input.edits ?? []) : [input];
  let text = before;
  for (const edit of edits) {
    text = applyEdit(text, edit);
    if (text === null) {
      return null;
    }
  }
  return text;
}

function preview(comments) {
  const shown = comments.slice(0, MAX_REPORTED).map((comment) => `  ${comment.split('\n')[0]}`);
  const rest = comments.length > MAX_REPORTED ? [`  … 외 ${String(comments.length - MAX_REPORTED)}개`] : [];
  return [...shown, ...rest].join('\n');
}

const RULE = [
  '이 레포에서는 에이전트가 주석을 쓸 수 없습니다(.claude/hooks/no-comments.mjs).',
  '주석 없이 다시 작성하세요. 설명이 필요하면 함수·변수·타입 이름으로 드러내고, 긴 설명은 .claude/docs 나 PR 설명에 씁니다.',
].join('\n');

function runPreToolUse(payload) {
  const toolName = payload.tool_name;
  const input = payload.tool_input ?? {};
  if (!['Write', 'Edit', 'MultiEdit'].includes(toolName) || typeof input.file_path !== 'string') {
    return 0;
  }
  const path = isAbsolute(input.file_path) ? input.file_path : resolve(projectDir, input.file_path);
  if (!isChecked(path)) {
    return 0;
  }
  const before = readIfExists(path);
  const after = contentAfterTool(toolName, input, before);
  if (after === null) {
    return 0;
  }
  const added = addedComments(before, after, path);
  if (added.length === 0) {
    return 0;
  }
  process.stderr.write(
    `${RULE}\n\n${relative(projectDir, path)} 에 새 주석 ${String(added.length)}개:\n${preview(added)}\n`,
  );
  return BLOCK;
}

function git(args) {
  return execFileSync('git', args, { cwd: projectDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
}

function hasHead() {
  try {
    git(['rev-parse', '--verify', 'HEAD']);
    return true;
  } catch {
    return false;
  }
}

function changedFiles() {
  const tracked = git(['diff', '--name-only', 'HEAD']).split('\n');
  const untracked = git(['ls-files', '--others', '--exclude-standard']).split('\n');
  return [...new Set([...tracked, ...untracked])].filter((file) => file !== '');
}

function committedContent(file) {
  try {
    return git(['show', `HEAD:${file}`]);
  } catch {
    return '';
  }
}

function runStop(payload) {
  if (payload.stop_hook_active === true || !hasHead()) {
    return 0;
  }
  const findings = [];
  for (const file of changedFiles()) {
    const path = resolve(projectDir, file);
    if (!isChecked(path) || !existsSync(path)) {
      continue;
    }
    const added = addedComments(committedContent(file), readFileSync(path, 'utf8'), path);
    if (added.length > 0) {
      findings.push(`${file} (${String(added.length)}개)\n${preview(added)}`);
    }
  }
  if (findings.length === 0) {
    return 0;
  }
  process.stderr.write(
    `${RULE}\n\nHEAD 이후 새로 생긴 주석이 남아 있습니다. 지운 뒤 끝내세요. 사용자가 직접 쓴 주석으로 보이면 지우기 전에 사용자에게 확인하세요.\n\n${findings.join('\n\n')}\n`,
  );
  return BLOCK;
}

const payload = readStdin();
const mode = process.argv[2];
process.exitCode = mode === 'stop' ? runStop(payload) : runPreToolUse(payload);
