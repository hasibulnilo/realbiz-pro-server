# Verify: Super Admin CRUD Permissions · spec 0001 · updated 2026-11-21
_Steps derived from spec 0001 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

## UI / manual
- [x] Open `/admin/permissions`, click Create Permission, verify `Permission Key *` is an editable required field that is not overwritten when selecting a feature or action, create a permission with a manual key, edit its key in place, and inspect the Action dropdown (`create`, `read`, `update`, `delete`, `list`) → exact manual key persists and updates in place, and saved rows display distinct color coded CRUD badges → AC-1
- [x] Open `/admin/roles`, click Add Role or Edit Role, expand a module and toggle `CREATE`, `READ`, `UPDATE`, and `DELETE` independently on a feature row, save, then reopen → four independent toggles persist accurately, `CREATE` does not force `UPDATE`, and any legacy `write` seeded permission maps cleanly to `UPDATE` → AC-1, AC-3
- [x] Open `/admin/orgs`, open Edit Organization (Entitlements tab), toggle `CREATE`, `READ`, `UPDATE`, and `DELETE` on a feature, save, then inspect both `/admin/organization` and `/admin/orgs/[uuid]` → four independent toggles save `canCreate`, `canView`, `canEdit`, `canDelete` separately, and the organization read views show matching `C`, `R`, `U`, and `D` pills → AC-4
- [x] Open `/admin/users`, edit a user's module access via User Module Access modal (and open Create User wizard step), enable only `CREATE` and `READ` (leaving `UPDATE` and `DELETE` off), save, and reopen → saved override restores exact `canCreate: true`, `canView: true`, `canEdit: false`, `canDelete: false` state and shows `Partial CRUD` status → AC-5
- [x] Open `/admin/modules`, open the Module Tree Builder modal, add a feature, and save the tree → newly added features default to `CREATE`, `READ`, `UPDATE`, and `DELETE` capability chips in both the builder preview and the table Operations column → AC-1
- [x] Log in as an Organization Admin and navigate `/dashboard` → tenant workspace loads and operates normally with zero regression from Super Admin CRUD updates → AC-6

## Commands
- [x] `node --experimental-strip-types --test src/tests/crud-permissions.test.ts` (in `realbiz_pro`) → exits 0 with all 5 CRUD helper and legacy `write` compatibility tests passing → AC-1, AC-3, AC-5
- [x] `./node_modules/.bin/tsc --noEmit` and `pnpm run build` (in `realbiz_pro`) → zero TypeScript errors across touched Super Admin files and production Next.js build exits 0 → AC-3, AC-6
- [x] `npm test -- src/modules/user-management/features/feature.service.spec.ts src/modules/modules/dto/module-tree.dto.spec.ts` and `npm run build` (in `realbiz_pro_server`) → 2 suites (5 tests) pass expecting `['create', 'read', 'update', 'delete']` defaults and NestJS build exits 0 → AC-1, AC-4

## Acceptance-criteria coverage
- AC-1 covered by permissions catalog UI, roles matrix UI, module tree builder UI, frontend CRUD unit tests, and backend feature specs · AC-3 covered by roles matrix UI and frontend CRUD unit tests · AC-4 covered by organization entitlements UI and backend service build · AC-5 covered by user module access UI and frontend CRUD unit tests · AC-6 covered by Organization Admin `/dashboard` smoke check and full Next.js build
