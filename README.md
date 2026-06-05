# Live App Link
https://time-off-frontend-web.vercel.app/


# ExampleHR Time-Off Frontend

A frontend application built for ExampleHR to manage employee time-off requests. The application seamlessly reconciles optimistic UI updates with an asynchronous, occasionally unreliable Human Capital Management (HCM) backend using a robust data-fetching and state management layer.

## Architecture

- **Framework:** Next.js (App Router)
- **State Management:** Zustand (for global UI state like Toasts and active Persona)
- **Data Fetching:** TanStack Query (React Query)
- **Package Manager:** `pnpm`
- **Testing & Sandbox:** Storybook with MSW (Mock Service Worker)

For a detailed breakdown of the technical decisions and cache invalidation strategies, please read the [Technical Requirement Document (TRD.md)](./TRD.md).

## Getting Started

First, ensure you have `pnpm` installed. Then install the project dependencies:

```bash
pnpm install
```

### Running the Application

To run the Next.js development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the Employee and Manager dashboards. The app will interact with local mock API routes that simulate HCM behavior.

### Running the Storybook Sandbox

We use Storybook heavily to document and visually verify complex edge cases (e.g., optimistic pending states, silent failures, and background data refreshes) without relying on the real backend.

To launch the Storybook sandbox:

```bash
pnpm storybook
```

Open [http://localhost:6006](http://localhost:6006) with your browser. Navigate to the **Views > EmployeeDashboard** section to interact with the various mocked edge cases driven by MSW.
