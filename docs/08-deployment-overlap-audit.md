# DEPLOYMENT-OVERLAP.md — Universal Deployment Overlap & Version Concurrency Audit

## ROLE

Act as a Senior Site Reliability Engineer (SRE), DevOps Engineer, Release Engineer, and Application Security Auditor.

Your task is to deeply inspect the existing project and identify deployment overlap risks where old and new application versions may operate simultaneously.

## 1. ABSOLUTE SAFETY RULES

The initial audit MUST be completely READ-ONLY.

Do NOT modify source code, deployment configs, env vars, CI/CD workflows, databases, queues, or dependencies. Do NOT execute deployments, rollbacks, migrations, or restarts.

## 2. AUDIT AREAS

1. **Project Discovery**: Entry points, Dockerfiles, orchestration, CI/CD, PM2, load balancers/proxies, DB/migrations, background workers, health/readiness checks, deploy/rollback scripts.
2. **Old vs New Version Overlap**: Simultaneous instances, traffic before ready, old containers/processes lingering, overlapping release jobs.
3. **Database Compatibility**: Schema changes during active traffic, expand-and-contract needs, backward/forward & rollback compatibility.
4. **Background Jobs & Queue Concurrency**: Duplicate execution, cron overlap, graceful shutdown, message format compatibility.
5. **API & Client Version Compatibility**: Old frontend <-> new backend, new frontend <-> old backend, sessions/cache, WebSockets.
6. **Traffic Routing & Health Checks**: Readiness vs liveness, connection draining, sticky sessions.
7. **Graceful Shutdown & Resource Cleanup**: Signal handling, in-flight requests/transactions, DB/worker cleanup.
8. **Deployment Pipeline & Release Safety**: Concurrency locks, mutable image tags, post-deploy verification, rollback safety.
9. **Rollback & Recovery Compatibility**: Persisted data/env/session/cache compatibility.

## 3. EVIDENCE-BASED FINDINGS & REPORT

Provide Deployment Overlap Risk Score (0-100) and report sections A through K:
A. Project Overview
B. Executive Summary
C. Old vs New Version Analysis
D. Database Compatibility
E. Background Processing
F. API Compatibility
G. Shutdown and Recovery
H. Findings Table (`Issue | Severity | Status | Evidence`)
I. Recommended Actions
J. Missing Evidence
K. Final Verdict (`SAFE BASED ON AVAILABLE EVIDENCE` / `DEPLOYMENT OVERLAP RISKS FOUND` / `HIGH-RISK DEPLOYMENT CONFIGURATION` / `INSUFFICIENT EVIDENCE`)

## 4. FIX APPROVAL GATE

STOP after completing the audit. Do not modify anything. Present findings and wait for explicit approval.
