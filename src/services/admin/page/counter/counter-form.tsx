'use client'

import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import type { Counter } from '@/lib/counter'
import { AdminSection, ImageField, NumberInput, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'
import type { FormProps } from './content-page'
import { SaveBar } from './save-bar'
import { useContent } from './use-content'

const KINDS = { choice: '고르기', text: '적기' } as const

export function CounterForm({ initial, busy, onSave }: FormProps) {
  const { counter, questions, setQuestions, error, put, set, submit } = useContent(initial, onSave)
  const { hero, seats, chef, caution, booking, location, contact } = counter
  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <AdminSection title="첫 화면" description="사진에서 자리가 놓이는 곳은 빈 나무로 남겨 주세요. 넓은 화면은 아래쪽, 휴대폰은 오른쪽이에요.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="영어 이름" value={counter.name} onChange={(name) => put({ name })} />
          <TextInput label="한글 이름" value={counter.koreanName} onChange={(koreanName) => put({ koreanName })} />
          <TextInput label="세로로 서는 한 줄" value={hero.title} onChange={(title) => set('hero', { title })} />
          <span className="max-sm:hidden" />
          <ImageField label="넓은 화면 사진 (가로 16:9)" image={hero.image} onChange={(image) => image && set('hero', { image })} />
          <ImageField label="휴대폰 사진 (세로 9:16)" image={hero.mobileImage} onChange={(mobileImage) => mobileImage && set('hero', { mobileImage })} />
        </div>
      </AdminSection>
      <AdminSection title="자리" description="1번부터 차례로 세요. 모서리나 기둥으로 떨어진 곳은 나란한 자리로 권하지 않아요.">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberInput label="자리 수" unit="자리" value={seats.count} onChange={(count) => set('seats', { count })} />
          <NumberInput label="한 번에 예약하는 인원" unit="명까지" value={seats.party} onChange={(party) => set('seats', { party })} />
        </div>
        <fieldset>
          <legend className="text-label font-semibold">떨어진 곳</legend>
          <div className="mt-1 flex flex-wrap gap-x-5">
            {Array.from({ length: Math.max(0, Math.min(14, seats.count) - 1) }, (_, index) => index + 1).map((after) => (
              <Label key={after} className="flex min-h-11 items-center gap-2 text-label tabular-nums"><Checkbox checked={seats.gaps.includes(after)} onCheckedChange={(on) => set('seats', { gaps: on === true ? [...seats.gaps, after].sort((a, b) => a - b) : seats.gaps.filter((other) => other !== after) })} /> {after}번과 {after + 1}번 사이</Label>
            ))}
          </div>
        </fieldset>
        <RowsEditor rows={seats.notes} noun="자리 설명" blank={() => ({ seat: 1, text: '' })} onChange={(notes) => set('seats', { notes })}>
          {(row, change) => (
            <>
              <NumberInput label="자리" unit="번" value={row.seat} onChange={(seat) => change({ seat })} />
              <TextInput label="설명" value={row.text} placeholder="도마 바로 앞" onChange={(text) => change({ text })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>
      <AdminSection title="예약 받기">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberInput label="시작하기 몇 분 전까지" unit="분" value={booking.lead} helperText="180이면 세 시간 전까지 받아요." onChange={(lead) => set('booking', { lead })} />
          <NumberInput label="몇 달 뒤까지" unit="달" value={booking.months} onChange={(months) => set('booking', { months })} />
        </div>
      </AdminSection>
      <AdminSection title="쉬는 날" description="해마다 쉬는 날은 12-25, 그해만 쉬는 날은 2027-02-08처럼 적어 주세요. 쉬는 요일은 부와 시각에서 정해요.">
        <RowsEditor rows={counter.closures} noun="쉬는 날" blank={() => ({ day: '', name: '' })} onChange={(closures) => put({ closures })}>
          {(row, change) => (
            <>
              <TextInput label="날짜" value={row.day} placeholder="12-25" onChange={(day) => change({ day: day.trim() })} />
              <TextInput label="까닭" value={row.name} onChange={(name) => change({ name })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>
      <AdminSection title="날것과 알레르기" description="예약하는 화면과 이용 안내에 늘 나와요.">
        <TextInput label="날것" multiline value={caution.raw} onChange={(raw) => set('caution', { raw })} />
        <TextInput label="알레르기" multiline value={caution.allergy} helperText="오신 날 자리에서 다시 확인한다는 말을 남겨 두세요." onChange={(allergy) => set('caution', { allergy })} />
      </AdminSection>
      <AdminSection title="원산지" description="확인한 원산지만 적어 주세요.">
        <RowsEditor rows={counter.origins} noun="원산지" blank={() => ({ name: '', value: '' })} onChange={(origins) => put({ origins })}>
          {(row, change) => (
            <>
              <TextInput label="재료" value={row.name} onChange={(name) => change({ name })} />
              <TextInput label="원산지" value={row.value} onChange={(value) => change({ value })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>
      <AdminSection title="예약할 때 묻는 것" description="이름과 전화번호, 못 먹는 재료, 하고 싶은 말은 늘 물어요.">
        <RowsEditor rows={questions} noun="질문" blank={() => ({ id: null, label: '', kind: 'choice' as const, options: ['', ''], required: false })} onChange={setQuestions}>
          {(question, change) => (
            <>
              <TextInput label="질문" value={question.label} onChange={(label) => change({ label })} />
              <PickChips label="답하는 방법" options={Object.values(KINDS)} value={KINDS[question.kind]} onChange={(label) => change({ kind: label === KINDS.choice ? 'choice' : 'text' })} />
              {question.kind === 'choice' ? <TextInput label="고를 것" multiline helperText="한 줄에 하나씩 적어 주세요." value={question.options.join('\n')} onChange={(value) => change({ options: value.split('\n') })} /> : null}
              <Label className="flex min-h-11 items-center gap-2.5 self-end text-label"><Checkbox checked={question.required} onCheckedChange={(required) => change({ required: required === true })} /> 꼭 답해야 해요</Label>
            </>
          )}
        </RowsEditor>
      </AdminSection>
      <AdminSection title="주방장">
        <TextInput label="이름" value={chef.name} onChange={(name) => set('chef', { name })} />
        <TextInput label="글" multiline value={chef.text} onChange={(text) => set('chef', { text })} />
      </AdminSection>
      <AdminSection title="손"><Pictures ratio="세로 4:5" rows={counter.hands} noun="장면" blank={location.image} onChange={(hands) => put({ hands })} /></AdminSection>
      <AdminSection title="재료 사진"><Pictures ratio="세로 4:5" rows={counter.materials} noun="재료" blank={location.image} onChange={(materials) => put({ materials })} /></AdminSection>
      <AdminSection title="공간"><Pictures ratio="가로 3:2" rows={counter.places} noun="곳" blank={location.image} onChange={(places) => put({ places })} /></AdminSection>
      <AdminSection title="이용 안내"><Guides rows={counter.guides} noun="안내" onChange={(guides) => put({ guides })} /></AdminSection>
      <AdminSection title="오시는 길">
        <TextInput label="주소" value={location.address} onChange={(address) => set('location', { address })} />
        <TextInput label="지도 주소" value={location.mapUrl} placeholder="https://" helperText="네이버나 카카오 지도의 공유 주소를 넣으면 지도 단추가 생겨요." onChange={(mapUrl) => set('location', { mapUrl })} />
        <ImageField label="사진 (가로 3:2)" image={location.image} onChange={(image) => image && set('location', { image })} />
        <Guides rows={location.guides} noun="오는 방법" onChange={(guides) => set('location', { guides })} />
      </AdminSection>
      <AdminSection title="연락처와 사업자 정보">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="전화" value={contact.phone} onChange={(phone) => set('contact', { phone })} />
          <TextInput label="이메일" value={contact.email} onChange={(email) => set('contact', { email })} />
          <TextInput label="대표" value={contact.owner} onChange={(owner) => set('contact', { owner })} />
          <TextInput label="사업자등록번호" value={contact.businessNumber} onChange={(businessNumber) => set('contact', { businessNumber })} />
        </div>
      </AdminSection>
      <SaveBar busy={busy} error={error} />
    </form>
  )
}

function Pictures({ rows, noun, ratio, blank, onChange }: { rows: Counter['places']; noun: string; ratio: string; blank: Counter['places'][number]['image']; onChange(rows: Counter['places']): void }) {
  return (
    <RowsEditor rows={rows} noun={noun} blank={() => ({ name: '', text: '', image: rows[0]?.image ?? blank })} onChange={onChange}>
      {(row, change) => (
        <>
          <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
          <TextInput label="글" value={row.text} onChange={(text) => change({ text })} />
          <ImageField label={`사진 (${ratio})`} image={row.image} onChange={(image) => image && change({ image })} />
        </>
      )}
    </RowsEditor>
  )
}

function Guides({ rows, noun, onChange }: { rows: Counter['guides']; noun: string; onChange(rows: Counter['guides']): void }) {
  return (
    <RowsEditor rows={rows} noun={noun} blank={() => ({ title: '', text: '' })} onChange={onChange}>
      {(row, change) => (
        <>
          <TextInput label="제목" value={row.title} onChange={(title) => change({ title })} />
          <TextInput label="내용" multiline value={row.text} onChange={(text) => change({ text })} />
        </>
      )}
    </RowsEditor>
  )
}
