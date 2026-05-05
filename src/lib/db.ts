import { PrismaClient } from '@prisma/client'

// Prisma client connected to Supabase PostgreSQL
function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })
}

// Singleton pattern for server-side
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db
}

// Also export a function to get fresh client when needed
export function getDb(): PrismaClient {
  return createPrismaClient()
}
