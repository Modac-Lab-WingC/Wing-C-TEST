import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';

import { IncidentContentView } from '@/features/incident/components/incident-content-view';
import { IncidentListFields, IncidentTextFields } from '@/features/incident/components/incident-form-fields';
import { NAME_MAX, TITLE_MAX } from '@/features/incident/constants/incident-fields';
import { type IncidentFormState, useIncidentForm } from '@/features/incident/hooks/use-incident-form';
import { toPreviewContent } from '@/features/incident/utils/incident-draft';
import { FormMessage, LabeledField, NativeSelect } from '@/shared/ui/form-parts';
import { Notice } from '@/shared/ui/notice';
import { PageSection } from '@/shared/ui/page-section';

function WritingGuide() {
  return (
    <Notice tone="risk" title="쓰기 전에 꼭 확인하세요">
      사람 이름·연락처·사내 주소(URL·호스트명)를 쓰지 않습니다 — 원리·증상·원인 등 LLM 에 들어가는 칸에 있으면 등록이
      거절됩니다. 꼭 필요한 로그 원문은 &quot;원래 로그 문구·지표 값&quot;에만 넣습니다. 회사·제품 고유 이름은
      &quot;과제에 나오면 안 되는 이름&quot;에 따로 적습니다. 등록한 뒤에는 고칠 수 없습니다(새로 등록하고 이전 것은
      보관). 회사 고유 이름이나 수치보다 &quot;왜 그런 일이 생겼는지&quot;가 중요합니다.
    </Notice>
  );
}

function HeadFields({ form }: { form: IncidentFormState }) {
  return (
    <div className="grid gap-2 md:grid-cols-[14rem_1fr_12rem]">
      <LabeledField label="직군 *">
        <NativeSelect
          value={form.draft.sub}
          onChange={(event) => {
            form.change({ sub: event.target.value });
          }}
        >
          <option value="">{form.subs.loading ? '불러오는 중…' : '고르세요'}</option>
          {(form.subs.data ?? []).map((sub) => (
            <option key={sub.id} value={sub.id}>
              {sub.label} ({sub.id}){sub.in_pilot ? ' · 시범' : ''}
            </option>
          ))}
        </NativeSelect>
      </LabeledField>
      <LabeledField label="제목 * (화면 표시용, 과제에는 쓰지 않음)">
        <Input
          value={form.draft.title}
          maxLength={TITLE_MAX}
          onChange={(event) => {
            form.change({ title: event.target.value });
          }}
        />
      </LabeledField>
      <LabeledField label="작성자 *">
        <Input
          value={form.draft.submittedBy}
          maxLength={NAME_MAX}
          onChange={(event) => {
            form.change({ submittedBy: event.target.value });
          }}
        />
      </LabeledField>
      {form.subs.error !== null && <p className="text-sm text-destructive">직군 목록: {form.subs.error}</p>}
    </div>
  );
}

function EditStep({ form }: { form: IncidentFormState }) {
  return (
    <>
      <WritingGuide />
      <PageSection id="incident-head" title="기본 정보">
        <HeadFields form={form} />
      </PageSection>
      <PageSection id="incident-texts" title="사례 내용 (모두 필수)">
        <IncidentTextFields form={form} />
      </PageSection>
      <PageSection id="incident-lists" title="추가 재료 (선택)">
        <IncidentListFields form={form} />
      </PageSection>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={form.review}>
          등록 전에 다시 보기
        </Button>
        <FormMessage message={form.message} />
      </div>
    </>
  );
}

function ReviewStep({ form, companyId }: { form: IncidentFormState; companyId: string }) {
  return (
    <>
      <Notice tone="ok" title="이 내용으로 등록합니다">
        {companyId} · {form.draft.sub} · &quot;{form.draft.title.trim()}&quot; · 작성 {form.draft.submittedBy.trim()}.
        등록하면 검토 대기 상태가 되고, 다른 사람이 공유 승인해야 과제에 쓰입니다. 등록 뒤에는 고칠 수 없습니다.
      </Notice>
      <PageSection id="incident-preview" title="다시 보기">
        <IncidentContentView content={toPreviewContent(form.draft)} />
      </PageSection>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" disabled={form.submitting} onClick={form.backToEdit}>
          고치러 돌아가기
        </Button>
        <Button type="button" disabled={form.submitting} onClick={form.submit}>
          {form.submitting ? '등록하는 중…' : '등록'}
        </Button>
        <FormMessage message={form.message} />
      </div>
    </>
  );
}

export function IncidentForm({ companyId }: { companyId: string }) {
  const form = useIncidentForm(companyId);
  return (
    <div className="flex flex-col gap-4">
      {form.step === 'edit' ? <EditStep form={form} /> : <ReviewStep form={form} companyId={companyId} />}
    </div>
  );
}
