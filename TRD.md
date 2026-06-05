# Technical Requirement Document (TRD)
**Project:** ExampleHR Time-Off Frontend

## 1. Executive Summary
ExampleHR requires a frontend module for employees to request time off and managers to approve them. The critical challenge is that the underlying employment data is owned by an external Human Capital Management (HCM) system. This TRD outlines the strategy for building a responsive, trustworthy UI that gracefully handles the eventual consistency and occasional unreliability of the external HCM system.

## 2. Technical Stack
- **Framework:** Next.js (App Router)
- **State Management:** Zustand
- **Data Fetching & Cache Management:** TanStack Query (React Query)
- **Styling:** CSS Modules / Vanilla CSS with Premium UI guidelines (Glassmorphism, Micro-animations)
- **Testing & Edge Cases:** Storybook + MSW (Mock Service Worker), Vitest

## 3. Core Challenges & Strategies

### 3.1. Reconciling Background Refresh with In-Flight User Actions
**Context:** Balances can update unexpectedly (e.g., automated work-anniversary bonuses) while a user is actively looking at the page or attempting to submit a request.
**Strategy:**
- The frontend will utilize short-polling on the `useBalance` query via TanStack Query (`refetchInterval`). 
- When an action (mutation) is initiated, background refetches for that specific query key are temporarily paused using `queryClient.cancelQueries()`.
- Once the action completes (either success or failure), the query cache is forcefully invalidated, syncing the UI with the latest accurate data from the HCM.

### 3.2. Optimistic Updates vs Pessimistic Updates
**Context:** The UI must feel instant to employees. However, HCM systems are often slow or prone to failure.
**Strategy:** 
- We will aggressively use **Optimistic Updates**. Time-off requests have low severity if rolled back, making instant UI feedback the superior UX choice.
- **Rollback Mechanism:** Before mutating, we snapshot the current balance. We then deduct the days optimistically from the UI cache. If the HCM mock returns a 4xx or 5xx error, we catch it in the `onError` handler and immediately restore the balance from the snapshot, surfacing a Toast notification to the user.

### 3.3. Cache Invalidation Strategy
**Context:** We need to keep data fresh without over-fetching expensive batch endpoints.
**Strategy:**
- **Per-cell invalidation:** Actions that affect a single employee/location dimension (like submitting a request or approving one) will strictly invalidate the `['balance', employeeId, locationId]` key.
- **Batch invalidation:** A batch fetch is only performed on full page loads or initial hydration for the Manager Dashboard to provide necessary context across all employees.

### 3.4. Handling Silent Failures and Contradictions
**Context:** The HCM might return a success response, but fail to actually deduct the balance (a silent failure).
**Strategy:**
- A "success" response from a mutation is inherently untrusted. 
- In the `onSettled` callback of the mutation (which fires regardless of success or error), we always trigger a fresh fetch from the authoritative real-time balance endpoint.
- If the new fetch shows the balance hasn't actually decreased, the UI will seamlessly and automatically reconcile with the source of truth, effectively "rolling back" the optimistic update without needing explicit conflict-resolution code.

## 4. Component Architecture
To map the concerns cleanly to the component tree:
- **Global Context:** Zustand will store active personas and ephemeral toast notifications.
- **Async Cache Context:** The `QueryClientProvider` sits at the root, wrapping all page components.
- **Leaves (BalanceCard, RequestForm):** Are entirely decoupled from global state where possible, subscribing directly to specific TanStack Query keys. This prevents unnecessary re-renders across the dashboard when a single balance updates.

## 5. Test Suite & Quality Assurance
Traditional end-to-end testing against flaky external APIs can lead to false negatives. Our testing strategy centers around isolated edge-case simulation.
- **Storybook with MSW (Mock Service Worker):** We will mock network requests at the Storybook level. This allows us to visually verify and document complex interaction states (e.g., "Optimistic Pending", "Stale Data Refresh", "Silent Failure Revert") without relying on a real backend.
- **Mock HCM Route Handlers:** The local Next.js API routes will be programmed with intentional unreliability (e.g., 10% explicit failure rate, 15% silent failure rate) to guarantee the frontend's defensive mechanisms are constantly exercised during development.

## 6. Architectural Decisions
- **Client-Side Rendering (CSR) vs Server-Side Rendering (SSR) for Dashboard:** Given that time-off balances are highly dynamic and user-specific, the dashboard heavily relies on CSR via TanStack Query. SSR is used for initial shell generation, but the interactive state is delegated to the client to ensure instant feedback and avoid server-side caching of stale balance data.
- **Mock Service Worker (MSW) for Edge Cases:** Instead of injecting failure scenarios deep into the React components or polluting the production codebase with mock flags, MSW intercepts requests at the network level. This ensures the components remain pristine and unaware they are being tested against simulated chaos.
- **Zustand over React Context:** Zustand was chosen for global UI state (like active personas and toasts) to avoid unnecessary re-renders across the component tree that commonly occur with React Context when state updates frequently.

## 7. Security Considerations
- **Source of Truth Validation:** The frontend never assumes its calculated balance is authoritative. Even if the UI optimistically permits a request, the HCM is the final arbiter. The backend mock enforces validation checks (e.g., preventing negative balances).
- **Rate Limiting & Defensive Polling:** The short-polling mechanism (`refetchInterval: 5000`) must be carefully tuned in production. Aggressive polling can lead to accidental Denial of Service (DoS) against the HCM. In a real-world scenario, this should be paired with HTTP 429 (Too Many Requests) handling and exponential backoff strategies.
- **Input Sanitization:** All user inputs (such as the number of days requested) are cast to strictly typed numbers and validated both on the client and the mock server before processing to prevent injection or unexpected behavior.
- **Cross-Site Request Forgery (CSRF):** While the mock implementation does not actively handle sessions, a production implementation would require CSRF tokens on all mutating endpoints (`/api/requests`) to ensure actions are explicitly authorized by the active employee session.
