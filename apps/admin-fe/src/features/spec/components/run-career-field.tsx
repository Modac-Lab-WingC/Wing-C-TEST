import type { CareerChoice } from '@/features/spec/hooks/use-career-choice';
import { CareerLevelChoice } from '@/shared/ui/career-level-choice';

export function RunCareerField({ career }: { career: CareerChoice }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-dashed p-3">
      <span className="text-sm font-medium">신입·경력</span>
      <span className="text-xs text-muted-foreground">
        이 공고는 아직 정해지지 않았습니다. 고른 값이 실행과 함께 공고에 저장되고, 같은 공고의 과제·빌드가 모두 이 값을
        씁니다.
        {career.estimated && ' 공고 문구로 추정한 값을 미리 골라 두었습니다.'}
      </span>
      <CareerLevelChoice value={career.level} onChange={career.choose} />
    </div>
  );
}
