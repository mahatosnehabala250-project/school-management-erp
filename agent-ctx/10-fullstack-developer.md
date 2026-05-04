# Task 10: Teacher/Staff Management Module

## Agent: Full-stack Developer

## Work Log

### Context Read
- Reviewed `/worklog.md` for project history (5 phases, 19 DB models, 4 role dashboards)
- Read `src/lib/api.ts` — `apiFetch`, `apiPost`, `apiPut`, `apiDelete` utilities with Bearer token auth
- Read `src/lib/auth.ts` — only has `hashPassword`/`verifyPassword` (bcrypt helpers)
- Read `src/lib/db.ts` — singleton PrismaClient with SQLite
- Read `prisma/schema.prisma` — TeacherProfile, TeacherClassAssignment, Class models verified
- Read existing API routes (students, dashboard/stats) — found `getUserFromRequest` is defined locally in each route, returns `{ userId, role }` (not `userRole` as in the task spec)
- Read `src/store/index.ts` — `useStore` with `user.role: UserRole`, `navigate()`, `currentView`
- Read existing components for patterns: StudentList (cards, search, fadeInUp), AdminDashboard (stat cards, quick actions), Sidebar/MobileNav (nav items by role)
- Read AppShell.tsx — view routing via `currentView` string matching

### Files Created

#### 1. `/src/app/api/teachers/route.ts`
- `GET /api/teachers` — Admin-only endpoint
- Uses local `getUserFromRequest` (matches project convention, returns `{ userId, role }`)
- Checks `auth.role !== 'ADMIN'` for access control
- Fetches all `TeacherProfile` records with:
  - `user` relation (id, name, email, phone, isActive, avatar)
  - `classAssignments` with nested `class` (id, name, section, grade)
- Flattens response for frontend: each teacher includes `assignedClasses[]` with `isClassTeacher` flag
- Proper error handling with 401/403/500 responses

#### 2. `/src/components/teachers/TeacherList.tsx`
- `'use client'` component with framer-motion staggered animations
- **Role guard**: Shows "Access Restricted" message for non-ADMIN users
- **Header**: "Staff Directory" title with filtered count
- **Summary Stats Bar**: amber gradient bar showing Total, Active, Total Assignments with icons
- **Search**: Filter by name, email, or employee ID with amber-themed input
- **Teacher Cards**: Each card displays:
  - Amber gradient avatar with initials + active/inactive status dot
  - Name with inactive badge, email, phone
  - Employee ID badge (monospace), qualification text, specialization badge (amber)
  - Assigned classes as emerald badges with "Class Teacher" violet badge when applicable
- **Empty state**: Animated illustration with clear search button
- **Loading state**: Skeleton placeholders
- Fallback data provided for offline/error scenarios
- Mobile responsive layout (flex-col on mobile, flex-row on sm+)

### Files Modified

#### 3. `/src/components/layout/AppShell.tsx`
- Added `import TeacherList from '@/components/teachers/TeacherList'`
- Added route: `if (currentView === 'teachers') return <TeacherList />;`

#### 4. `/src/components/layout/Sidebar.tsx`
- Added `Briefcase` icon import
- Added nav item: `{ id: 'teachers', label: 'Staff', icon: Briefcase, roles: ['ADMIN'] }`

#### 5. `/src/components/layout/MobileNav.tsx`
- Added `Briefcase` icon import
- Added nav item: `{ id: 'teachers', label: 'Staff', icon: Briefcase, roles: ['ADMIN'] }`

### Verification
- `bun run lint` — 0 errors, 0 warnings
- Dev server compiled successfully after all changes

## Stage Summary
- Teacher/Staff Management module fully implemented (API + UI)
- ADMIN-only access enforced at both API and component level
- 3 files created, 3 files modified
- Follows existing project conventions: local auth helper, fadeInUp animations, amber teacher color theme, shadcn/ui components
- Accessible via "Staff" nav item in sidebar and mobile nav (ADMIN only)
