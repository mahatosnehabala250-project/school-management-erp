import { createClient } from '@supabase/supabase-js'

// ─── Supabase Client (Server-side only) ───────────────────────────
// Uses service role key for full admin access — bypasses RLS
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

let _supabase: ReturnType<typeof createClient> | null = null

function getSupabase() {
  if (!_supabase) {
    _supabase = createClient(supabaseUrl, supabaseServiceKey, {
      db: { schema: 'public' },
    })
  }
  return _supabase
}

// ─── Type-safe Database Helper ────────────────────────────────────
// Provides Prisma-like interface but uses Supabase JS client internally
// This avoids the need for a direct PostgreSQL password

type TableName = 
  | 'User' | 'TeacherProfile' | 'ParentProfile' | 'StudentProfile'
  | 'Class' | 'Subject' | 'ClassSubject' | 'TeacherClassAssignment'
  | 'Attendance' | 'Exam' | 'Mark'
  | 'FeeStructure' | 'FeePayment'
  | 'Notice' | 'Message'
  | 'Homework' | 'TimetableSlot'
  | 'LeaveRequest' | 'CalendarEvent'
  | 'TransportRoute' | 'TransportAssignment'
  | 'Book' | 'BookIssue'
  | 'NotificationTemplate' | 'SchoolEvent'

// Capitalize first letter for table names that match Prisma models
function toTableName(model: string): string {
  // The Proxy prop will be lowercase (e.g., "user"), but Supabase tables
  // are capitalized (e.g., "User"). Capitalize the first letter.
  return model.charAt(0).toUpperCase() + model.slice(1)
}

// Convert Prisma select object {id: true, name: true} to Supabase string "id,name"
function prismaSelectToColumns(select: any): string {
  if (!select) return '*'
  if (typeof select === 'string') return select
  if (typeof select === 'object') {
    return Object.keys(select).join(',')
  }
  return '*'
}

// Build a query object similar to Prisma's interface
export const db = new Proxy({} as any, {
  get(_target, prop: string) {
    const tableName = toTableName(prop)
    const supabase = getSupabase()

    // Return a Prisma-like delegate for each model
    return {
      findUnique: async (args: any) => {
        const cols = prismaSelectToColumns(args?.select)
        let query = supabase.from(tableName).select(cols)
        if (args?.where) {
          for (const [key, val] of Object.entries(args.where)) {
            query = query.eq(key, val as any)
          }
        }
        const { data, error } = await query.limit(1)
        if (error || !data || data.length === 0) return null
        return data[0]
      },
      findFirst: async (args: any) => {
        const cols = prismaSelectToColumns(args?.select)
        let query = supabase.from(tableName).select(cols)
        if (args?.where) {
          for (const [key, val] of Object.entries(args.where)) {
            if (val === null || val === undefined) {
              query = query.is(key, null as any)
            } else if (typeof val === 'object' && 'contains' in (val as any)) {
              query = query.ilike(key, `%${(val as any).contains}%`)
            } else if (typeof val === 'object' && 'in' in (val as any)) {
              query = query.in(key, (val as any).in)
            } else if (typeof val === 'object' && 'equals' in (val as any)) {
              query = query.eq(key, (val as any).equals)
            } else {
              query = query.eq(key, val as any)
            }
          }
        }
        if (args?.orderBy) {
          for (const order of (Array.isArray(args.orderBy) ? args.orderBy : [args.orderBy])) {
            query = query.order(order.field as any, { ascending: order.direction !== 'desc' })
          }
        }
        const { data, error } = await query.limit(1)
        if (error) return null
        return data?.[0] || null
      },
      findMany: async (args: any) => {
        let query = supabase.from(tableName).select(prismaSelectToColumns(args?.select))
        if (args?.where) {
          for (const [key, val] of Object.entries(args.where)) {
            if (val === null || val === undefined) {
              query = query.is(key, null as any)
            } else if (typeof val === 'object' && 'contains' in (val as any)) {
              query = query.ilike(key, `%${(val as any).contains}%`)
            } else if (typeof val === 'object' && 'in' in (val as any)) {
              query = query.in(key, (val as any).in)
            } else if (typeof val === 'object' && 'equals' in (val as any)) {
              query = query.eq(key, (val as any).equals)
            } else if (typeof val === 'object' && 'gt' in (val as any)) {
              query = query.gt(key, (val as any).gt as any)
            } else if (typeof val === 'object' && 'gte' in (val as any)) {
              query = query.gte(key, (val as any).gte as any)
            } else if (typeof val === 'object' && 'lt' in (val as any)) {
              query = query.lt(key, (val as any).lt as any)
            } else if (typeof val === 'object' && 'lte' in (val as any)) {
              query = query.lte(key, (val as any).lte as any)
            } else if (typeof val === 'object' && 'not' in (val as any)) {
              if (typeof (val as any).not === 'object' && (val as any).not !== null) {
                query = query.neq(key, (val as any).not as any)
              } else {
                query = query.not(key, 'is', (val as any).not as any)
              }
            } else if (typeof val === 'object' && 'startsWith' in (val as any)) {
              query = query.ilike(key, `${(val as any).startsWith}%`)
            } else {
              query = query.eq(key, val as any)
            }
          }
        }
        if (args?.orderBy) {
          for (const order of (Array.isArray(args.orderBy) ? args.orderBy : [args.orderBy])) {
            query = query.order(order.field as any, { ascending: order.direction !== 'desc' })
          }
        }
        if (args?.skip) query = query.range(args.skip, (args.skip || 0) + (args.take || 1000) - 1)
        else if (args?.take) query = query.limit(args.take)
        const { data, error } = await query
        if (error) throw new Error(error.message)
        return data || []
      },
      create: async (args: any) => {
        const { data, error } = await supabase.from(tableName).insert(args.data).select(prismaSelectToColumns(args?.select)).single()
        if (error) throw new Error(error.message)
        return data
      },
      createMany: async (args: any) => {
        const { data, error } = await supabase.from(tableName).insert(args.data).select(prismaSelectToColumns(args?.select))
        if (error) throw new Error(error.message)
        return { count: data?.length || 0 }
      },
      update: async (args: any) => {
        let query = supabase.from(tableName).update(args.data).select(prismaSelectToColumns(args?.select))
        if (args?.where) {
          for (const [key, val] of Object.entries(args.where)) {
            query = query.eq(key, val as any)
          }
        }
        const { data, error } = await query.single()
        if (error) throw new Error(error.message)
        return data
      },
      updateMany: async (args: any) => {
        let query = supabase.from(tableName).update(args.data)
        if (args?.where) {
          for (const [key, val] of Object.entries(args.where)) {
            query = query.eq(key, val as any)
          }
        }
        const { count, error } = await query
        if (error) throw new Error(error.message)
        return { count: count || 0 }
      },
      delete: async (args: any) => {
        let query = supabase.from(tableName).delete().select(prismaSelectToColumns(args?.select))
        if (args?.where) {
          for (const [key, val] of Object.entries(args.where)) {
            query = query.eq(key, val as any)
          }
        }
        const { data, error } = await query.single()
        if (error) throw new Error(error.message)
        return data
      },
      deleteMany: async (args: any) => {
        let query = supabase.from(tableName).delete()
        if (args?.where) {
          for (const [key, val] of Object.entries(args.where)) {
            query = query.eq(key, val as any)
          }
        }
        const { count, error } = await query
        if (error) throw new Error(error.message)
        return { count: count || 0 }
      },
      count: async (args: any) => {
        let query = supabase.from(tableName).select('*', { count: 'exact', head: true })
        if (args?.where) {
          for (const [key, val] of Object.entries(args.where)) {
            if (val === null || val === undefined) {
              query = query.is(key, null as any)
            } else {
              query = query.eq(key, val as any)
            }
          }
        }
        const { count, error } = await query
        if (error) throw new Error(error.message)
        return count || 0
      },
      groupBy: async (args: any) => {
        // Supabase doesn't support groupBy directly, use raw SQL approximation
        const { data, error } = await supabase.from(tableName).select(prismaSelectToColumns(args?.select))
        if (error) throw new Error(error.message)
        return data || []
      },
      aggregate: async (args: any) => {
        let query = supabase.from(tableName).select(prismaSelectToColumns(args?.select))
        if (args?.where) {
          for (const [key, val] of Object.entries(args.where)) {
            if (val === null || val === undefined) {
              query = query.is(key, null as any)
            } else if (typeof val === 'object' && 'in' in (val as any)) {
              query = query.in(key, (val as any).in)
            } else {
              query = query.eq(key, val as any)
            }
          }
        }
        const { data, error } = await query
        if (error) throw new Error(error.message)
        // Compute aggregations in JS
        const result: any = { _count: {} }
        if (args?._count) {
          for (const field of args._count) {
            result._count[field] = (data || []).length
          }
        }
        if (args?._sum) {
          result._sum = {}
          for (const [field, op] of Object.entries(args._sum)) {
            result._sum[field] = (data || []).reduce((sum: number, row: any) => sum + (Number(row[field]) || 0), 0)
          }
        }
        if (args?._avg) {
          result._avg = {}
          for (const [field, op] of Object.entries(args._avg)) {
            const vals = (data || []).map((r: any) => Number(r[field])).filter((v: number) => !isNaN(v))
            result._avg[field] = vals.length ? vals.reduce((a: number, b: number) => a + b, 0) / vals.length : null
          }
        }
        if (args?._min) {
          result._min = {}
          for (const [field, op] of Object.entries(args._min)) {
            const vals = (data || []).map((r: any) => Number(r[field])).filter((v: number) => !isNaN(v))
            result._min[field] = vals.length ? Math.min(...vals) : null
          }
        }
        if (args?._max) {
          result._max = {}
          for (const [field, op] of Object.entries(args._max)) {
            const vals = (data || []).map((r: any) => Number(r[field])).filter((v: number) => !isNaN(v))
            result._max[field] = vals.length ? Math.max(...vals) : null
          }
        }
        return result
      },
      // Raw SQL via Supabase - not supported with JS client
      $queryRaw: async (_args: any) => {
        throw new Error('$queryRaw not supported with Supabase JS client')
      },
      // For convenience
      upsert: async (args: any) => {
        const { data, error } = await supabase.from(tableName).upsert(args.data, {
          onConflict: args?.onConflict || '',
        }).select(prismaSelectToColumns(args?.select))
        if (error) throw new Error(error.message)
        return data
      },
    }
  }
})

// Export a fresh DB instance getter
export function getDb() {
  return db
}

// Export the raw Supabase client for direct use
export { getSupabase }
