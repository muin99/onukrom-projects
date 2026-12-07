# Metroplex Sporting Complex

A multi-facility venue website and booking system. Next.js, React, and Tailwind CSS power the frontend. NestJS and TypeORM use PostgreSQL 17 for accounts, schedules, coupons, and manual payments.

## Local setup

Install Node.js 22 or later and PostgreSQL 17. Use the provided Docker Compose database or create an empty database in an existing PostgreSQL instance.

```powershell
npm.cmd ci
docker compose up -d postgres
Copy-Item apps/api/.env.example apps/api/.env
```

Set `DATABASE_URL`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `apps/api/.env`. Use a unique password with at least 12 characters. The API creates the initial admin on startup. Updating the environment variable later does not change an existing admin's password.

```powershell
npm.cmd run migrate -w api
npm.cmd run dev:api
```

In another terminal, run `npm.cmd run dev:web`. Open [the booking page](http://127.0.0.1:3000) or [the admin dashboard](http://127.0.0.1:3000/admin).

1. In **Admin → Settings**, set the payment method, recipient number, default duration, default price, and minimum advance.
2. In **Admin → Facilities**, set up the catalog. Give each independently reservable court or space its own facility. A visible facility can accept online bookings or direct visitors to the venue for inquiries. Each facility can set its own duration, price, and advance.
3. In **Admin → Slots**, select the facility and generate future slots for one date or a date range. To create one slot, set both dates to the same day and use a window equal to the slot duration. Edit individual slots or change prices and durations in bulk from the same screen.
4. On the booking page, select a facility and a slot, then sign in or enter guest details. A guest account is created automatically and its sign-in credentials appear once.
5. Enter the sender number, transaction ID, and amount sent. In **Admin → Payments**, verify the transfer in the provider's account before accepting or rejecting it. Customers can check the decision in **My account**.

## Booking rules

- Database defaults are setup values. Configure the venue's approved prices, durations, advances, and payment details before taking bookings. All times use Asia/Dhaka. Clearing the recipient number pauses new reservations.
- A guest has up to 15 minutes, ending at the latest at the match start, to submit payment details. A submitted transfer reserves the slot until review. Rejection releases it when the slot is still in the future.
- Price precedence is slot override, then facility default, then venue fallback. The minimum payable is capped at the total price. A reservation records its price, advance, and payment instructions so later edits do not change them.
- In **Admin → Settings → Coupons**, create fixed or percentage discounts with optional validity dates, minimum slot price, and a total usage limit. One code applies per booking. An active hold or booking occupies a use, and an expired hold or rejected payment releases it. The discount leaves at least ৳1 payable so checkout still uses manual payment.
- A coupon can apply to specific daily kickoff times or ranges in Dhaka time. A range includes its start and excludes its end. Leave the schedule empty to allow every slot.
- Keep slot windows within the same day. Editing an individual slot replaces unused overlaps within its own facility. Active bookings block conflicting edits. PostgreSQL prevents overlaps within a facility and allows simultaneous sessions across different facilities. The facility migration installs PostgreSQL's `btree_gist` extension.
- Organizers submit tournament requests from **Tournaments**. In **Admin → Tournaments**, staff can adjust the date or time, approve the request to block overlapping regular slots at that facility, decline it, or release an approved window. Active reservations prevent approval. Contact the organizer using the number on the request.
- **Admin → Finance** shows monthly receipts and pending transfers in Dhaka time. It counts cash when recorded and transfers when verified. A cash receipt can be standalone or linked to a booking. Enough cash to cover an active hold's advance confirms the booking. Pending transfers must be reviewed before taking cash on the same booking. Cash receipt records keep the amount, responsible administrator, timestamp, and optional booking reference.

## Project layout

- `apps/api/src` contains auth, profiles, venue settings, facilities, slots, bookings, coupons, and payments. Each feature separates its controller, service, module registration, and entities. PostgreSQL access uses TypeORM repositories and transactions.
- `apps/web/app` contains the routes and shared Tailwind theme. Reusable screens and components live in `apps/web/features`. Change colors and shared component styles in `apps/web/app/styles.css`.
- `npm.cmd run typecheck` checks both workspaces. `npm.cmd run build` builds both workspaces. Apply migrations before starting the API against a new database.

## Reusing this project for another company

Use a separate deployment and database per company. Adapt `apps/web/features/venue/site.ts`, the landing and information pages, the facility imagery in `apps/web/public/facilities`, and the venue identity in `apps/api/src/venue/venue.service.ts`. The initial catalog is in `apps/api/src/facilities/facilities.service.ts`. After initialization, use the admin screens to configure each facility and payment account.

Metroplex's public [Facebook page](https://www.facebook.com/Metroplexbd/) is the inquiry link. The initial catalog uses public venue listings, including [FitnessProBD](https://fitnessprobd.com/turf/dhaka-metroplex-300ft/) and [ReviewBangladesh](https://reviewbangladesh.com/business/dhaka-metroplex-300ft-purbachal/). Site images illustrate the types of facilities.

## Deploy to Vercel

Create two Vercel projects from the same Git repository and select Node.js 22 or a newer supported LTS release for each.

| Project | Root Directory | Environment |
| --- | --- | --- |
| Metroplex API | `apps/api` | `DATABASE_URL` (pooled PostgreSQL URL), `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` |
| Metroplex web | `apps/web` | `API_URL` (the HTTPS origin of the API project) |

1. Connect a fresh managed PostgreSQL database to the API project. The database must allow the `btree_gist` extension. Use separate databases for preview and production. Use the pooled connection string at runtime.
2. Apply TypeORM migrations to the target database before serving traffic. Set `DATABASE_URL` in your local shell to that database's direct connection string, run `npm.cmd run migrate -w api` from the repository root, then clear it with `Remove-Item Env:DATABASE_URL`. Keep database credentials and administrator passwords in environment settings.
3. Deploy the API and verify its `/venue` and `/facilities` endpoints. Point `API_URL` at a stable API URL that the frontend rewrite can reach for the corresponding environment. Deploy the web project.
4. Verify public pages and `/api/venue` on the web domain, then sign in to the web dashboard. Set the approved facility schedules and prices. Leave the payment recipient blank until the venue is ready to take payments.

The frontend calls the API through a same-origin rewrite, so session cookies belong to the web domain. Vercel deployments use secure session cookies. Keep `SAMPLE_SCHEDULE` unset for production and leave local backup and preview data in the workspace.

For an educational deployment, use a fresh database with fictional data. Set `EDUCATIONAL_DEMO=true` on the API to use simulated payment instructions, and `NEXT_PUBLIC_EDUCATIONAL_DEMO=true` on the web project to identify the demo in search metadata and request that search engines skip indexing it.

See [Vercel monorepo deployment](https://vercel.com/docs/monorepos), [NestJS on Vercel](https://vercel.com/docs/frameworks/backend/nestjs), and [PostgreSQL integrations](https://vercel.com/docs/postgres).

