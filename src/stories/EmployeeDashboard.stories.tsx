import type { Meta, StoryObj } from '@storybook/react';
import { http, HttpResponse, delay } from 'msw';
import { EmployeeDashboard } from '../components/EmployeeDashboard';

const meta = {
  title: 'Views/EmployeeDashboard',
  component: EmployeeDashboard,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof EmployeeDashboard>;

export default meta;
type Story = StoryObj<typeof meta>;

// --- Helper Data ---
const MOCK_BALANCE = { employeeId: 'emp_1', locationId: 'loc_sf', availableDays: 15 };
const MOCK_BALANCE_STALE = { employeeId: 'emp_1', locationId: 'loc_sf', availableDays: 10 };
const MOCK_BALANCE_REFRESHED = { employeeId: 'emp_1', locationId: 'loc_sf', availableDays: 20 };

// --- 1. Happy Path ---
export const Default: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('/api/balances/emp_1/loc_sf', () => HttpResponse.json(MOCK_BALANCE)),
        http.post('/api/requests', async () => {
          await delay(1000);
          return HttpResponse.json({ id: 'req_1', employeeId: 'emp_1', locationId: 'loc_sf', requestedDays: 2, status: 'pending' });
        }),
      ],
    },
  },
};

// --- 2. Loading State ---
export const Loading: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('/api/balances/emp_1/loc_sf', async () => {
          await delay('infinite');
          return HttpResponse.json(MOCK_BALANCE);
        }),
      ],
    },
  },
};

// --- 3. Error (Empty/No Balance) ---
export const BalanceNotFound: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('/api/balances/emp_1/loc_sf', () => HttpResponse.json({ error: 'Balance not found' }, { status: 404 })),
      ],
    },
  },
};

// --- 4. Stale Data & Refresh Mid-Session ---
export const BalanceRefreshedMidSession: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('/api/balances/emp_1/loc_sf', (() => {
          let reqCount = 0;
          return async () => {
            reqCount++;
            // Returns 10 initially, but jumps to 20 on subsequent polls (e.g. Anniversary bonus arrived)
            return HttpResponse.json(reqCount === 1 ? MOCK_BALANCE_STALE : MOCK_BALANCE_REFRESHED);
          };
        })()),
      ],
    },
  },
};

// --- 5. Optimistic Pending (Slow HCM) ---
export const OptimisticPendingSlowHCM: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('/api/balances/emp_1/loc_sf', () => HttpResponse.json(MOCK_BALANCE)),
        http.post('/api/requests', async () => {
          await delay(5000); // 5 seconds to show the pending state and the optimistic deduction clearly
          return HttpResponse.json({ id: 'req_2', status: 'pending' });
        }),
      ],
    },
  },
};

// --- 6. HCM Rejected (Explicit Error & Rollback) ---
export const HCMRejected: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('/api/balances/emp_1/loc_sf', () => HttpResponse.json(MOCK_BALANCE)),
        http.post('/api/requests', async () => {
          await delay(1000);
          return HttpResponse.json({ error: 'Request rejected by HCM policy' }, { status: 403 });
        }),
      ],
    },
  },
};

// --- 7. HCM Silently Wrong (Conflict/Late Rollback) ---
export const HCMSilentlyWrong: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('/api/balances/emp_1/loc_sf', () => HttpResponse.json(MOCK_BALANCE)), // It never actually deducts
        http.post('/api/requests', async () => {
          await delay(1000);
          // HCM returns success, but the balance query above will still return 15, causing a silent rollback/reconciliation
          return HttpResponse.json({ id: 'req_silent', status: 'pending' });
        }),
      ],
    },
  },
};
