import 'server-only'
import type { Counter } from '../../src/lib/counter'
import { sampleData } from '../../src/lib/sample-counter'
import { questionRepository, siteRepository, sittingRepository } from '../../src/server/repository'

const LOCAL = '/counter/'

/** 견본이 쓰는 사진 주소(`/counter/...`)를 모두 찾는다. 작은 사진까지 포함한다. */
export function sampleFiles(value: unknown = sampleData): string[] {
  const found = new Set<string>()
  const walk = (child: unknown) => {
    if (typeof child === 'string' && child.startsWith(LOCAL)) found.add(child)
    else if (child && typeof child === 'object') Object.values(child).forEach(walk)
  }
  walk(value)
  return [...found]
}

/** 견본 주소를 저장소 주소로 바꾼 사본을 만든다. */
function withUploads<T>(value: T, uploads: Record<string, string>): T {
  return JSON.parse(JSON.stringify(value), (_key, child: unknown) => {
    if (typeof child !== 'string' || !child.startsWith(LOCAL)) return child
    const url = uploads[child]
    if (!url) throw new Error(`아직 올리지 않은 견본 사진이 있습니다: ${child}`)
    return url
  }) as T
}

/**
 * 견본 식당 정보와 코스, 부, 예약 질문을 DB 로 옮긴다.
 * 다시 실행하면 없는 것만 채우고 관리자가 고치거나 지운 것은 건드리지 않는다.
 * 견본 예약 현황은 가짜이므로 옮기지 않는다. 옮긴 뒤에는 모든 자리가 비어 있다.
 */
export async function seedCounter(uploads: Record<string, string>, data: typeof sampleData = sampleData) {
  const { counter, sittings, questions } = withUploads(data, uploads)
  let added = 0
  for (const { slug, ...sitting } of sittings) if (await sittingRepository.create(sitting, `sitting:${slug}`)) added += 1
  for (const [index, { id, ...question }] of questions.entries())
    if (await questionRepository.seed(`question:${id}`, index + 1, question)) added += 1

  const counterKept = (await siteRepository.find()) !== null
  if (!counterKept) await siteRepository.save(counter satisfies Counter)
  return { added, counterKept }
}
