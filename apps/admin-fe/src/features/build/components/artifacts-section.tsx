import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@wing/ui/components/table';
import { PageSection, Placeholder } from '@/shared/ui/page-section';
import { ARTIFACT_ROLE_LABEL, BUILD_SECTION_IDS } from '@/features/build/constants/build-labels';
import type { ArtifactView } from '@/features/build/types/build';
import { formatBytes, formatDateTime, shortHash } from '@/features/build/utils/build-format';
import { CopyButton } from '@/shared/ui/copy-button';
import { Disclosure } from '@/shared/ui/disclosure';

const IMAGE_ID_PREVIEW_LENGTH = 19;

function artifactSummary(artifact: ArtifactView): string {
  const total = artifact.files.reduce((sum, file) => sum + file.size_bytes, 0);
  return `파일 ${String(artifact.files.length)}개 · ${formatBytes(total)} · ${formatDateTime(artifact.created_at)}`;
}

function ArtifactCard({ artifact }: { artifact: ArtifactView }) {
  return (
    <Disclosure
      className="flex flex-col gap-2 rounded-lg border px-3 py-2"
      summaryClassName="text-sm"
      summary={
        <>
          <span className="font-semibold">{ARTIFACT_ROLE_LABEL[artifact.role]}</span>{' '}
          <span className="text-xs text-muted-foreground">{artifactSummary(artifact)}</span>
        </>
      }
    >
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        {artifact.image_id && (
          <span className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
            image_id {artifact.image_id.slice(0, IMAGE_ID_PREVIEW_LENGTH)}…
            <CopyButton value={artifact.image_id} />
          </span>
        )}
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead>파일</TableHead>
              <TableHead className="text-right">크기</TableHead>
              <TableHead>sha256</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {artifact.files.map((file) => (
              <TableRow key={file.name}>
                <TableCell className="font-mono whitespace-normal">{file.name}</TableCell>
                <TableCell className="text-right whitespace-normal tabular-nums">
                  {formatBytes(file.size_bytes)}
                </TableCell>
                <TableCell className="whitespace-normal">
                  <span className="flex items-center gap-2 font-mono text-xs" title={file.sha256}>
                    {shortHash(file.sha256)}…
                    <CopyButton value={file.sha256} />
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Disclosure>
  );
}

export function ArtifactsSection({ artifacts }: { artifacts: ArtifactView[] }) {
  return (
    <PageSection
      id={BUILD_SECTION_IDS.artifacts}
      title="이미지 묶음"
      aside="받는 곳별 폴더 — 응시용은 응시 환경, 채점용은 채점 서버로만"
    >
      {artifacts.length === 0 ? (
        <Placeholder>등록된 묶음이 없습니다.</Placeholder>
      ) : (
        artifacts.map((artifact) => <ArtifactCard key={artifact.role} artifact={artifact} />)
      )}
    </PageSection>
  );
}
