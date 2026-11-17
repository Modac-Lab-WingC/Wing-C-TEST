export type ReflectionKind = 'diagnosis' | 'prevention' | 'design' | 'ai_collaboration';

export type ReflectionStatus = 'generating' | 'ready' | 'completed';

export interface ReflectionQuestion {
  position: number;
  kind: ReflectionKind;
  question: string;
  answer: string | null;
  context: string | null;
}

export interface ReflectionView {
  status: ReflectionStatus;
  submittedAt: string | null;
  questions: ReflectionQuestion[];
}

export type AnswerSaveState = 'idle' | 'pending' | 'saving' | 'saved' | 'error';
