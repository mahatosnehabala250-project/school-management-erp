---
Task ID: 5
Agent: Messages Module Developer
Task: Build Messages API and ChatPage component

Work Record:
- Read full worklog.md (956 lines) to understand project architecture, patterns, and conventions
- Studied auth helper pattern (inline getUserFromRequest in each API route)
- Studied API patterns (new PrismaClient() per request, $disconnect in finally block)
- Studied frontend patterns (useStore, apiFetch/apiPost, shadcn/ui components, framer-motion)

## Files Created:
1. `/home/z/my-project/src/app/api/messages/route.ts` — GET (inbox + conversation + mark read) and POST (send + broadcast)
2. `/home/z/my-project/src/app/api/users/route.ts` — GET all active users (for compose recipient selection)
3. `/home/z/my-project/src/components/messages/ChatPage.tsx` — Full messaging interface

## Files Modified:
1. `/home/z/my-project/src/components/layout/AppShell.tsx` — Added 'messages' → ChatPage view routing
2. `/home/z/my-project/src/components/layout/Sidebar.tsx` — Added Messages nav item (MessageSquare icon, all roles)
3. `/home/z/my-project/src/components/layout/MobileNav.tsx` — Added Messages nav item with badgeKey: 'messages'
4. `/home/z/my-project/src/app/api/badge-counts/route.ts` — Added messages unread count via $queryRaw

## Key Decisions:
- Used `new PrismaClient()` per request (not shared db singleton) to avoid Turbopack cache issues with newer models
- Used `$queryRaw` in badge-counts for Message model to bypass PrismaClient model cache issue in Turbopack
- Created separate `/api/users` endpoint instead of relying on admin-only `/api/teachers` for recipient list
- All 8 seed messages visible in inbox (admin↔teacher, admin↔parent, parent↔teacher, 2 broadcasts)
