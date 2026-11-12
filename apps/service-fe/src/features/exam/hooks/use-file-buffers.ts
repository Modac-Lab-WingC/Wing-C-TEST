import { useCallback, useEffect, useRef, useState } from 'react';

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

export function useFileBuffers(sessionId: string): FileBuffers {
  const [buffers, setBuffers] = useState<Record<string, Buffer>>({});
  const buffersRef = useRef(buffers);

  useEffect(() => {
    buffersRef.current = buffers;
  }, [buffers]);

  const has = useCallback((path: string) => path in buffersRef.current, []);

  const load = useCallback((path: string, content: string, editable: boolean) => {
    setBuffers((prev) => ({ ...prev, [path]: { content, saved: content, editable } }));
  }, []);

  const change = useCallback((path: string, content: string) => {
    setBuffers((prev) => {
      const current = prev[path];
      return current === undefined ? prev : { ...prev, [path]: { ...current, content } };
    });
  }, []);

  const saveAll = useCallback(async () => {
    const dirty = Object.entries(buffersRef.current).filter(
      ([, buffer]) => buffer.editable && buffer.content !== buffer.saved,
    );
    await Promise.all(dirty.map(([path, buffer]) => writeWorkspaceFile(sessionId, path, buffer.content)));
    setBuffers((prev) => {
      const next = { ...prev };
      for (const [path, buffer] of dirty) {
        next[path] = { ...buffer, saved: buffer.content };
      }
      return next;
    });
  }, [sessionId]);

  const replaceWithSaved = useCallback((edits: FileEdit[]) => {
    setBuffers((prev) => {
      const next = { ...prev };
      for (const edit of edits) {
        next[edit.path] = { content: edit.content, saved: edit.content, editable: true };
      }
      return next;
    });
  }, []);

  const isDirty = useCallback(
    (path: string) => {
      const buffer = buffers[path];
      return buffer !== undefined && buffer.content !== buffer.saved;
    },
    [buffers],
  );

  const forget = useCallback((matches: (path: string) => boolean) => {
    setBuffers((prev) => Object.fromEntries(Object.entries(prev).filter(([path]) => !matches(path))));
  }, []);

  return { buffers, has, load, change, saveAll, replaceWithSaved, isDirty, forget };
}
