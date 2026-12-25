import 'server-only'
import { asc, eq } from 'drizzle-orm'
import type { SittingInput } from '@/lib/counter'
import { getDb } from '@/server/db'
import { sittings } from '@/server/db/schema'
import { uuid } from './id'

export type SittingRow = SittingInput & { id: string }

const read = ({ id, name, startsAt, minutes, week, active }: typeof sittings.$inferSelect): SittingRow => ({
  id, name, startsAt, minutes, active, week: JSON.parse(week) as boolean[],
})

/** 이른 부부터 */
export async function findAll(filter: { active?: boolean } = {}): Promise<SittingRow[]> {
  const db = await getDb()
  const rows = await db
    .select()
    .from(sittings)
    .where(filter.active === undefined ? undefined : eq(sittings.active, filter.active))
    .orderBy(asc(sittings.startsAt), asc(sittings.id))
  return rows.map(read)
}

/** 새 부를 넣는다. 같은 견본이 이미 있으면 아무것도 하지 않고 false. */
export async function create({ week, ...input }: SittingInput, seedKey: string | null = null): Promise<boolean> {
  const db = await getDb()
  const now = new Date()
  const rows = await db
    .insert(sittings)
    .values({ ...input, week: JSON.stringify(week), id: uuid(), seedKey, createdAt: now, updatedAt: now })
    .onConflictDoNothing({ target: sittings.seedKey })
    .returning({ id: sittings.id })
  return rows.length > 0
}

export async function update(id: string, { week, ...input }: SittingInput): Promise<boolean> {
  const db = await getDb()
  const rows = await db
    .update(sittings)
    .set({ ...input, week: JSON.stringify(week), updatedAt: new Date() })
    .where(eq(sittings.id, id))
    .returning({ id: sittings.id })
  return rows.length > 0
}
