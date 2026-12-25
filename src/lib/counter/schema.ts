import { z } from 'zod'
import { isDay } from '@/lib/booking/day'
import { formatPhone, isPhone } from '@/lib/booking/phone'

/**
 * 화면, 관리자 입력, DB, 견본이 함께 쓰는 내용의 모양과 입력 한도.
 * 새 칸은 여기에 먼저 더하고 관리자 입력 화면과 견본(`src/lib/sample-counter`)을 함께 고친다.
 */
const text = (max: number, name: string) =>
  z.string().trim().min(1, `${name} 칸을 채워 주세요.`).max(max, `${name} 칸은 ${max}자까지 쓸 수 있어요.`)
const optional = (max: number) => z.string().trim().max(max, `${max}자까지 쓸 수 있어요.`)
const link = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || value.startsWith('https://'), 'https:// 로 시작하는 주소를 넣어 주세요.')
const won = (name: string) => z.number(`${name}을 숫자로 적어 주세요.`).int(`${name}은 원 단위로 적어 주세요.`).min(0).max(10_000_000, `${name}이 너무 커요.`)
const itemId = z.string().min(1).max(40)
const seat = z.number().int().min(1).max(14)

/** 사진 한 장. 자리마다 비율이 정해져 있으므로 새 사진도 견본과 같은 비율로 준비한다. */
export const imageSchema = z.object({
  url: z.string().min(1, '사진을 골라 주세요.').max(500),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  thumb: z.string().max(500).optional(),
})
const guides = (max: number) => z.array(z.object({ title: text(30, '제목'), text: text(300, '내용') })).max(max)
const scenes = z.array(z.object({ name: text(20, '이름'), text: optional(120), image: imageSchema })).max(10, '열 장까지 넣을 수 있어요.')

/** 손님이 못 먹는다고 고를 수 있는 재료 하나 */
export const ingredientSchema = z.object({
  id: itemId,
  name: text(20, '재료 이름'),
  /** 새우, 게처럼 무엇이 들어가는지 */
  note: optional(60),
  /** 고추냉이처럼 다른 것으로 바꾸지 않고 빼기만 하면 되는 재료 */
  remove: z.boolean(),
})

/** 코스 한 점. uses 에는 들어가는 재료를, swaps 에는 못 먹는 분께 대신 내는 것을 먼저 낼 차례로 적는다. */
export const stepSchema = z.object({
  id: itemId,
  name: text(24, '이름'),
  text: optional(60),
  /** 1:1 */
  image: imageSchema,
  uses: z.array(itemId).max(20),
  swaps: z.array(z.object({ name: text(24, '대신 내는 것'), uses: z.array(itemId).max(20) })).max(5, '대신 내는 것은 다섯 가지까지 적을 수 있어요.'),
})

/**
 * 예약금과 위약금의 위쪽 한도(총액의 %). 2025-12-18 고친 소비자분쟁해결기준이 예약을 받아 재료를 준비하는
 * 식당에 권하는 비율이다. 이보다 높이려면 기준을 먼저 확인한다.
 */
export const PENALTY_LIMIT = 40

const course = z
  .object({
    name: text(30, '코스 이름'),
    text: optional(120),
    /** 한 분 값 */
    price: won('코스 값'),
    /** 한 분 예약금 */
    deposit: won('예약금'),
    steps: z.array(stepSchema).min(1, '코스를 한 가지 넘게 넣어 주세요.').max(30, '코스는 서른 가지까지 넣을 수 있어요.'),
    ingredients: z.array(ingredientSchema).max(20, '재료는 스무 가지까지 넣을 수 있어요.'),
    /** 며칠 전까지 취소하면 총액의 몇 %를 받는지. days 0 은 당일과 오지 않았을 때 */
    refunds: z
      .array(z.object({ days: z.number().int().min(0).max(60), percent: z.number().int().min(0).max(PENALTY_LIMIT, `위약금은 총액의 ${PENALTY_LIMIT}%까지 정할 수 있어요.`) }))
      .min(1, '취소 기준을 적어 주세요.')
      .max(6),
  })
  .superRefine(({ price, deposit, steps, ingredients, refunds }, context) => {
    const issue = (path: string, message: string) => context.addIssue({ code: 'custom', path: [path], message })
    if (deposit * 100 > price * PENALTY_LIMIT) issue('deposit', `예약금은 코스 값의 ${PENALTY_LIMIT}%까지 정할 수 있어요.`)
    if (refunds.some(({ percent }) => price * percent > deposit * 100)) issue('refunds', '위약금은 예약금보다 클 수 없어요. 예약금을 올리거나 위약금을 낮춰 주세요.')
    if (new Set(refunds.map(({ days }) => days)).size !== refunds.length) issue('refunds', '같은 날짜의 취소 기준이 두 번 들어 있어요.')
    if (!refunds.some(({ days }) => days === 0)) issue('refunds', '당일에 취소하거나 오지 않았을 때(0일 전)의 기준을 적어 주세요.')
    if (new Set(steps.map(({ id }) => id)).size !== steps.length) issue('steps', '같은 코스가 두 번 들어 있어요.')
    const known = new Set(ingredients.map(({ id }) => id))
    if (known.size !== ingredients.length) issue('ingredients', '같은 재료가 두 번 들어 있어요.')
    if (steps.some((step) => [step, ...step.swaps].some(({ uses }) => uses.some((id) => !known.has(id))))) issue('steps', '지운 재료를 쓰는 코스가 있어요. 들어가는 재료를 다시 골라 주세요.')
  })

/** 식당 정보와 코스. 한 벌만 있어서 JSON 하나로 저장한다. */
export const counterSchema = z
  .object({
    /** 왼쪽 위에 아주 작게 놓는 영어 이름 */
    name: text(24, '영어 이름'),
    koreanName: text(20, '한글 이름'),
    hero: z.object({
      /** 오른쪽 끝에 세로로 서는 한 줄 */
      title: text(20, '첫 화면 글'),
      /** 16:9. 아래 3분의 1은 자리를 놓을 빈 나무로 남긴다. */
      image: imageSchema,
      /** 휴대폰. 9:16. 오른쪽 절반은 자리를 놓을 빈 나무로 남긴다. */
      mobileImage: imageSchema,
    }),
    seats: z.object({
      count: z.number().int().min(2, '두 자리부터 정할 수 있어요.').max(14, '열네 자리까지 정할 수 있어요.'),
      /** 옆자리와 떨어진 곳. 4 면 4번과 5번 사이가 모서리나 기둥으로 떨어져 있다. */
      gaps: z.array(seat).max(6),
      /** 한 번에 예약할 수 있는 가장 많은 사람 */
      party: z.number().int().min(1, '한 명부터 정할 수 있어요.').max(14),
      /** 자리를 고르면 보이는 말 */
      notes: z.array(z.object({ seat, text: text(40, '자리 설명') })).max(14),
    }),
    course,
    /** 주방장의 손. 4:5 */
    hands: scenes,
    /** 재료. 4:5 */
    materials: scenes,
    /** 공간. 3:2 */
    places: scenes,
    chef: z.object({ name: text(20, '주방장 이름'), text: text(300, '주방장 글') }),
    /** 날것과 알레르기 안내. 예약과 이용 안내에 늘 나온다. */
    caution: z.object({ raw: text(300, '날것 안내'), allergy: text(300, '알레르기 안내') }),
    /** 원산지. 확인한 것만 적는다. */
    origins: z.array(z.object({ name: text(20, '재료'), value: text(40, '원산지') })).max(30),
    guides: guides(10),
    booking: z.object({
      /** 시작하기 몇 분 전까지 받는지 */
      lead: z.number().int().min(0).max(10080, '이레 전까지 정할 수 있어요.'),
      months: z.number().int().min(1, '한 달부터 정할 수 있어요.').max(6, '여섯 달까지 정할 수 있어요.'),
    }),
    closures: z
      .array(
        z.object({
          day: z.string().refine((value) => isDay(value) || isDay(`2028-${value}`), '쉬는 날을 12-25 나 2027-02-08 처럼 적어 주세요.'),
          name: text(20, '쉬는 까닭'),
        }),
      )
      .max(80),
    location: z.object({ address: text(100, '주소'), mapUrl: link, image: imageSchema, guides: guides(6) }),
    contact: z.object({ phone: text(20, '전화'), email: optional(80), owner: optional(20), businessNumber: optional(20) }),
  })
  .superRefine(({ seats }, context) => {
    if (seats.party > seats.count) context.addIssue({ code: 'custom', path: ['seats'], message: '한 번에 받는 인원은 자리 수를 넘을 수 없어요.' })
    if (seats.gaps.some((after) => after >= seats.count)) context.addIssue({ code: 'custom', path: ['seats'], message: '떨어진 곳은 마지막 자리보다 앞이어야 해요.' })
    if (seats.notes.some((note) => note.seat > seats.count)) context.addIssue({ code: 'custom', path: ['seats'], message: '없는 자리의 설명이 있어요.' })
  })

/** 하루에 여는 한 번. 1부, 2부 */
export const sittingSchema = z.object({
  name: text(10, '이름'),
  startsAt: z.number().int().min(0).max(1430).multipleOf(10, '시각은 10분 단위로 정해 주세요.'),
  minutes: z.number().int().min(30, '30분부터 정할 수 있어요.').max(360, '여섯 시간까지 정할 수 있어요.').multipleOf(10, '시간은 10분 단위로 정해 주세요.'),
  /** 일요일부터 토요일까지 여는지 */
  week: z.array(z.boolean()).length(7),
  active: z.boolean(),
}).refine(({ startsAt, minutes }) => startsAt + minutes <= 1440, { path: ['minutes'], message: '밤 12시 전에 끝나게 정해 주세요.' })

/** 예약할 때 더 묻는 것. 가게마다 다르므로 코드가 아니라 표에 둔다. */
export const questionSchema = z
  .object({
    label: text(40, '질문'),
    kind: z.enum(['choice', 'text']),
    options: z.array(text(30, '고를 것')).max(10),
    required: z.boolean(),
  })
  .refine((value) => value.kind === 'text' || value.options.length > 1, {
    path: ['options'],
    error: '고를 것을 둘 넘게 적어 주세요.',
  })
export const questionsSchema = z.array(questionSchema.and(z.object({ id: z.string().max(60).nullable() }))).max(8)

export const BOOKING_STATUS = { requested: '신청', confirmed: '확정', cancelled: '취소', done: '다녀가심' } as const
export const bookingStatus = z.enum(['requested', 'confirmed', 'cancelled', 'done'])

export const phoneSchema = z.string().transform(formatPhone).refine(isPhone, '전화번호를 확인해 주세요.')

export const bookingSchema = z
  .object({
    sittingId: z.string().min(1).max(60),
    day: z.string().refine(isDay, '날짜를 골라 주세요.'),
    /** 앉을 자리 번호. 사람 수와 같다. */
    seats: z.array(seat).min(1, '앉을 자리를 골라 주세요.').max(14).transform((list) => [...new Set(list)].sort((a, b) => a - b)),
    /** 자리마다 못 먹는 재료의 id. 없는 자리는 넣지 않는다. */
    avoid: z.record(z.string().regex(/^\d{1,2}$/), z.array(itemId).max(20)),
    /** 고객이 본 총액과 예약금. 그 사이 값이 바뀌었으면 받지 않고 다시 보여 준다. */
    total: z.number().int().min(0),
    deposit: z.number().int().min(0),
    name: text(20, '이름'),
    phone: phoneSchema,
    memo: optional(300),
    answers: z.record(z.string().max(60), z.string().trim().max(200)),
    agreed: z.literal(true, '개인정보 수집과 이용에 동의해 주세요.'),
    /** 못 먹는 재료는 건강에 관한 정보라 따로 동의를 받는다. */
    healthAgreed: z.boolean(),
    termsAgreed: z.literal(true, '예약금과 취소 기준에 동의해 주세요.'),
  })
  .refine(({ avoid, healthAgreed }) => healthAgreed || !Object.values(avoid).some((ids) => ids.length), {
    path: ['healthAgreed'],
    error: '못 먹는 재료를 주방에 전하려면 동의가 필요해요.',
  })
/** 관리자가 바꿀 수 있는 상태. 첫 번째가 다음에 할 일이다. */
export const STATUS_MOVES: Record<keyof typeof BOOKING_STATUS, (keyof typeof BOOKING_STATUS)[]> = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['done', 'cancelled'],
  done: ['confirmed'],
  cancelled: ['requested'],
}
