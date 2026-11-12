import Editor from '@monaco-editor/react';

import { configureMonaco, languageOf } from '@/shared/utils/monaco-environment';

configureMonaco();

const EDITOR_FONT_SIZE = 13;

interface CodeEditorProps {
  path: string;
  value: string;
  readOnly: boolean;
  onChange: (value: string) => void;
}

export function CodeEditor({ path, value, readOnly, onChange }: CodeEditorProps) {
  return (
    <Editor
      path={path}
      value={value}
      language={languageOf(path)}
      theme="vs"
      onChange={(next) => {
        onChange(next ?? '');
      }}
      options={{
        readOnly,
        fontSize: EDITOR_FONT_SIZE,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2,
      }}
    />
  );
}
