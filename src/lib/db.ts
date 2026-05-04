import { PrismaClient } from '@prisma/client'

// Force create a fresh PrismaClient every time to avoid stale model caching
export function getDb() {
  return new PrismaClient()
}

export const db = getDb()
