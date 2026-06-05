export type Balance = {
  employeeId: string;
  locationId: string;
  availableDays: number;
};

export type TimeOffRequest = {
  id: string;
  employeeId: string;
  locationId: string;
  requestedDays: number;
  status: 'pending' | 'approved' | 'denied';
  createdAt: number;
};

class MockDatabase {
  balances: Balance[] = [
    { employeeId: 'emp_1', locationId: 'loc_sf', availableDays: 15 },
    { employeeId: 'emp_1', locationId: 'loc_ny', availableDays: 5 },
    { employeeId: 'emp_2', locationId: 'loc_sf', availableDays: 20 },
  ];
  
  requests: TimeOffRequest[] = [];

  // Simulate an anniversary bonus adding 5 days randomly
  triggerAnniversaryBonus(employeeId: string, locationId: string) {
    const balance = this.balances.find(
      b => b.employeeId === employeeId && b.locationId === locationId
    );
    if (balance) {
      balance.availableDays += 5;
    }
  }
}

// Ensure the db is a singleton in development
const globalForDb = global as unknown as { db: MockDatabase };
export const db = globalForDb.db || new MockDatabase();
if (process.env.NODE_ENV !== 'production') globalForDb.db = db;

// Helper to simulate network latency
export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
