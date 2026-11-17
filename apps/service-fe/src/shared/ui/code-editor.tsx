import Editor from '@monaco-editor/react';
import { useEffect, useState } from 'react';

import { configureMonaco, languageOf } from '@/shared/utils/monaco-environment';
import { loadMonacoHighlighter, SHIKI_THEMES } from '@/shared/utils/monaco-highlighter';

configureMonaco();

const EDITOR_FONT_SIZE = 13;
const EDITOR_LINE_HEIGHT = 20;
const VSCODE_FONT_FAMILY = "Menlo, Monaco, Consolas, 'Courier New', monospace";
const WIDE_TAB_LANGUAGES = new Set(['java', 'kotlin', 'python']);
const WIDE_TAB_SIZE = 4;
const NARROW_TAB_SIZE = 2;

const MONACO_THEMES = {
  dark: 'vs-dark',
  light: 'vs',
} as const;

export type CodeEditorTheme = keyof typeof MONACO_THEMES;

function useMonacoHighlighterReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    void loadMonacoHighlighter().then(() => {
      if (active) {
        setReady(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);
  return ready;
}

interface CodeEditorProps {
  path: string;
  value: string;
  readOnly: boolean;
  theme: CodeEditorTheme;
  onChange: (value: string) => void;
}

export function CodeEditor({ path, value, readOnly, theme, onChange }: CodeEditorProps) {
  const language = languageOf(path);
  const highlighterReady = useMonacoHighlighterReady();
  return (
    <Editor
      path={path}
      value={value}
      language={language}
      theme={highlighterReady ? SHIKI_THEMES[theme] : MONACO_THEMES[theme]}
      onChange={(next) => {
        onChange(next ?? '');
      }}
      options={{
        readOnly,
        fontSize: EDITOR_FONT_SIZE,
        lineHeight: EDITOR_LINE_HEIGHT,
        fontFamily: VSCODE_FONT_FAMILY,
        fontLigatures: false,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: WIDE_TAB_LANGUAGES.has(language) ? WIDE_TAB_SIZE : NARROW_TAB_SIZE,
        bracketPairColorization: { enabled: true },
        guides: { bracketPairs: 'active', indentation: true },
        renderLineHighlight: 'all',
        cursorBlinking: 'smooth',
        smoothScrolling: true,
        padding: { top: 8 },
      }}
    />
  );
}
