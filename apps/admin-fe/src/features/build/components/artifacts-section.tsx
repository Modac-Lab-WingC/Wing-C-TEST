import { BuildSection, Placeholder } from '@/features/build/components/build-section';
import { ARTIFACT_ROLE_LABEL, BUILD_SECTION_IDS } from '@/features/build/constants/build-labels';
import type { ArtifactView } from '@/features/build/types/build';
import { formatBytes, formatDateTime, shortHash } from '@/features/build/utils/build-format';
import { CopyButton } from '@/shared/ui/copy-button';

const IMAGE_ID_PREVIEW_LENGTH = 19;

function ArtifactCard({ artifact }: { artifact: ArtifactView }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="text-sm font-semibold">{ARTIFACT_ROLE_LABEL[artifact.role]}</h3>
        {artifact.image_id && (
          <span className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
            image_id {artifact.image_id.slice(0, IMAGE_ID_PREVIEW_LENGTH)}…
            <CopyButton value={artifact.image_id} />
          </span>
        )}
        <span className="text-xs text-muted-foreground">{formatDateTime(artifact.created_at)}</span>
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">파일</th>
              <th className="px-3 py-2 text-right font-medium">크기</th>
              <th className="px-3 py-2 font-medium">sha256</th>
            </tr>
          </thead>
          <tbody>
            {artifact.files.map((file) => (
              <tr key={file.name} className="border-b last:border-b-0">
                <td className="px-3 py-2 font-mono">{file.name}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatBytes(file.size_bytes)}</td>
                <td className="px-3 py-2">
                  <span className="flex items-center gap-2 font-mono text-xs" title={file.sha256}>
                    {shortHash(file.sha256)}…
                    <CopyButton value={file.sha256} />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ArtifactsSection({ artifacts }: { artifacts: ArtifactView[] }) {
  return (
    <BuildSection
      id={BUILD_SECTION_IDS.artifacts}
      title="이미지 묶음"
      aside="받는 곳별 폴더 — 응시용은 응시 환경, 채점용은 채점 서버로만"
    >
      {artifacts.length === 0 ? (
        <Placeholder>등록된 묶음이 없습니다.</Placeholder>
      ) : (
        artifacts.map((artifact) => <ArtifactCard key={artifact.role} artifact={artifact} />)
      )}
    </BuildSection>
  );
}
