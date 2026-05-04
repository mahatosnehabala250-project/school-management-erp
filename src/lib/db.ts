import { PrismaClient } from '@prisma/client'

// Helper to create a fresh PrismaClient for each route
// This avoids stale model caching issues in development
export function getDb() {
  return new PrismaClient()
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db = globalForPrisma.prisma ?? getDb()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
