# Quality Digital Signs — PrintFlow

Internal job, production, billing, and inventory management system for **Quality Digital Signs (Triplicane)**.

## Tech Stack

- **Framework:** React 19, TypeScript, Vite
- **Styling & UI:** Tailwind CSS v4, shadcn/ui, Lucide Icons
- **State & Forms:** Zustand, React Hook Form, Zod, React Router v7

## Implemented Modules

- **Jobs & Production Floor:** Job intake, machine assignment, and 7-stage status lifecycle (*Entered → Assigned → Accepted → Processing → Finishing → Completed → Delivered*)
- **Customers:** Customer directory, regular/one-time/periodic billing flags, and job/billing history
- **Inventory:** Stock tracking, low-stock indicators, and bulk CSV/Excel upload
- **Billing, Payments & Tally (Super Admin only):** GST & Non-GST invoicing, periodic billing, payment tracking, and B2B ledger
- **Deliveries, Reports, Team & Settings:** Role-based access control (`super_admin`, `admin`, `operator`)

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Super Admin (Owner) | `owner@qualitydigital.demo` | `Owner@123` |
| Admin (Front Desk) | `admin@qualitydigital.demo` | `Admin@123` |
| Printing Operator | `operator@qualitydigital.demo` | `Operator@123` |

## Getting Started

```bash
npm install
npm run dev
```

Other scripts: `npm run build`, `npm run lint`, `npm run preview`.
