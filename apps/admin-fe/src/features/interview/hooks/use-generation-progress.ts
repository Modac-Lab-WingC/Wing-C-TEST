import { getGeneration } from '@/features/interview/api/interviews';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import type { GenerationView, InterviewGeneration } from '@/features/interview/types/interview';
import { generationNode, initialGenerationView, isGenerating } from '@/features/interview/utils/generation-progress';
import { usePolledProgress } from '@/shared/hooks/use-polled-progress';
import type { PolledProgress } from '@/shared/utils/polled-progress';

export function useGenerationProgress(
  controller: InterviewController,
  generation: InterviewGeneration,
): PolledProgress<GenerationView> {
  const interviewId = controller.interview.interview_id;
  return usePolledProgress({
    id: `${interviewId}:${generation.thread_id}`,
    initial: initialGenerationView(controller.interview, generation),
    nodeOf: generationNode,
    isActive: isGenerating,
    immediate: true,
    load: (signal) =>
      getGeneration(interviewId, signal).then((view) => {
        controller.noteRevision(view.revision);
        return view;
      }),
    onSettled: () => {
      controller.reload(null);
    },
  });
}
