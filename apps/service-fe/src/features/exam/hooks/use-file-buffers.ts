import { useCallback, useRef, useState } from 'react';

import { writeWorkspaceFile } from '@/features/exam/api/exam-api';
import type { FileEdit } from '@/features/exam/types/exam';

export interface Buffer {
  content: string;
  saved: string;
  editable: boolean;
}

export interface FileBuffers {
  buffers: Record<string, Buffer>;
  has: (path: string) => boolean;
  load: (path: string, content: string, editable: boolean) => void;
  change: (path: string, content: string) => void;
  saveAll: () => Promise<void>;
  replaceWithSaved: (edits: FileEdit[]) => void;
  isDirty: (path: string) => boolean;
  forget: (matches: (path: string) => boolean) => void;
}

type BufferMap = Record<string, Buffer>;

function needsSave(buffer: Buffer | undefined): buffer is Buffer {
  return buffer !== undefined && buffer.editable && buffer.content !== buffer.saved;
}

function markSaved(buffers: BufferMap, path: string, sent: string): BufferMap {
  const current = buffers[path];
  return current === undefined ? buffers : { ...buffers, [path]: { ...current, saved: sent } };
}

function useBufferStore() {
  const [buffers, setBuffers] = useState<BufferMap>({});
  const buffersRef = useRef<BufferMap>(buffers);

  const commit = useCallback((update: (prev: BufferMap) => BufferMap) => {
    const next = update(buffersRef.current);
    if (next !== buffersRef.current) {
      buffersRef.current = next;
      setBuffers(next);
    }
  }, []);

  return { buffers, buffersRef, commit };
}

function useSerialSaves(sessionId: string, store: ReturnType<typeof useBufferStore>) {
  const { buffersRef, commit } = store;
  const savesRef = useRef(new Map<string, Promise<void>>());

  return useCallback(
    (path: string): Promise<void> => {
      const previous = savesRef.current.get(path) ?? Promise.resolve();
      const save = previous
        .catch(() => undefined)
        .then(async () => {
          const buffer = buffersRef.current[path];
          if (!needsSave(buffer)) {
            return;
          }
          const sent = buffer.content;
          await writeWorkspaceFile(sessionId, path, sent);
          commit((prev) => markSaved(prev, path, sent));
        });
      savesRef.current.set(path, save);
      const release = () => {
        if (savesRef.current.get(path) === save) {
          savesRef.current.delete(path);
        }
      };
      void save.then(release, release);
      return save;
    },
    [sessionId, buffersRef, commit],
  );
}

export function useFileBuffers(sessionId: string): FileBuffers {
  const store = useBufferStore();
  const { buffers, buffersRef, commit } = store;
  const saveFile = useSerialSaves(sessionId, store);

  const has = useCallback((path: string) => path in buffersRef.current, [buffersRef]);

  const load = useCallback(
    (path: string, content: string, editable: boolean) => {
      commit((prev) => ({ ...prev, [path]: { content, saved: content, editable } }));
    },
    [commit],
  );

  const change = useCallback(
    (path: string, content: string) => {
      commit((prev) => {
        const current = prev[path];
        return current === undefined || current.content === content
          ? prev
          : { ...prev, [path]: { ...current, content } };
      });
    },
    [commit],
  );

  const saveAll = useCallback(async () => {
    const dirty = Object.keys(buffersRef.current).filter((path) => needsSave(buffersRef.current[path]));
    await Promise.all(dirty.map(saveFile));
  }, [buffersRef, saveFile]);

  const replaceWithSaved = useCallback(
    (edits: FileEdit[]) => {
      commit((prev) => {
        const next = { ...prev };
        for (const edit of edits) {
          next[edit.path] = { content: edit.content, saved: edit.content, editable: true };
        }
        return next;
      });
    },
    [commit],
  );

  const isDirty = useCallback(
    (path: string) => {
      const buffer = buffers[path];
      return buffer !== undefined && buffer.content !== buffer.saved;
    },
    [buffers],
  );

  const forget = useCallback(
    (matches: (path: string) => boolean) => {
      commit((prev) => {
        const kept = Object.entries(prev).filter(([path]) => !matches(path));
        return kept.length === Object.keys(prev).length ? prev : Object.fromEntries(kept);
      });
    },
    [commit],
  );

  return { buffers, has, load, change, saveAll, replaceWithSaved, isDirty, forget };
}
