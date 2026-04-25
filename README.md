# Time-Off Microservice
## 1. Overview

This service manages employee time-off requests and keeps balances in sync with an external HCM system, which is treated as the source of truth.

It supports:

- creating, approving, and rejecting time-off requests
- validating available balance
- syncing balances with HCM (real-time and batch)
## 2. How to Run the Project
### Install dependencies
```bash
npm install
```
### Run in development mode
```bash
npm run start:dev
```
## 3. Problem

Keeping time-off balances consistent between ReadyOn and an external HCM system is not straightforward.

Some of the challenges:

- the HCM is the source of truth, but other systems can also update balances
- balances can change independently (e.g. yearly refresh or work anniversary bonuses)
- external API calls can fail or behave inconsistently
- users still expect fast and reliable responses
## 4. Goals
- keep balances consistent between ReadyOn and HCM
- respond quickly to user actions
- handle external failures safely
- support both real-time validation and batch synchronization
## 5. Architecture

The system is structured in three layers:

- Controller → handles HTTP requests
- Service → contains business logic
- Infrastructure → database access and HCM integration

Main components:

- TimeOffService → core business rules
- TimeOffRepository → request persistence
- BalanceRepository → local balance cache
- HcmClient → wrapper around HCM communication
## 6. Design Decisions
### Local balance cache

A local EmployeeBalance table is used to avoid calling HCM on every request.

This improves performance, but introduces the risk of stale data.

To mitigate this:

- a batch sync endpoint keeps data aligned with HCM
- HCM is always checked before approving a request
### Validation strategy

Even if the local balance looks valid, the system still calls HCM before final approval.

This is necessary because HCM is the source of truth and may have been updated externally.

### Request lifecycle

A time-off request can be in one of the following states:

- PENDING → request created
- APPROVED → successfully validated in HCM
- REJECTED → insufficient balance
- FAILED → HCM error or unexpected failure
### Batch synchronization

POST /time-off/hcm/sync

This endpoint pulls all balances from HCM and updates the local cache.

It is mainly used to fix drift between systems (for example, annual balance updates or external adjustments).

## 7. API
### Time-Off
- POST /time-off/request → create request
- GET /time-off → list requests
- GET /time-off/:id → get request details
- POST /time-off/:id/approve → approve request
- POST /time-off/:id/reject → reject request
- POST /time-off/hcm/sync → sync balances with HCM
### HCM mock (testing only)
- GET /hcm/balances → view balances
- POST /hcm/set-balance → simulate balance changes
- POST /hcm/set-scenario → simulate failures or edge cases
## 8. Error Handling

The service handles the main failure cases explicitly:

- insufficient balance → 400
- HCM failure → 500
- resource not found → 404

If something fails during HCM interaction, the request is marked as FAILED.
No silent failures are allowed.

## 9. Testing Strategy

Tests focus on real scenarios, not just isolated functions.

### Unit tests
- business rules in isolation
- HCM and repository mocked
### End-to-end tests
- full request lifecycle
- approval and rejection flows
- HCM failures and timeouts
- batch sync correcting outdated data
### Mock HCM

A mock HCM is used with configurable scenarios like:

- success
- error
- timeout

This allows deterministic and repeatable tests.

## 10. Trade-offs
### Synchronous flow (chosen)

The system uses a synchronous flow for simplicity and faster user feedback.

### Async/event-driven (not implemented)

A queue-based approach would improve scalability and resilience, but was left out to keep the scope focused.

## 11. Risks and limitations
- local cache can become outdated between syncs
- no concurrency control yet (possible race conditions)
- no idempotency handling for requests
- no authentication layer

## 12. Future improvements
-  introduce async processing with events
- add idempotency keys for requests
- implement optimistic locking or distributed locks
- retry mechanism for HCM failures
- monitoring and observability