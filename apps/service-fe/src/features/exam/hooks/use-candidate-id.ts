import { useCallback, useState } from 'react';

const STORAGE_KEY = 'wing.exam.candidateId';

function readStored(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStored(candidateId: string | null): void {
  try {
    if (candidateId === null) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, candidateId);
    }
  } catch {
    return;
  }
}

export function useCandidateId(): [string | null, (candidateId: string | null) => void] {
  const [candidateId, setCandidateId] = useState<string | null>(readStored);
  const update = useCallback((next: string | null) => {
    writeStored(next);
    setCandidateId(next);
  }, []);
  return [candidateId, update];
}
