# SKILLORA – Project Progress

## Completed Phases
- [x] **Phase 1 – Project Foundation**: Initialized Next.js App Router (JS/JSX), installed dependencies, configured Tailwind v4 dark emerald & neon-green design tokens, MongoDB connection, shared UI components (`Badge`, `Button`, `DataTable`, `Skeleton`, `Sidebar`, `Topbar`).
- [x] **Phase 2 – Visual Foundation**: Public landing page (`/`), Login (`/login`), Register (`/register`), Pending Approval (`/pending-approval`), Student & Admin layouts.
- [x] **Phase 3 – Database & Authentication**: 11 Mongoose models (`User`, `Training`, `TrainingProgress`, `Opportunity`, `Bid`, `Project`, `Earning`, `WorkLog`, `AcademicEvent`, `Notification`, `ProgrammeSetting`), Auth.js credentials login with bcrypt, role-based redirects & server-side authorization.
- [x] **Phase 4 – Student Management**: `/admin/students` with search, multi-filters, pagination, approve/reject/suspend, and `/student/profile`.
- [x] **Phase 5 – Training & Capabilities**: `/admin/training`, `/student/training` with module completion tracking, and `/admin/capabilities` for coordinator-approved tier progression.
- [x] **Phase 6 – Opportunity Marketplace**: `/admin/opportunities` and `/student/opportunities` with eligibility filtering and bid submission.
- [x] **Phase 7 – Bid Desk**: `/admin/bids` and `/student/bids` with pipeline visualization, shortlist, accept (auto-creates Project), reject, and withdraw.
- [x] **Phase 8 – Project Management**: `/admin/projects` and `/student/projects` with deliverable submission and coordinator review.
- [x] **Phase 9 – Earnings**: `/admin/earnings` and `/student/earnings` with proof URLs, verification workflow, and summary metrics.
- [x] **Phase 10 – Academic Safeguards**: `/student/hours`, `/admin/work-hours` (server-enforced weekly limits), `/student/calendar`, and `/admin/safeguards` (examination blackouts blocking allocations/bids).
- [x] **Phase 11 – Analytics & Reports**: `/student/performance` (Capability Orbit & Earning Journey), `/admin/analytics`, and `/admin/reports` (CSV export & print/PDF).
- [x] **Phase 12 & 13 – Seed & Documentation**: `scripts/seed.js` and `README.md`.
