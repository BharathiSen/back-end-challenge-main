# Architecture and Design

## Overview

This solution implements a backend-focused food ordering system with Next.js, Prisma, and GraphQL.

- API transport: GraphQL over HTTP (`/api/graphql`)
- Data layer: Prisma ORM with SQLite
- Access control: RBAC + country-scoped relational rules

## Request Flow

1. Client sends GraphQL request to `/api/graphql`.
2. Context resolver reads `x-user-id` header.
3. User is fetched from DB and attached to request context.
4. Resolver checks role permission and country scope before data access.
5. Prisma executes DB read/write operations.

## Authorization Strategy

Authorization is centralized in `lib/auth.ts`:

- `requireAuth`: rejects unauthenticated requests.
- `requirePermission`: enforces role/action permissions.
- `enforceCountryScope`: blocks non-admin cross-country access.

This keeps resolver logic clean and avoids duplicated access checks.

## Design Decisions

- GraphQL Yoga was used because it integrates cleanly with Next.js route handlers.
- SQLite was chosen for simple local setup and evaluator reproducibility.
- Seed data mirrors the assignment entities and geography split.
- Order creation enforces single-country item composition to preserve country ownership semantics.

## Trade-offs

- No JWT/session authentication: header-based user simulation is used for easy role testing.
- SQLite is not horizontally scalable, but ideal for a coding challenge.
- GraphQL schema is intentionally compact to focus on assignment requirements.

## Potential Production Enhancements

- Replace header auth with JWT/OAuth.
- Add structured logging and metrics.
- Add pagination for restaurants, menu items, and orders.
- Add idempotency keys for checkout.
- Add tests (unit + integration + access control matrix).
