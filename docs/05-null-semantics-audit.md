# UNIVERSAL NULL SEMANTICS AUDIT & DOCUMENTATION PROMPT

## ROLE

Act as a Senior Database Architect, Backend Engineer, API Contract Auditor, and Software Reliability Engineer.

Your task is to deeply inspect the existing project and create a comprehensive, project-specific documentation file:

`NULL-SEMANTICS.md`

This document must explain how the project handles NULL, empty strings, whitespace-only strings, missing values, undefined values, default values, and absent database fields across its entire architecture.

CRITICAL RULE: DO NOT MODIFY, REFACTOR, MOVE, DELETE, RENAME, OR REWRITE ANY EXISTING SOURCE CODE.

Your only permitted deliverable is `NULL-SEMANTICS.md`.

---

## PHASE 1 — PROJECT DISCOVERY

Before writing anything, inspect the existing project.

Identify:

- Programming languages and frameworks.
- Frontend and backend architecture.
- Database engine and database schema.
- ORM, query builder, or database access layer.
- API endpoints and request/response contracts.
- Validation libraries and serialization mechanisms.
- Authentication and user-related data flows.
- Background jobs, queues, and scheduled tasks.
- Existing migrations, indexes, constraints, and database defaults.
- Tests related to database values and API validation.

Do not assume a particular technology stack.
Inspect actual implementation and configuration. Do not invent functionality or assume that a feature exists.
If a component cannot be inspected, explicitly document that limitation.

---

## PHASE 2 — NULL SEMANTICS AUDIT

Inspect how the project handles these distinct value states:

1. SQL/DB NULL — database value is absent or unknown.
2. Empty string (`""`) — string exists but contains zero characters.
3. Whitespace-only string (`" "`, `"\t"`, etc.).
4. Missing field — property is not provided.
5. Undefined — where supported by the programming language.
6. Default value — database or application-generated value.
7. Explicit null — client deliberately sends null.
8. Zero (`0`) — valid numeric value.
9. False (`false`) — valid boolean value.
10. Empty collections (`[]`, `{}`) — where applicable.

Never classify these values as equivalent without evidence of an intentional business rule.

For every relevant field, determine:

- Whether NULL is allowed.
- Whether empty strings are allowed.
- Whether whitespace is accepted or normalized.
- Whether missing and explicit null have different meanings.
- Whether a default is applied.
- Whether the application converts one state into another.
- Whether the database and application agree on the field's semantics.

---

## PHASE 3 — DATABASE AUDIT

Inspect nullable/NOT NULL fields, defaults, unique constraints, indexes, query conditions, NULL comparisons, aggregations, sorting/filtering involving NULL, and database-specific NULL behavior.

---

## PHASE 4 — APPLICATION & API AUDIT

Trace relevant values through:
Client Input -> Frontend State -> API Request -> Validation -> Backend Logic -> ORM/Query -> Database -> API Response -> Frontend Rendering.

Find dangerous assumptions such as truthiness checks (`0`/`false` treated as missing), converting `null` to `""`, ignoring explicit `null` during updates, or accidentally clearing existing values during partial updates.

---

## PHASE 5 — CROSS-LAYER CONSISTENCY

Compare semantics across Database schema, Backend model, Validation layer, API contract, Business logic, Frontend state, UI rendering, and Tests.

---

## PHASE 6 — DOCUMENTATION STRUCTURE

Create `NULL-SEMANTICS.md` with sections 1 to 14:

1. Project Context
2. Value Semantics Reference
3. Database NULL Behavior
4. Field-Level NULL Matrix (`Field | Database Type | Nullable | Empty Allowed | Default | Application Behavior | Evidence`)
5. API NULL Contracts
6. Create vs Update Semantics
7. Query & Filtering Risks
8. Frontend Rendering Semantics
9. Identified Issues
10. Recommended Fixes
11. Regression Test Checklist
12. Safe Implementation Guidelines
13. Unknowns & Limitations
14. Final Audit Summary

---

## PHASE 7 — STRICT SAFETY RULES

1. Do not edit any existing source code.
2. Do not move or rename files.
3. Do not modify database schemas, execute migrations, or modify records.
4. Do not run destructive commands or install/upgrade dependencies.
5. Do not change env vars, configs, or API contracts.
6. Do not expose credentials, tokens, secrets, or private user data.
7. If `NULL-SEMANTICS.md` already exists, read it first and ask before overwriting.

---

## PHASE 8 — FINAL VERIFICATION

After creating `NULL-SEMANTICS.md`, verify all 14 sections exist, claims have file references, no secrets were exposed, and no source files were modified.

READ -> TRACE -> AUDIT -> DOCUMENT -> VERIFY.
