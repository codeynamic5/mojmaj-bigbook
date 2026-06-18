# CLAUDE.md — Buku Harian Moja Majka

## Project Context
This is **Buku Harian Moja Majka** — a financial ledger web app for a cafe/restaurant in Magelang, Indonesia. It replaces a WhatsApp-to-Excel workflow with a structured, role-based transaction system. Always keep this context in mind: the product serves Indonesian small business owners and their staff, not developers. Language in the UI is Indonesian. Currency is Rupiah (Rp).

Read the PRD at `mm-prd.docx` before starting any new feature. If it doesn't exist yet, ask the user for it.

---

## Always Do First
- **Invoke the `frontend-design` skill and `/ui-ux-pro-max` skill** before writing any frontend code, every session, no exceptions.
- **Check `mm-prd.docx`** for the feature's requirements before touching any file.

---

## Tech Stack (Non-Negotiable)
- **Framework:** Next.js 14, App Router, TypeScript
- **Styling:** Tailwind CSS + shadcn/ui components
- **Database & Auth:** Supabase (PostgreSQL + Supabase Auth)
- **Charts:** Recharts
- **Excel export:** SheetJS (`xlsx`)
- **Hosting:** Vercel

Do not introduce other libraries without explicit approval. If you think something is missing, say so and wait for confirmation.

---

## Project Structure
```
/app
  /(auth)/login/page.tsx       — Login screen
  /(app)/home/page.tsx         — Home screen (role-gated)
  /(app)/input/page.tsx        — Form selection + Form A & B
  /(app)/dashboard/page.tsx    — Dashboard (admin only)
  /(app)/dashboard/buku/page.tsx — Buku Besar full table
  /(app)/settings/page.tsx     — Account/Buku management (admin only)
/components
  /ui                          — shadcn/ui primitives (do not modify)
  /forms                       — FormTransaksi.tsx, FormOmzet.tsx
  /dashboard                   — SummaryCards.tsx, RevenueChart.tsx, BukuTable.tsx
  /shared                      — Header.tsx, RoleGuard.tsx, CurrencyInput.tsx
/lib
  supabase.ts                  — Supabase client (browser + server)
  utils.ts                     — formatRupiah(), formatDate(), etc.
  types.ts                     — All TypeScript types (generated from Supabase schema)
/docs
  PRD.md                       — Full product requirements
  data-model.md                — DB schema, RLS policies, account list
```

---

## Role-Based Access Rules (Enforce Always)
| Route | Admin | Staff |
|---|---|---|
| `/login` | ✓ | ✓ |
| `/home` | ✓ (both buttons) | ✓ (Tambah Input only) |
| `/input` | ✓ | ✓ |
| `/dashboard` | ✓ | ✗ → redirect `/home` |
| `/dashboard/buku` | ✓ | ✗ → redirect `/home` |
| `/settings` | ✓ | ✗ → redirect `/home` |

- Role is stored in the `users` table (`role: 'admin' | 'staff'`).
- Always use a `<RoleGuard role="admin">` wrapper on admin-only pages.
- Never trust the client for role checks — enforce with Supabase RLS policies too.
- The `Dari` field in all forms is **always** auto-populated from `session.user` and is **read-only**. Never make it editable.

---

## Database Rules
- **Never hard-code account names.** Always fetch accounts from the `accounts` table.
- **Never store calculated balances.** Always derive: `opening_balance + SUM(masuk) - SUM(keluar)`.
- **Never delete records.** Use soft-delete (`is_archived: true`) on accounts. Transactions are immutable.
- Always use `created_at` timestamps (UTC). Display in `Asia/Jakarta` timezone.
- The `transactions` and `omzet_harian` tables have RLS. Staff can only `INSERT` and `SELECT` their own rows (`input_by = auth.uid()`). Admin can `SELECT` all.

### Key Tables
```
users          → id, name, email, role, created_at
accounts       → id, name, type, opening_balance, opening_balance_date, is_archived
transactions   → id, date, input_by, kpd_dari, uraian, jumlah, masuk_account_id, keluar_account_id, ket, created_at
omzet_harian   → id, date, input_by, jumlah_tamu, tunai, mandiri_qris, bri_debit, bri_credit, mandiri_transfer, bri_transfer, total, pre_pajak, created_at
```

---

## Form Rules

### Form A — Transaksi Umum
- `tanggal`: defaults to today. Admin can change; staff cannot.
- `dari`: read-only, auto-filled from auth session user name.
- `kpd_dari`: free text. No dropdown.
- `jumlah`: positive integer only. Display with Rp format as user types.
- `masuk_account_id` and `keluar_account_id`: both required and must be different accounts.
- On submit: insert one row into `transactions`.

### Form B — Input Omzet Harian
- All 6 payment method fields default to `0`.
- `total` = sum of all payment method fields. Calculated live, read-only.
- `pre_pajak` = `total * 0.10`. Calculated live, read-only.
- On submit:
  1. Insert one row into `omzet_harian`.
  2. Auto-create a `transactions` row: `kpd_dari = 'Mandiri Tampungan Dana Pajak 10%'`, `jumlah = pre_pajak`, `masuk_account_id = [Mandiri Tampungan Pajak account id]`, `keluar_account_id = [primary revenue account id]`, `uraian = 'Auto: Pre Pajak 10% dari omzet [date]'`.

---

## Currency & Number Formatting
Always use the `formatRupiah()` util from `lib/utils.ts`:
```ts
// lib/utils.ts
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
// Output: "Rp 1.250.000"
```
- Never use `toLocaleString()` directly in components — always go through `formatRupiah()`.
- Never show decimal places for Rupiah.
- Inputs: as user types numbers, format with thousand separators live. Store the raw integer in state, not the formatted string.

---

## UI Language
- All UI text is in **Indonesian**.
- Use these exact terms consistently — do not translate or paraphrase:

| Concept | Use This Term |
|---|---|
| Add transaction | Tambah Input |
| Enter dashboard | Masuk Dashboard |
| General transaction form | Transaksi Umum |
| Daily revenue form | Input Omzet Harian |
| Account ledger | Buku Besar |
| Account (financial) | Buku / Akun |
| Account in | Masuk |
| Account out | Keluar |
| Description | Uraian |
| Notes | Keterangan |
| To/Recipient | Kepada (Kpd) |
| From/Sender | Dari |
| Customer count | Jumlah Tamu |
| Balance | Saldo |
| Opening balance | Saldo Awal |
| Tax withholding | Pre Pajak |
| Sign out | Keluar (from session) |

---

## Brand Assets
- Always check the `brand_assets/` folder before designing. It may contain logos, color guides, style guides, or images.
- If assets exist there, use them. Do not use placeholders where real assets are available.
- If a logo is present, use it. If a color palette is defined, use those exact values — do not invent brand colors.

## Component Patterns
- Use shadcn/ui primitives (`Button`, `Input`, `Select`, `Card`, `Table`, `Dialog`, `Badge`) as the base.
- Customize with Tailwind and the brand color variables — do not restyle the underlying shadcn components.
- Every clickable element needs `hover:`, `focus-visible:`, and `active:` states.
- Form fields show a warm gold ring on focus: `focus-visible:ring-[#C8A96E]`.

## Numbers in the Dashboard
- Masuk amounts: `text-[#059669]` (green)
- Keluar amounts: `text-[#DC2626]` (red)
- Net positive: green with `↑` prefix
- Net negative: red with `↓` prefix
- Zero: `text-muted-foreground`

---

## Screenshot & Dev Workflow
- Dev server: `npm run dev` (Next.js on `http://localhost:3000`)
- Always run the dev server before taking screenshots.
- Screenshot tool: Puppeteer at `C:/Users/nateh/AppData/Local/Temp/puppeteer-test/`
- Screenshot command: `node screenshot.mjs http://localhost:3000/[route]`
- Screenshots save to `./temporary screenshots/screenshot-N.png`
- After screenshotting, read the PNG and compare against the PRD spec or reference mockup.
- Do at least 2 comparison rounds. Be specific: "Pre Pajak row is missing", "Saldo card has wrong color for negative balance."
- Stop only when output matches spec or user confirms it's good.

---

## Anti-Generic Guardrails
- **Never use default Tailwind blue/indigo** (`blue-500`, `indigo-600`, etc.) anywhere. Use the brand palette.
- **Never use `transition-all`** — animate only `transform` and `opacity`.
- **No flat shadows** — use `shadow-none` or a warm-tinted shadow: `shadow-[0_2px_8px_rgba(30,58,95,0.08)]`.
- **No generic SaaS dashboard look** — the primary color is navy + gold, not blue + grey.
- **Tables are data-dense** — keep row height compact (`h-10`), font size 13–14px, no unnecessary padding.
- **Spacing is intentional** — use `gap-4`, `gap-6`, `gap-8` as the only spacers. No arbitrary values.

---

## Hard Rules
- Do not add features not in the PRD without asking first.
- Do not make the `Dari` field editable — ever.
- Do not expose dashboard routes to staff — enforce at both the route level and with Supabase RLS.
- Do not store a calculated balance anywhere — always derive it on query.
- Do not delete transactions — immutable. Admin can only archive accounts.
- Do not use `any` in TypeScript — use `unknown` or proper types from `lib/types.ts`.
- Do not commit Supabase keys — use `.env.local` for `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Do not use `transition-all`.
- Do not use default Tailwind blue/indigo as a primary color.
- Do not display raw UTC timestamps — always convert to `Asia/Jakarta`.
