# Master Rule Book: Wellness Coaching & Club Management SaaS App

This is the canonical product spec. Every database table, RLS policy, and UI
section in this repo maps back to a rule number here.

## Part 1: User Roles & Product Pricing

- **Rule 1 — User Roles & Permissions:** Two login types: **Admin** (100%
  access) and **Staff** (limited access, permissions manually approved by
  Admin).
- **Rule 2 — Client Profile Creation:** A pricing level must be assigned at
  creation (MRP, 15%, 25%, 35%, 42%, 50%).
- **Rule 3 — 6-Level Pricing Logic:** Every product has 6 manually-entered
  price levels. No auto-calculation from MRP. The sale auto-applies the
  client's assigned level.
- **Rule 4 — Simple Sale Record:** A sale (delivered or picked up) is just a
  "Sale" record. Accounting/invoices are separate.
- **Rule 7 — SaaS / Multi-Tenant:** Every Admin's data is isolated in a
  separate "Closed Room" (multi-tenant architecture).

## Part 2: Invoices & Accounting

- **Rule 8 — Invoice Generation & Details:** Every sale generates an invoice
  number. Printable PDF. Details: Date, Customer Name, **Primary Coach Name
  only**, Product Details (Name, Qty, Rate, Total), and **Volume Points (VP)**.
- **Rule 9 — Credit/Khata Management:** Unpaid balance becomes pending
  udhaar. Client profile shows total pending.
- **Rule 10 — Multiple Invoice Settlement:** A payment can be distributed
  across multiple past pending invoices at once.
- **Rule 11 — Payment Method Tracking:** Every payment requires a payment
  method selection (Cash, UPI, Bank Transfer, etc.).

## Part 3: Weight Analysis & Progress Tracking

- **Rule 12 — Core Health Profile (one-time):** Age, Starting Date, Height,
  Gender (for BMI/BMR logic).
- **Rule 13 — Date-wise Analysis Entry:** Weight, Fat %, Visceral Fat, BMR,
  BMI, Metabolic Age, TSF, Muscle Mass.
- **Rule 14 — Progress Visualization:** Line charts over selected time
  periods for the above metrics.

## Part 4: Club Attendance & Billing

- **Rule 15 — Prepaid Membership:** Advance pay for N shakes; each
  consumption deducts from balance. Invoice at advance payment time.
- **Rule 16 — Postpaid Billing:** Manual invoice with a Date Interval; system
  auto-counts shakes in that interval × rate.
- **Rule 17 — Manual Rate Override:** Per-attendance rate override for trial
  walk-ins.
- **Rule 18 — Multi-Club Support:** Clubs Master; attendance requires a
  club; default rate applies by club.

## Part 5: Retail Products & Inventory

- **Rule 19 — Multi-Location Inventory:** Custom locations, one primary.
  Stock per location; sale deducts from chosen location.
- **Rule 20 — Zero Stock Indication:** Only a visual "Out of Stock" badge at
  zero per location. No low-stock alerts.
- **Rule 21 — Smart Invoice Logic:**
  - A: products only → "Pure Retail Invoice" (includes VP)
  - B: shake + product → "Unified Invoice" (VP only on product lines)

## Part 6: Reports & Data Export

- **Rule 22 — Custom Date Filters:** Today / Last 7 Days / Custom Range.
- **Rule 23 — VP Report:** Total VP, customer-wise and product-wise.
- **Rule 24 — Financial Report:** Total Sales (shakes + products), Total
  Pending Khata, Collection Summary by payment method.
- **Rule 25 — Export Formats:** Excel/CSV (Tally) and PDF.

## Part 7: User Sign-Up, Login & Subscription

- **Rule 26 — Easy Onboarding:** Google, Email, or Phone (OTP).
- **Rule 27 — Role Selection:** "Sign in as Admin or Staff?" at login.
- **Rule 28 — Staff Invitation:** No direct Staff signup. Admin invites via
  email/phone.
- **Rule 30 — Free Trial:** 14-day full access for new Admin accounts.
- **Rule 31 — Trial Expiry (Strict Read-Only):** After 14 days without
  payment: view only, no new entries, no exports.

## Part 8: Dashboard

- **Rule 32 — Minimalist Dashboard:** Clean welcome message + navigation
  shortcuts. No heavy stats/charts.

## Part 9: Downline / Coach Network Module

- **Rule 33 — Upline Linking:** Assign an upline coach on client/coach
  creation to build the network tree.
- **Rule 34 — Network Tree View (Admin only):** Visual hierarchy. Staff and
  coaches cannot see it.
- **Rule 35 — Coach-wise Team Summary:** Clicking a coach shows total
  coaches, customers, VP generated, and team sales.
