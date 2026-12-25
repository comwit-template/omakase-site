/**
 * Drizzle ORM Schema
 *
 * This file is loaded by both the app and drizzle-kit. Do not import
 * server-only here; repository modules remain server-only boundaries.
 *
 * 예약 하나는 날짜, 부, 자리 번호 여럿이다. 자리마다 taken_seats 한 줄을 함께 넣고,
 * 그 표의 기본 키(날짜, 부, 자리)가 같은 자리를 두 번 받지 못하게 막는다.
 */
import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

export * from './plugin/auth/admin-schema'

const id = () => text('id').primaryKey()
const timestamps = () => ({
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
})
/** 견본을 옮긴 줄의 이름표. 같은 견본을 두 번 넣지 않는다. */
const seedKey = () => text('seed_key').unique()

/** 식당 정보와 코스처럼 한 벌만 있는 내용. content 는 `Counter` JSON. */
export const siteSettings = sqliteTable(
  'site_settings',
  { id: id(), slug: text('slug').notNull(), content: text('content').notNull(), ...timestamps() },
  (t) => [uniqueIndex('site_settings_slug_uq').on(t.slug)],
)

/** 하루에 여는 한 번(1부, 2부). 지우지 않고 active 로 숨긴다. */
export const sittings = sqliteTable(
  'sittings',
  {
    id: id(),
    name: text('name').notNull(),
    /** 0시부터 센 분 */
    startsAt: integer('starts_at').notNull(),
    minutes: integer('minutes').notNull(),
    /** 일요일부터 토요일까지 여는지. boolean 일곱 개의 JSON */
    week: text('week').notNull(),
    active: integer('active', { mode: 'boolean' }).notNull().default(true),
    seedKey: seedKey(),
    ...timestamps(),
  },
  (t) => [index('sittings_start_idx').on(t.active, t.startsAt, t.id)],
)

/** 예약. 부의 이름과 시각, 값, 취소 기준은 신청할 때의 것을 그대로 남긴다. */
export const bookings = sqliteTable(
  'bookings',
  {
    id: id(),
    code: text('code').notNull(),
    sittingId: text('sitting_id').notNull().references(() => sittings.id),
    sittingName: text('sitting_name').notNull(),
    /** 한국 날짜 '2026-12-24' */
    day: text('day').notNull(),
    startsAt: integer('starts_at').notNull(),
    minutes: integer('minutes').notNull(),
    /** 자리 번호. [3, 4] */
    seats: text('seats').notNull(),
    /** 자리마다 못 먹는 재료와 바뀌는 코스. [{ seat, names, changes }] */
    avoid: text('avoid').notNull().default('[]'),
    status: text('status', { enum: ['requested', 'confirmed', 'cancelled', 'done'] }).notNull(),
    name: text('name').notNull(),
    phone: text('phone').notNull(),
    memo: text('memo').notNull().default(''),
    /** 그때 물은 질문과 답. [{ label, value }] */
    answers: text('answers').notNull().default('[]'),
    /** 그때의 값 내역. [{ label, detail, amount }] */
    lines: text('lines').notNull(),
    total: integer('total').notNull(),
    deposit: integer('deposit').notNull(),
    /** 동의한 취소 기준. [{ days, percent }] */
    refunds: text('refunds').notNull(),
    /** 주인만 보는 메모 */
    note: text('note').notNull().default(''),
    consentedAt: integer('consented_at', { mode: 'timestamp_ms' }).notNull(),
    /** 못 먹는 재료(건강 정보)를 받는 데 동의한 때. 적은 것이 없으면 비어 있다. */
    healthConsentedAt: integer('health_consented_at', { mode: 'timestamp_ms' }),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex('bookings_code_uq').on(t.code),
    index('bookings_status_idx').on(t.status, t.day, t.startsAt, t.id),
    index('bookings_day_idx').on(t.day, t.startsAt, t.id),
    index('bookings_created_idx').on(t.createdAt),
    index('bookings_phone_idx').on(t.phone, t.createdAt),
  ],
)

/** 주인이 막은 자리. 날짜와 부마다 한 줄씩 둔다. */
export const seatBlocks = sqliteTable(
  'seat_blocks',
  {
    id: id(),
    sittingId: text('sitting_id').notNull().references(() => sittings.id),
    day: text('day').notNull(),
    reason: text('reason').notNull().default(''),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (t) => [index('seat_blocks_day_idx').on(t.day, t.sittingId)],
)

/**
 * 이미 찬 자리. 예약이나 막은 자리가 생길 때 같은 묶음으로 함께 넣는다.
 * (날짜, 부, 자리)가 기본 키라서 두 요청이 동시에 들어와도 하나만 저장된다. 이 표가 겹침을 막는 마지막 문이다.
 */
export const takenSeats = sqliteTable(
  'taken_seats',
  {
    day: text('day').notNull(),
    sittingId: text('sitting_id').notNull().references(() => sittings.id),
    seat: integer('seat').notNull(),
    bookingId: text('booking_id').references(() => bookings.id),
    blockId: text('block_id').references(() => seatBlocks.id),
  },
  (t) => [
    primaryKey({ columns: [t.day, t.sittingId, t.seat] }),
    index('taken_seats_booking_idx').on(t.bookingId),
    index('taken_seats_block_idx').on(t.blockId),
  ],
)

/** 예약할 때 더 묻는 것. 기념일, 오시는 분처럼 가게마다 다르다. */
export const bookingQuestions = sqliteTable('booking_questions', {
  id: id(),
  label: text('label').notNull(),
  kind: text('kind', { enum: ['choice', 'text'] }).notNull(),
  options: text('options').notNull().default('[]'),
  required: integer('required', { mode: 'boolean' }).notNull().default(false),
  position: integer('position').notNull(),
  /** 관리자에서 지운 것. 견본을 다시 옮겨도 되살아나지 않게 줄은 남긴다. */
  deletedAt: integer('deleted_at', { mode: 'timestamp_ms' }),
  seedKey: seedKey(),
  ...timestamps(),
})
