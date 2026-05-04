---
Task ID: 8
Agent: Full-stack Developer
Task: Create Profile/Settings page for all 4 user roles

Work Log:
- Read existing files for context: api.ts, auth.ts, db.ts, store/index.ts, Header.tsx, AppShell.tsx, Sidebar.tsx, MobileNav.tsx
- Discovered `getUserFromRequest` is defined inline in each API route (returns `{ userId, role }` from base64 token)
- Created `/api/profile/route.ts` with GET (full profile with role-specific includes) and PUT (update name, phone, address)
- Created `/components/profile/ProfilePage.tsx` - a comprehensive 'use client' component with:
  - Role-colored gradient header with avatar, name, email, role badge
  - Basic Information card (name, email, phone, role, member since)
  - Role-specific card: ADMIN (admin details), TEACHER (employee ID, qualification, specialization), PARENT (occupation, address + children list), STUDENT (roll no, admission no, class, DOB, gender, blood group, address, parent info)
  - Account Information card (email read-only, account created, status)
  - Edit Profile dialog with name, phone, and address fields (address for PARENT/STUDENT only)
  - Loading skeletons, error state, toast notifications
  - framer-motion fadeInUp animations
  - Emerald/teal/amber/violet color scheme per role
- Wired profile route into AppShell ViewRenderer (`currentView === 'profile'`)
- Added "My Profile" nav item to Sidebar (with UserCircle icon, separated at bottom with divider)
- Made Header avatar clickable (button with `navigate('profile')`)
- 0 ESLint errors
- Dev server compiles cleanly

Files Created:
- /home/z/my-project/src/app/api/profile/route.ts
- /home/z/my-project/src/components/profile/ProfilePage.tsx

Files Modified:
- /home/z/my-project/src/components/layout/AppShell.tsx (added profile route)
- /home/z/my-project/src/components/layout/Sidebar.tsx (added My Profile nav item with UserCircle icon, separated at bottom)
- /home/z/my-project/src/components/layout/Header.tsx (avatar now clickable button navigating to profile)

Stage Summary:
- Profile page fully functional for all 4 roles (ADMIN, TEACHER, PARENT, STUDENT)
- API supports GET (full profile with role-specific data) and PUT (update name, phone, address)
- Edit dialog updates user in store and database
- Accessible via Sidebar "My Profile" link (desktop) and Header avatar click (all devices)
- Design matches existing emerald/teal/amber/violet color scheme with framer-motion animations
