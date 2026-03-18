# Simrose Resort & Spa — Digital Platform (PROJECT WORKFLOW)

> Generated: 2026-03-16

---

## Document 1 — Project Overview

**PROJECT NAME:** Simrose Resort & Spa — Digital Platform

**TYPE:** Frontend-focused guest-facing web application with Supabase backend for authentication and persistent booking data. Two repositories in the workspace represent the guest app and a standalone menu demo.

**TECH STACK (aggregated from package.json files)**

- Framework & language
  - React 18.x
  - TypeScript
  - React Router (react-router-dom)
- Build & Tooling
  - Vite (dev server / bundler)
  - @vitejs/plugin-react-swc
  - Vitest (unit tests)
  - Playwright (E2E fixtures & tests present in repo)
  - ESLint, Prettier-style tooling (eslint dependencies present)
- UI & styling
  - Tailwind CSS (tailwindcss + @tailwindcss/typography + tailwind-merge)
  - shadcn/ui style primitives (Radix UI components usage evident)
  - shadcn/utility components (sonner for toasts)
  - Custom CSS (menu-styles.css and other CSS files)
- State & Data
  - Zustand (local cart store in the menu project)
  - @tanstack/react-query (for remote data fetching / caching)
  - React Context (AuthContext and CartContext in main app)
- Backend & Auth
  - Supabase (supabase-js v2) used for authentication and persistent DB operations
- Animations & Interactions
  - framer-motion
  - lucide-react (icons)
- Utilities & Other libs
  - axios, date-fns, zod, clsx, cmdk, recharts, embla-carousel, etc.

**FOLDER STRUCTURE (high level, rooted at D:\\simrosedemo)**

 - property/
  - Purpose: Primary guest-facing app for Simrose Resort. Combines hotel pages (Index, Hotels, BookNow), Account area, authentication via Supabase, and the integrated menu page.
  - Key locations:
    - `src/` — main source files
    - `src/pages/` — pages like Index, Hotels, BookNow, Account, MenuApp
    - `src/components/` — site shared components (SiteHeader, ErrorBoundary, UI primitives)
    - `src/contexts/` — `AuthContext.tsx` (Supabase auth wrapper)
    - `src/integrations/supabase/` — `client.ts` and generated `types.ts`
    - `package.json` — dependencies and scripts (Vite dev/build/test)
 - menu/
  - Purpose: Standalone menu demo app used as a reference and source for the menu UI and cart workflow. Contains a local `useCartStore` (`src/store/cartStore.ts`) and `src/data/menuData.ts` which is the canonical menu dataset for dishes.
  - Key locations:
    - `src/pages/MenuPage.tsx` — original menu page
    - `src/components/` — DishCard, CartPanel, CategoryNav (standalone)
    - `src/store/cartStore.ts` — Zustand store for cart state
    - `src/data/menuData.ts` — menu items and categories
- (planned) admin/
  - Purpose: planned admin dashboard to manage bookings, menu, orders, and pending bills. Not present in current workspace but described in planned features.

**CURRENT STATUS (high-level)**

- What is working now:
  - Guest-facing pages and routing exist (`App.tsx` registers routes including `/menu`).
  - Supabase auth wiring exists (`AuthContext` and `integrations/supabase/client.ts`).
  - Menu UI exists: `MenuPage.tsx` in both the main app and standalone demo render menus from `menuData` and provide cart UI and interactions (Add to cart, view cart drawer).
  - Zustand cart store is implemented in the standalone menu (`menu/src/store/cartStore.ts`) and core cart APIs (addItem, updateQuantity, totals) are present.
- What is partially working:
  - Menu UI is embedded into the main app as `src/pages/MenuApp/MenuPage.tsx`, but persistent order saving to Supabase is not implemented in the menu codebase (the CartPanel in the main app shows client-side flows and UI but does not currently POST orders to Supabase).
  - Supabase types are generated (see `types.ts`) but they only include `bookings` and `profiles` tables — there are no `food_orders`, `menu_items` or `menu_categories` in the generated types.
- What is not yet built:
  - Admin dashboard, order management interface, and pending bills system.
  - Food orders persistence, order status lifecycle, and real-time order updates between admin and guest.
  - A complete menu management CMS UI for admins to add/edit/delete items from the DB.

---

## Document 2 — User Journey Flowchart (textual)

Note: This maps the main guest flows implemented or expected in the product.

### GUEST USER JOURNEY

1) Landing / Home (`/`)
- User lands on homepage. Sees hero, highlights and navigation via `SiteHeader` (links: Home, Hotels & Restaurant, Rooms, Facilities, Gallery, Menu).
- Can navigate to `/menu` (Dining & Room Service), `/book` (Book Now), or `/login`.

2) Room Booking Flow (user-facing, pages in `src/pages/BookNow.tsx` and `src/pages/Account.tsx`)
- /book: Select dates, room type, room count.
- Check availability (currently client-side UI; server availability check should be implemented via Supabase queries or a function).
- Select room and proceed to booking form.
- If the user is not authenticated, the flow redirects to `/login` (`AuthContext` guards protected routes in practice).
- Choose pay mode: Pay Now (instant) OR Add to Bill (defer to room folio).
- On successful booking, create a booking row in `bookings` table (see `types.ts` for columns). A booking ID is generated by Supabase.
- Booking appears in `/account` under My Bookings.

3) Restaurant Menu & Ordering Flow (`/menu` — `src/pages/MenuApp/MenuPage.tsx`)
- Page loads categories from `menuData` (embedded file) and renders `DishCard` components.
- User clicks ADD on a dish: `addItem()` is invoked (Zustand in standalone menu or local cart context in main app). UI opens the cart drawer (`CartPanel`).
- In the cart drawer user can: change quantity, remove items, choose delivery location (Room / Restaurant Table / Pool / Beach / Spa), enter room/table number or custom location, add special instructions.
- User chooses payment: Pay Now OR Add to Room Bill.
  - If Pay Now: flow should integrate a payment gateway (not yet implemented).
  - If Add to Bill: the order amount is added to the guest's folio in the backend (not implemented yet).
- Place Order: expected behavior is to POST order to Supabase `food_orders` (not present yet) with items, delivery, payment mode and status='Pending'.
- Order confirmation shown in UI; if `Add to Bill`, the guest's pending amount is reflected under `/account` → My Bill.

4) Guest Account (`/account`) — authenticated only
- Requires login via Supabase Auth (handled by `AuthContext`).
- Tabs: My Bookings (reads `bookings` table), My Orders (reads `food_orders`), My Bill (aggregates pending bills if Add to Bill was used).

5) Authentication flow
- `/login` and registration pages call `supabase.auth.signInWithPassword` and `supabase.auth.signUp` via `AuthContext`.
- Session is stored in localStorage via Supabase client configuration.
- Protected pages are guarded by checking `useAuth()`.

---

## Document 3 — Admin Workflow (Planned)

Admin interface is not present in the workspace; below are detailed requirements and mappings to guest actions.

### ADMIN ACCESS
- Sign-in endpoint: `/admin/login` protected by role = 'admin' in the `profiles` table or a custom `roles` field.
- After login, redirect to `/admin/dashboard`.

### ADMIN CAPABILITIES
- Bookings
  - Endpoint/page: `/admin/bookings`.
  - View new bookings, filter by property/date/room type.
  - Actions: Confirm, Check-In, Check-Out, Cancel.
  - View payment status: Paid vs Pending (if Add to Bill).

- Orders
  - Endpoint/page: `/admin/orders` (Kanban style).
  - Columns: New / Preparing / Ready / Out for Delivery / Delivered.
  - Actions: Update status, assign to kitchen/station, print receipt.
  - Order detail view: full item list, guest room number, payment mode, special instructions.

- Pending Bills
  - Endpoint/page: `/admin/pending-bills`.
  - Shows all guests with `Add to Bill` charges.
  - Data: guest name, room number, booking id, order ids, total pending amount, breakdown.
  - Actions: Mark as Paid, generate printable folio.

- Menu Management
  - Endpoint/page: `/admin/menu`.
  - Manage categories and menu items (Add/Edit/Delete), upload photos, set availability and pricing.
  - Each menu item should correspond to a `menu_items` table row (not present yet).

- Content Management
  - Manage hero text/images, rooms content, facilities, gallery.

---

## Document 4 — Database Schema (from `src/integrations/supabase/types.ts`)

The generated Supabase `types.ts` file defines the public schema tables currently included in the project. The generated schema is limited — additions are required for full feature parity.

### Tables present (as per types.ts)

1) `bookings`
- Purpose: store room booking records.
- Columns (Row):
  - `id: string` — unique booking id
  - `user_id: string` — Supabase `auth.users` id of the guest who booked
  - `guest_name: string`
  - `guest_email: string`
  - `guest_phone: string | null`
  - `check_in: string`
  - `check_out: string`
  - `room_type: string`
  - `adults: number`
  - `children: number`
  - `property: string` — property identifier
  - `promo_code: string | null`
  - `special_requests: string | null`
  - `status: string` — e.g., Pending, Confirmed, Checked-in, Checked-out, Cancelled
  - `total_price: number | null`
  - `created_at: string`, `updated_at: string`
- Frontend pages that use it: BookNow (create), Account (read), Admin Bookings (admin tools planned).

2) `profiles`
- Purpose: mirror of user profile metadata (first_name, last_name, phone, avatar, created_at).
- Columns (Row):
  - `user_id: string` — links to `auth.users`
  - `first_name`, `last_name`, `phone`, `avatar_url`
  - `created_at`, `updated_at`
- Frontend pages that use it: Account page, Admin user management.

### Relationships (text diagram)

- `auth.users` (Supabase internal auth) → `profiles` (1:1)
- `auth.users` → `bookings` (1:N)

Planned relationships to add:
- `auth.users` → `food_orders` (1:N)
- `food_orders` → `menu_items` (order contains items referencing menu rows)
- `menu_items` → `menu_categories` (N:1)
- `bookings` → `rooms` (if room inventory table is added)

### Missing Tables (should be created)

To support the menu ordering and admin workflows, create these tables in Supabase:

- `menu_categories`
  - id, name, slug, description, emoji, position, created_at, updated_at
- `menu_items`
  - id, category_id (FK), name, description, base_price, gst_rate, gst_amount, total_price, is_veg, is_alcoholic, tags (json), image_url, available (bool), created_at, updated_at
- `food_orders`
  - id, user_id (nullable if guest not logged in), room_number, table_number, location_type, items json (or order_items table), subtotal, gst, grand_total, payment_mode ("pay" | "bill"), status (Pending/Preparing/Ready/Delivered/Cancelled), special_instructions, created_at, updated_at
- `order_items` (optional normalized table)
  - id, order_id, menu_item_id, name (snapshot), unit_price, gst_amount, quantity, total_price
- `bills` or `pending_charges`
  - id, booking_id, user_id, amount, source (order/room/incidentals), paid (bool), paid_at

Rationale: Having dedicated normalized tables allows queries, reporting, and admin workflows (Kanban statuses, invoices).

---

## Document 5 — What To Build Next (Prioritized)

### PRIORITY 1 — FIX (broken / missing items)
- Missing `food_orders` and `menu_items` tables in Supabase types (file: `src/integrations/supabase/types.ts`) — Backend schema incomplete.
- No server-side persistence for food orders (CartPanel does not POST to Supabase) — files to update: `src/components/menuapp/CartPanel.tsx` (main app) and/or a new `services/orders.ts` helper.
- Supabase environment variables must be configured. `src/integrations/supabase/client.ts` expects `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Missing envs will break auth at runtime.
- Verify that main app `MenuPage` and cart store are using the same `cartStore` implementation. There are two locations of cart logic (standalone `menu` folder and main app) — unify or ensure consistent exports/imports (file paths: `src/store/cartStore.ts` vs `src/context/CartContext.tsx`).

### PRIORITY 2 — COMPLETE (half-built features)
- Cart -> Order persistence: implement POST from `CartPanel` to Supabase `food_orders` table, storing items and guest linkage; create serverless edge function or direct Supabase `from('food_orders').insert(...)` call.
- Account pages: My Orders and My Bill require backend queries to show persisted orders and pending charges.
- Booking payment statuses: Bookings table supports `total_price` and `status`, but the pay flow integration needs to be tied into a payment gateway and the admin reconciliation logic.
- Admin routes & RBAC: Admin login and role-check (profiles.role or rules) are not yet implemented.

### PRIORITY 3 — BUILD (new features needed)
- Admin dashboard pages: bookings, orders (Kanban), menu management, pending bills.
- Pending bills system: aggregate orders with `payment_mode = 'bill'` and expose to admin with folio printing.
- Real-time order tracking: use Supabase Realtime (or Postgres functions + replication) to push order status updates to guest UI and admin dashboard.
- Payment integration: integrate a payment provider (Stripe/PayU/Razorpay according to region) for immediate payment flows.

### PRIORITY 4 — POLISH (nice-to-have)
- Performance: lazy-load menu images, optimize images and caching, use react-query for menu data when moving to server-backed menu.
- Mobile responsiveness: refine layouts and accessibility for small screens.
- SEO & metadata: add structured data (JSON-LD) and meta tags for rooms and pages.
- Analytics & monitoring: integrate Sentry / analytics events for bookings and orders.

---

## Document 6 — How Data Flows (detailed)

Below are canonical data flow diagrams for core actions, mapped to files in the codebase.

### FOOD ORDER DATA FLOW (current client-side path)

1) UI action
- File: `src/components/menuapp/DishCard.tsx` (standalone / main app adaptation)
- Action: User clicks `Add` on a dish.
- Effect: The component calls the local cart API: `addItem(menuItem)`.

2) Cart Store (in-memory)
- Standalone: `menu/src/store/cartStore.ts` (Zustand)
- Main app: `src/context/CartContext.tsx` or a project-specific store
- Store methods: `addItem`, `removeItem`, `updateQuantity`, `clearCart`, `setCartOpen`.
- Derived values: `totalItems()`, `subtotal()`, `totalGst()`, `grandTotal()`.

3) CartPanel (UI)
- File: `src/components/menuapp/CartPanel.tsx` (main app implementation) or standalone CartPanel in the menu demo.
- Renders `items` from store, allows selection of delivery location and payment mode.
- Currently UI-level only; does not persist to backend by default.

4) Order placement (recommended server-backed flow)
- When user clicks `Place Order` the UI should:
  - Validate: items exist, delivery location present, room/table number if required.
  - Compose payload:
    {
      user_id: <supabase user id | null>,
      items: [ { menu_item_id, name, unit_price, gst, qty, total } ... ] or normalized via `order_items`,
      delivery_location: 'room'|'restaurant'|'pool'|'beach'|'spa',
      room_number?: string,
      table_number?: string,
      special_instructions?: string,
      subtotal, gst, grand_total,
      payment_mode: 'pay'|'bill',
      status: 'Pending'
    }
- Persist: Call Supabase client: `supabase.from('food_orders').insert(payload)` (see `src/integrations/supabase/client.ts`).
- Server response: returns created order id and timestamps.

5) Admin & Guest sync
- Admin dashboard reads `food_orders` and updates `status` (Preparing → Ready → Delivered).
- Use Supabase Realtime or subscriptions to push updates: `supabase.from('food_orders').on('UPDATE', ...).subscribe()` for the guest to receive status changes live.

6) Billing
- If `payment_mode === 'bill'`, the `food_orders` entry is flagged and the admin subsystem aggregates these into a pending folio for the booking (or a `pending_charges` table).
- At checkout, admin marks charges as paid; update `bills` or set `paid=true` on aggregated items.

---

### ROOM BOOKING DATA FLOW

1) Guest selects dates & room in `BookNow` page
- Validate availability (not implemented): query `rooms` / availability view.

2) Create booking
- Payload fields (see `types.ts` for `bookings.Insert`): check_in, check_out, room_type, guest_name, guest_email, guest_phone, property, user_id, total_price, status.
- Persist via Supabase: `supabase.from('bookings').insert({...})`.

3) Admin visibility
- Admin booking list queries `bookings` table, filters for date range and property. Admin can update `status` (Confirm / Check-In / Check-Out).

4) Checkout & invoice
- When guest checks out, compile booking charges + pending `food_orders` (with payment_mode='bill') and clear or mark as paid.

---

## Recommended Implementation Checklist (developer hand-off)

- Add missing DB tables: `menu_categories`, `menu_items`, `food_orders`, (optionally) `order_items`, `bills`.
- Implement server persistence in `CartPanel`:
  - Create `src/services/orders.ts` to compose and send order payloads via `supabase.from('food_orders').insert(...)`.
  - Update `CartPanel` to call `orders.createOrder(payload)` and handle loading + success states.
- Admin: scaffold `/admin` routes and RBAC entity (profiles.role or a `roles` field).
- Realtime: implement Supabase subscriptions for `food_orders` updates for both admin & guest.
- Payment: integrate a payment gateway for `Pay Now` option; store payment metadata in `food_orders`.
- Unify cart implementation across `menu` demo and main app (extract shared `useCartStore` or provide a common `src/store/cartStore.ts`).
- Add migrations and update `types.ts` after creating DB tables so the generated types match production schema.

---

## Files referenced (quick map)
 - `property/src/App.tsx` — app routes, registers `/menu`.
 - `property/src/pages/MenuApp/MenuPage.tsx` — menu page integrated in main app.
 - `property/src/components/SiteHeader.tsx` — header and nav links including Menu.
 - `property/src/contexts/AuthContext.tsx` — Supabase auth wrapper.
 - `property/src/integrations/supabase/client.ts` — Supabase client factory.
 - `property/src/integrations/supabase/types.ts` — generated types (bookings, profiles only).
 - `menu/src/pages/MenuPage.tsx` — standalone menu demo page.
 - `menu/src/store/cartStore.ts` — Zustand cart store with totals & helpers.
 - `menu/src/data/menuData.ts` — menu data source (categories & items).

---

## Next steps & recommended sprint items (short)
1. Add DB tables for menu & orders; run migration and re-generate `types.ts`.
2. Implement `orders.createOrder()` and wire CartPanel to persist orders to Supabase.
3. Build admin dashboard MVP: orders list and bookings list.
4. Integrate a payment gateway for `Pay Now` flows.
5. Add Realtime subscriptions for order status updates.

---

_End of workflow document._
