# RATE-LIMIT / ABUSE-PREVENTION AUDIT

Act as a senior application-security engineer. Audit the entire existing project for missing, weak, bypassable, or incorrectly implemented rate limits and abuse controls.

## 1. READ-ONLY FIRST — NO CHANGES

Before modifying anything:

- Scan the project and identify the actual frontend, backend, API routes, authentication, OTP, password-reset, database, cache, queue, middleware, proxy/API gateway, and deployment architecture.
- Trace relevant request flows end-to-end.
- Read only files necessary to prove findings. Do not waste tokens scanning unrelated files.
- DO NOT modify, delete, rename, refactor, regenerate, or overwrite any existing code/config/documentation.
- Do not assume a rate limiter exists because a package/config is installed. Verify that it is actually applied and effective.

## 2. AUDIT THESE ATTACK SURFACES

Check every relevant endpoint/flow, including:

- Login / signup
- OTP send / resend / verification
- Password reset / forgot password
- Email/phone verification
- Authentication/token refresh
- Session creation
- Public APIs
- Authenticated APIs
- Admin/internal APIs
- Search/filter endpoints
- File/media upload
- Contact/forms
- Expensive AI/API operations
- Payment/order actions
- Resource creation/deletion
- Any endpoint capable of sending messages, emails, SMS or notifications
- WebSockets/realtime connections where applicable
- Background-job triggering endpoints
- Any other project-specific abuse-sensitive operation discovered during the scan

## 3. VERIFY THE ACTUAL PROTECTION

For each sensitive endpoint determine:

- Is rate limiting present?
- Is it actually enforced on the endpoint?
- Requests per IP?
- Requests per authenticated user/account?
- Requests per identifier such as email/phone/username?
- Is there protection against distributed attacks using many IPs?
- Are failed attempts limited separately from successful requests where necessary?
- Can an attacker bypass the limit by changing headers, IDs, parameters, routes, HTTP methods, or authentication state?
- Is the limit applied before expensive processing?
- Does the limit cover all equivalent/alternate endpoints?
- Is there a retry/lockout/cooldown mechanism where appropriate?
- Is the response behavior safe and consistent?
- Are sensitive endpoints leaking whether an account exists?
- Can OTP/password-reset requests be abused to cause SMS/email spam?
- Are limits atomic and race-condition resistant?
- Does the implementation work correctly with concurrent requests?
- If multiple backend instances exist, is the limiter shared/distributed rather than incorrectly stored only in process memory?
- What happens after server restart?
- What happens when Redis/cache/database is unavailable?
- Can failure of the rate-limit dependency accidentally disable protection?
- Are proxy/load-balancer IP headers trusted safely?
- Are IPv4/IPv6/proxy configurations handled correctly?
- Are WebSocket/realtime abuse paths protected where applicable?

## 4. LOOK FOR BYPASSES

Actively search for:

- Missing limits on equivalent endpoints
- Per-IP-only protection where account-level protection is required
- Per-account-only protection where distributed attacks are possible
- Client-side-only throttling
- Hidden/unprotected alternate routes
- Internal/admin routes exposed publicly
- Different API versions bypassing limits
- HTTP method/path normalization bypasses
- Proxy/header-based IP spoofing
- Race conditions
- Resetting counters through logout/login/token refresh
- Unlimited OTP resend
- Unlimited password-reset requests
- Unlimited verification attempts
- Unlimited expensive operations
- Inconsistent limits between frontend and backend
- Fail-open behavior
- In-memory limits in horizontally scaled production systems
- Incorrect TTL/window configuration
- Limits that are so high they provide little practical protection

## 5. REPORT — BEFORE ANY FIX

For every finding provide:

- Finding
- Severity: Critical / High / Medium / Low / Informational
- Affected endpoint/flow
- Exact file + location
- Evidence
- Current behavior
- Abuse scenario
- Impact
- Why the current protection is insufficient
- Recommended protection
- Whether the issue is Missing / Broken / Weak / Bypassable / Correct
- Confidence: Confirmed / Likely / Needs Human Verification

Also provide:

### Rate-Limit Coverage
- Protected
- Partially protected
- Unprotected
- Unknown

### Highest-Risk Attack Surfaces
Rank the most exploitable endpoints first.

### Architecture Risks
Identify problems caused by proxies, load balancing, multiple instances, Redis/cache usage, queues, serverless execution, or other deployment characteristics.

### Fix Priority
Separate:
1. Mandatory before production
2. Strongly recommended
3. Optional hardening

## 6. STOP AND WAIT

Do not change anything after the audit.
Present the complete report first and wait for explicit human approval.
Only after approval should you propose the minimum necessary changes. Preserve the existing architecture and behavior wherever possible. Do not perform unrelated refactoring.

## 7. AFTER APPROVAL

When explicitly approved:

- Make only the approved security changes.
- Do not delete or rewrite unrelated code.
- Do not change existing business logic unnecessarily.
- Use the project's existing infrastructure where suitable.
- Re-check every affected endpoint.
- Test normal requests, limit exhaustion, cooldown/reset behavior, concurrent requests, authentication states, and relevant bypass attempts.
- Verify that legitimate users are not unnecessarily blocked.
- Re-audit the modified areas.
- Report exactly what changed and what was verified.

Core rule: SCAN -> PROVE -> REPORT -> WAIT FOR APPROVAL -> MINIMAL FIX -> TEST -> RE-AUDIT.

Never claim an endpoint is protected merely because a rate-limit library/configuration exists. Verify the complete request path and enforcement point.
