# Quality Digital Signs — Complete Remaining Frontend Implementation

Act as a senior React and TypeScript frontend engineer. Complete the remaining frontend implementation of the existing Quality Digital Signs application.

## 1. Project context

The application is a centralized print shop management system. Follow the existing BRD, project architecture, coding conventions, business workflows and UI design system.

The following modules have already been implemented:

- Authentication and application layout
- Super Admin dashboard
- Job management and tracking
- Job creation
- Production floor
- Delivery tracking
- Customer management
- Stock and inventory management
- Pricing management
- Billing and invoicing
- Periodic billing
- Payments and outstanding dues

Do not rebuild these modules or break their existing functionality.

## 2. Remaining implementation phases

Complete the following phases sequentially.

### Phase 2.12 — B2B Ledger & Periodic Billing

- Customer-wise business ledger.
- Automatic ledger entries from issued invoices and recorded payments.
- Manual debit and credit entries with validation.
- Running customer balances and outstanding dues.
- Transaction history and date-based filtering.
- Customer account statements.
- Integration with existing periodic billing functionality.
- Prevent duplicate ledger entries and double-counting.
- Super Admin-only financial access.

### Phase 2.13 — Machine Performance & Reports

- Machine-wise production reports.
- Job completion statistics.
- Pending, completed, overdue and delivered job reports.
- Machine workload and utilization indicators based on available data.
- Customer-wise job reports.
- Inventory and stock movement reports.
- Revenue, payment and outstanding reports.
- Date, customer, machine, product and status filters.
- Relevant CSV and Excel exports.
- Responsive charts and summary cards.
- Financial reports and exports restricted to Super Admin.

Do not fabricate machine telemetry or performance data that cannot be derived from existing records.

### Phase 2.14 — Activity & Audit Logs

- Centralized activity log interface.
- Job creation and status change history.
- Machine assignment and availability changes.
- Customer creation and updates.
- Inventory movements.
- Pricing changes.
- Invoice creation and issuance.
- Payment recording and allocation.
- Ledger transactions.
- User, action, entity and date-based filtering.
- Actor, timestamp and relevant before/after values.
- Integrate existing audit histories without duplicating events.
- Restrict sensitive financial audit information to Super Admin.

### Phase 2.15 — Team Management & Role Workspaces

- Team management interface.
- User creation, editing and activation/deactivation.
- Role assignment and validation.
- Super Admin workspace.
- Admin dashboard and operational workspace.
- Operator dashboard and assigned-job workspace.
- Role-specific navigation and protected routes.
- Admin job creation, customer management, machine assignment and delivery workflows.
- Operator assigned-job viewing and permitted status transitions.
- Restrict operators from accessing other operators' assigned jobs.
- Prevent Admin and Operator access to pricing, billing, payments, financial reports and sensitive financial data.
- Implement role-based landing pages after login.

Follow the BRD role permissions. Do not introduce additional permissions without a documented requirement.

### Phase 2.16 — Settings & WhatsApp Integration UI

- Business profile settings.
- Application preferences.
- Relevant machine and operational configuration.
- Notification preferences.
- WhatsApp integration configuration interface.
- WhatsApp notification templates and previews for relevant job lifecycle events.
- Mock notification history where appropriate.
- Clear distinction between configured, disconnected and simulated integration states.

Do not implement real WhatsApp API calls, external credentials, XeniaMobi integration, printer software integration or backend infrastructure.

### Phase 2.17 — Final Frontend Integration

- Connect all remaining pages to application routes.
- Enable corresponding sidebar navigation items.
- Ensure every protected page renders inside the correct AppLayout.
- Integrate all modules with existing Zustand stores.
- Ensure cross-module state updates remain reactive.
- Complete loading, empty, error and confirmation states.
- Ensure responsive desktop, tablet and mobile layouts.
- Ensure consistent form validation and error handling.
- Resolve obvious import, type, routing and state-management inconsistencies through static code inspection.
- Remove newly introduced unused imports and unnecessary duplication.
- Ensure all BRD-required frontend pages and workflows are covered.

## 3. Mandatory implementation rules

Before implementing, inspect the existing project structure, BRD, source files, package.json, TypeScript configuration, routes, stores, services, components and design tokens.

Follow these rules strictly:

1. Create the required folders and files directly in the existing project.
2. Write complete, functional code into every required file.
3. Modify existing files only when necessary for integration.
4. Preserve existing working functionality and business logic.
5. Reuse existing components, utilities, types, hooks, services and stores wherever possible.
6. Follow the existing feature-based folder structure and naming conventions.
7. Maintain strict TypeScript compatibility. Avoid `any`, unsafe assertions and unnecessary type suppression.
8. Use the existing React, Vite, TypeScript, Tailwind CSS, shadcn/ui, Zustand, React Router, Zod, Lucide and Recharts stack.
9. Do not introduce unnecessary dependencies or replace existing libraries.
10. Avoid circular imports, duplicated business logic and conflicting sources of truth.
11. Preserve existing Zustand persistence keys, versions and stored data. Introduce compatible migrations only when required.
12. Perform monetary calculations using integer paise to avoid floating-point inconsistencies.
13. Maintain consistent business dates using the existing Asia/Kolkata date utilities.
14. Enforce role restrictions at route, component, store and mock-service levels.
15. Ensure financial data is not displayed or exported to unauthorized roles.
16. Keep job lifecycle transitions consistent with the existing business configuration.
17. Do not introduce features outside the BRD or the remaining implementation scope.
18. Do not create unnecessary abstraction layers, placeholder pages, incomplete functions or TODO-only implementations.
19. Do not reset, overwrite or delete existing application data.
20. Do not claim frontend authorization provides production-grade security.

## 4. UI/UX requirements

Maintain the existing PrintFlow Industrial Minimalism design system.

- Primary dark color: `#18211F`
- Primary accent: `#E96532`
- Application background: `#F7F7F2`
- Card background: `#FFFFFF`
- Success color: `#267D68`
- Muted color: `#78837F`
- Heading typography: Plus Jakarta Sans
- Body typography: Inter

Preserve the existing dark sidebar, header, breadcrumbs, spacing, typography, card styling, tables, dialogs, sheets, badges and responsive behavior.

All new pages must visually belong to the same application. Do not redesign the existing application or introduce a separate design system.

## 5. Integration requirements

Use the existing application stores as the source of truth:

- authStore
- customerStore
- jobStore
- machineStore
- inventoryStore
- pricingStore
- financeStore
- uiStore

Create additional stores only when a module genuinely requires independent state.

Ensure that:

- Issued invoices and payments automatically reflect in customer accounts and ledger balances.
- Payment allocations update outstanding invoice amounts.
- Job status changes update dashboards, production, delivery and reports.
- Inventory movements update inventory balances and reports.
- Role changes update navigation and access permissions.
- New financial and operational actions integrate with the activity history.
- Refreshing the application preserves existing persisted records.

## 6. Execution restrictions — strictly mandatory

Your responsibility is **implementation only**.

You are authorized to inspect source files, create folders, create files and modify source code required for the remaining frontend phases.

Do not:

- Run `npm install` or install packages.
- Run `npm run build`.
- Run `npm run dev`.
- Run `npm run lint`.
- Run TypeScript compilation commands.
- Run automated tests.
- Start development servers.
- Launch browsers or perform browser automation.
- Perform runtime testing.
- Create Git commits, branches or push changes.
- Delete existing files without explicit approval.
- Generate README files, implementation reports, documentation or test reports.
- Generate backend code, database schemas, APIs or deployment infrastructure.
- Spend tokens explaining implementation details.

I will personally install any required dependencies, build, run, test and verify the application.

If an essential dependency is missing, report its installation command without executing it.

## 7. Execution strategy

Complete Phase 2.12 through Phase 2.17 sequentially without stopping for confirmation after every file or phase.

Inspect relevant existing files before modifying them. Complete each module's components, hooks, types, services, stores, validation, routes and navigation integration before proceeding to the next phase.

Use targeted file reads and edits to minimize token consumption. Do not repeatedly scan the entire repository or rewrite unaffected files.

If a genuine blocker exists, preserve the working code and report the exact blocker. Do not invent missing business requirements.

## 8. Final response format

After completing the implementation, provide only:

- Folders created.
- Files created.
- Existing files modified.
- Required dependency installation commands, if any.
- Genuine blockers, unresolved issues or business assumptions, if any.

Do not paste the entire source code into the chat because the code must be written directly into the project files.

Do not provide lengthy explanations, architecture summaries or testing instructions.

Do not claim the application has successfully compiled, passed tests or run correctly because you are not authorized to perform those operations.

Start implementing the remaining phases now.