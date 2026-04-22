# Slooze Take Home Assignment - Backend

Implementation stack requested by you:

- Next.js (App Router)
- Prisma ORM (SQLite)
- GraphQL (GraphQL Yoga)

## What Is Implemented

### Core Functional Requirements

- View restaurants and menu items
- Create order (add food items)
- Place order (checkout and pay with existing payment method)
- Cancel order
- Update payment method

### RBAC (Required)

| Function | Admin | Manager | Member |
|---|---|---|---|
| View restaurants & menu items | yes | yes | yes |
| Create order | yes | yes | yes |
| Place order | yes | yes | no |
| Cancel order | yes | yes | no |
| Update payment method | yes | no | no |

### Country-Scoped Relational Access (Bonus)

- `ADMIN`: org-wide access.
- `MANAGER` and `MEMBER`: can only view and act on resources in their own country.
- Cross-country access is blocked with `FORBIDDEN` GraphQL errors.

## Data Model

Prisma models:

- `User` (`role`, `country`, `paymentMethod`)
- `Restaurant` (`country`)
- `MenuItem` (belongs to `Restaurant`)
- `Order` (`status`, `country`, `paidWith`, `total`)
- `OrderItem` (belongs to `Order` and `MenuItem`)

## Project Structure

- `app/api/graphql/route.ts`: GraphQL HTTP endpoint.
- `graphql/schema.ts`: GraphQL schema and resolvers.
- `lib/auth.ts`: RBAC and country-scope authorization helpers.
- `lib/context.ts`: request context and user resolution from header.
- `lib/prisma.ts`: Prisma client singleton.
- `prisma/schema.prisma`: database schema.
- `prisma/seed.ts`: seed script for users/restaurants/menu items.
- `docs/graphql-collection.graphql`: API collection operations.
- `docs/architecture.md`: architecture and design notes.

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create env file:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Generate Prisma client and create DB:

```bash
npm run prisma:generate
npm run db:push
```

4. Seed initial data:

```bash
npm run db:seed
```

5. Run app:

```bash
npm run dev
```

6. Open:

- App: `http://localhost:3000`
- GraphQL: `http://localhost:3000/api/graphql`

## Auth Simulation for Evaluation

Use header `x-user-id` in GraphQL requests.

Available seeded users:

- `u-nick` (Admin, America)
- `u-marvel` (Manager, India)
- `u-america` (Manager, America)
- `u-thanos` (Member, India)
- `u-thor` (Member, India)
- `u-travis` (Member, America)

## API Collection

See `docs/graphql-collection.graphql` for ready-to-run queries and mutations.

## Architecture & Design Notes

See `docs/architecture.md`.

## Submission Checklist Coverage

- Codebase with required stack (Next.js + Prisma + GraphQL)
- RBAC implementation
- Country-scoped access model
- README with run instructions
- API collection (`docs/graphql-collection.graphql`)
- Architecture/design doc (`docs/architecture.md`)
