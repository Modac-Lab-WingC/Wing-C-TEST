import { useState } from 'react';

import { resetWorkspace } from '@/features/exam/api/exam-api';
import { type FileMutations, fileMutations, type UndoEntry } from '@/features/exam/hooks/file-mutations';
import type { WorkspaceState } from '@/features/exam/hooks/use-workspace';
import { toErrorMessage } from '@/features/exam/utils/error-message';
import {
  editableAreas,
  isFolder,
  isTakenPath,
  joinPath,
  promptTarget,
  targetFolder,
  uniqueCopyTarget,
} from '@/features/exam/utils/file-paths';
import { fileName, folderOf } from '@/features/exam/utils/file-tree';
import { type ConfirmOptions, useConfirm } from '@/shared/providers/confirm-context';

export type PromptKind = 'create' | 'rename';

export interface PathPrompt {
  kind: PromptKind;
  folder: string;
  source: string;
  value: string;
}

export interface Clipboard {
  mode: 'copy' | 'cut';
  path: string;
}

export interface FileOperations {
  selected: string | null;
  clipboard: Clipboard | null;
  prompt: PathPrompt | null;
  error: string | null;
  pending: boolean;
  lastUndo: string | null;
  editableFolders: string[];
  select: (path: string | null) => void;
  startCreate: (path: string | null) => void;
  startRename: (path: string) => void;
  editPrompt: (value: string) => void;
  cancelPrompt: () => void;
  submitPrompt: () => Promise<void>;
  copy: (path: string) => void;
  cut: (path: string) => void;
  paste: (path: string | null) => Promise<void>;
  remove: (path: string) => Promise<void>;
  undo: () => Promise<void>;
  reset: () => Promise<void>;
}

const MAX_UNDO = 30;

const RESET_CONFIRM: ConfirmOptions = {
  title: '시작 코드로 초기화할까요?',
  description:
    '지금까지 작성한 코드와 새로 만든 파일·폴더가 모두 사라지고, 폴더 구조도 처음 상태로 돌아갑니다. 되돌릴 수 없습니다.',
  confirmLabel: '초기화',
  destructive: true,
};

function useOperationState() {
  const [selected, select] = useState<string | null>(null);
  const [clipboard, setClipboard] = useState<Clipboard | null>(null);
  const [prompt, setPrompt] = useState<PathPrompt | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [history, setHistory] = useState<UndoEntry[]>([]);
  const confirm = useConfirm();
  return {
    confirm,
    selected,
    select,
    clipboard,
    setClipboard,
    prompt,
    setPrompt,
    error,
    setError,
    pending,
    setPending,
    history,
    setHistory,
  };
}

type OperationState = ReturnType<typeof useOperationState>;

function simpleActions(
  state: OperationState,
  workspace: WorkspaceState,
): Pick<FileOperations, 'startCreate' | 'startRename' | 'editPrompt' | 'cancelPrompt' | 'copy' | 'cut'> {
  return {
    startCreate: (path) => {
      state.setError(null);
      const folder = targetFolder(workspace.files, path, workspace.editableFolders);
      state.setPrompt({ kind: 'create', folder, source: '', value: '' });
    },
    startRename: (path) => {
      state.setError(null);
      state.setPrompt({ kind: 'rename', folder: folderOf(path), source: path, value: fileName(path) });
    },
    editPrompt: (value) => {
      state.setPrompt((prev) => (prev === null ? prev : { ...prev, value }));
    },
    cancelPrompt: () => {
      state.setPrompt(null);
      state.setError(null);
    },
    copy: (path) => {
      state.setClipboard({ mode: 'copy', path });
    },
    cut: (path) => {
      state.setClipboard({ mode: 'cut', path });
    },
  };
}

type Runner = (work: () => Promise<UndoEntry | null>) => Promise<void>;

function historyActions(
  sessionId: string,
  workspace: WorkspaceState,
  state: OperationState,
  run: Runner,
): Pick<FileOperations, 'undo' | 'reset'> {
  return {
    undo: async () => {
      const last = state.history.at(-1);
      if (last === undefined) {
        return;
      }
      state.setHistory((prev) => prev.slice(0, -1));
      await run(async () => {
        await last.undo();
        return null;
      });
    },
    reset: async () => {
      if (!(await state.confirm(RESET_CONFIRM))) {
        return;
      }
      await run(async () => {
        await resetWorkspace(sessionId);
        editableAreas(workspace.files, workspace.editableFolders).forEach(workspace.forget);
        state.setHistory([]);
        state.setClipboard(null);
        return null;
      });
    },
  };
}

function promptSubmitter(
  state: OperationState,
  workspace: WorkspaceState,
  mutations: FileMutations,
  run: Runner,
): () => Promise<void> {
  return async () => {
    const current = state.prompt;
    const target = promptTarget(current);
    if (current === null || target === null) {
      state.setPrompt(null);
      return;
    }
    if (isTakenPath(workspace.files, target)) {
      state.setError(`이미 같은 이름이 있습니다: ${target}`);
      return;
    }
    await run(async () => {
      const entry = await (current.kind === 'create'
        ? mutations.create(target)
        : mutations.move(current.source, target));
      state.setPrompt(null);
      state.select(target);
      return entry;
    });
  };
}

export function useFileOperations(sessionId: string, workspace: WorkspaceState): FileOperations {
  const state = useOperationState();
  const mutations = fileMutations(sessionId, workspace);

  const run = async (work: () => Promise<UndoEntry | null>) => {
    state.setPending(true);
    state.setError(null);
    try {
      await workspace.saveAll();
      const entry = await work();
      if (entry !== null) {
        state.setHistory((prev) => [...prev, entry].slice(-MAX_UNDO));
      }
      await workspace.refreshFiles();
    } catch (reason) {
      state.setError(toErrorMessage(reason));
    } finally {
      state.setPending(false);
    }
  };

  const submitPrompt = promptSubmitter(state, workspace, mutations, run);

  const paste = async (path: string | null) => {
    const entry = state.clipboard;
    if (entry === null) {
      return;
    }
    const folder = targetFolder(workspace.files, path, workspace.editableFolders);
    await run(async () => {
      if (entry.mode === 'copy') {
        return mutations.copy(entry.path, uniqueCopyTarget(workspace.files, entry.path, folder));
      }
      state.setClipboard(null);
      return mutations.move(entry.path, joinPath(folder, fileName(entry.path)));
    });
  };

  const remove = async (path: string) => {
    const label = isFolder(workspace.files, path) ? '폴더와 그 안의 파일을 모두' : '파일을';
    const confirmed = await state.confirm({
      title: `${label === '파일을' ? '파일' : '폴더'}을 삭제할까요?`,
      description: `'${path}' ${label} 삭제합니다. ⌘Z / Ctrl+Z 로 되돌릴 수 있습니다.`,
      confirmLabel: '삭제',
      destructive: true,
    });
    if (!confirmed) {
      return;
    }
    await run(async () => {
      state.select(null);
      return mutations.remove(path);
    });
  };

  return {
    selected: state.selected,
    clipboard: state.clipboard,
    prompt: state.prompt,
    error: state.error,
    pending: state.pending,
    lastUndo: state.history.at(-1)?.label ?? null,
    editableFolders: workspace.editableFolders,
    select: state.select,
    ...simpleActions(state, workspace),
    submitPrompt,
    paste,
    remove,
    ...historyActions(sessionId, workspace, state, run),
  };
}
