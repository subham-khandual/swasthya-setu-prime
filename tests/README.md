# Test layout

- `unit/`: isolated function and middleware tests.
- `integration/`: API tests against an explicitly configured test database.
- `e2e/`: browser or mobile user-flow tests.

The existing frontend and server do not yet have a shared test runner. Add tests
alongside the relevant app's test tooling before wiring a root test command.
Integration tests must use a dedicated test database and must not target a
development or production database.
