import * as monaco from 'monaco-editor';

export const SHIKI_THEMES = {
  dark: 'dark-plus',
  light: 'light-plus',
} as const;

const SHIKI_LANGUAGE_BY_MONACO_LANGUAGE: Record<string, string> = {
  typescript: 'tsx',
  javascript: 'jsx',
  json: 'json',
  css: 'css',
  html: 'html',
  markdown: 'markdown',
  java: 'java',
  kotlin: 'kotlin',
  yaml: 'yaml',
  sql: 'sql',
  xml: 'xml',
  ini: 'ini',
  shell: 'shellscript',
  dockerfile: 'docker',
};

async function setUpHighlighter(): Promise<void> {
  const [{ createHighlighterCore }, { createJavaScriptRegexEngine }, { shikiToMonaco }] = await Promise.all([
    import('shiki/core'),
    import('shiki/engine/javascript'),
    import('@shikijs/monaco'),
  ]);
  const highlighter = await createHighlighterCore({
    engine: createJavaScriptRegexEngine(),
    themes: [import('shiki/themes/dark-plus.mjs'), import('shiki/themes/light-plus.mjs')],
    langs: [
      import('shiki/langs/tsx.mjs'),
      import('shiki/langs/jsx.mjs'),
      import('shiki/langs/json.mjs'),
      import('shiki/langs/css.mjs'),
      import('shiki/langs/html.mjs'),
      import('shiki/langs/markdown.mjs'),
      import('shiki/langs/java.mjs'),
      import('shiki/langs/kotlin.mjs'),
      import('shiki/langs/yaml.mjs'),
      import('shiki/langs/sql.mjs'),
      import('shiki/langs/xml.mjs'),
      import('shiki/langs/ini.mjs'),
      import('shiki/langs/shellscript.mjs'),
      import('shiki/langs/docker.mjs'),
    ],
  });
  shikiToMonaco(
    {
      ...highlighter,
      getLoadedLanguages: () => Object.keys(SHIKI_LANGUAGE_BY_MONACO_LANGUAGE),
      getLanguage: (language) =>
        highlighter.getLanguage(
          typeof language === 'string' ? (SHIKI_LANGUAGE_BY_MONACO_LANGUAGE[language] ?? language) : language,
        ),
    },
    monaco,
  );
}

let highlighterReady: Promise<void> | undefined;

export function loadMonacoHighlighter(): Promise<void> {
  highlighterReady ??= setUpHighlighter();
  return highlighterReady;
}
