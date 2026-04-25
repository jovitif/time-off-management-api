# TIME OFF API
## 1. Overview

This document describes the design of a Time-Off Microservice responsible for managing employee time-off requests while ensuring consistency with an external Human Capital Management (HCM) system, which is the source of truth.

The service handles:

- Request lifecycle (create, approve, reject)
- Balance validation
- Synchronization with HCM (real-time and batch)
## 2. How to Run the Project
### 2.1. Install dependencies
npm install
### 2.2. Run the application in development mode
npm run start:dev
## 3. Problem Statement

Maintaining consistency between two systems (ReadyOn and HCM) is challenging because:

- HCM is the source of truth, but not the only system updating balances
- External changes (e.g., yearly refresh, work anniversaries) can invalidate local data
- HCM may fail, timeout, or return inconsistent results
- Users expect fast feedback and accurate balances
## 4. Goals
- Ensure balance integrity across systems
- Provide fast response time for users
- Handle external inconsistencies defensively
Support both:
- Real-time validation (API calls)
- Batch synchronization
## 5. High-Level Architecture

The system is structured into three main layers:

- Controller Layer → Handles HTTP requests
- Service Layer → Business logic and orchestration
- Infrastructure Layer → Database access and HCM integration

Key components:

- TimeOffService → core business logic
- TimeOffRepository → persistence of requests
- BalanceRepository → local balance cache
- HcmClient → abstraction over HCM communication
## 6. Key Design Decisions
### 6.1 Local Balance Cache

A local balance table (EmployeeBalance) is maintained.

Why:

- Reduces dependency on HCM for every request
- Enables fast validation

Trade-off:

Risk of stale data

Mitigation:

- Batch sync endpoint (/time-off/hcm/sync)
- HCM validation still performed before approval
### 6.2 Defensive Validation

Even if local balance is valid, HCM is always called before final approval.

Why:

- HCM is the source of truth
- Local cache may be outdated
### 6.3 Request Lifecycle

Each request goes through:

- PENDING → created
- APPROVED → successfully processed in HCM
- REJECTED → insufficient balance
- FAILED → HCM error or unexpected failure
### 6.4 Batch Synchronization

Endpoint: POST /time-off/hcm/sync

Purpose:

Pull all balances from HCM
Update local cache

Why:

Handles external updates (e.g., bonus days, resets)
## 7. API Design
Time-Off
POST /time-off/request → create request
GET /time-off → list requests
GET /time-off/:id → get request
POST /time-off/:id/approve
POST /time-off/:id/reject
POST /time-off/hcm/sync
HCM (Mock for testing)
POST /hcm/set-balance
POST /hcm/set-scenario
GET /hcm/balances
## 8. Error Handling Strategy

The system explicitly handles:

Insufficient balance → 400 Bad Request
HCM failure → 500 Internal Server Error
Not found → 404 Not Found

Failures during HCM interaction result in:

Request marked as FAILED
No silent data corruption
## 9. Test Strategy

The system includes:

Unit Tests
Validate business logic in isolation
Mock HCM and repositories
End-to-End Tests
Validate full request lifecycle
Simulate real scenarios:
Success
Insufficient balance
HCM errors
Timeouts
Mocked HCM
Configurable scenarios (SUCCESS, ERROR, TIMEOUT)
Enables deterministic testing
## 10. Alternatives Considered
### 10.1 Fully Synchronous (Chosen)
Simpler implementation
Immediate feedback to users
### 10.2 Event-Driven / Async (Not implemented)
More resilient (e.g., Kafka, queues)
Better for large scale
Out of scope for this implementation
## 11. Risks & Limitations
Local cache may become stale between syncs
No concurrency control (race conditions possible)
No idempotency handling
No authentication layer
## 12. Future Improvements
Introduce async processing (event-driven)
Add idempotency keys for requests
Implement distributed locking or optimistic concurrency
Add retry mechanisms for HCM failures
Introduce monitoring and alerting