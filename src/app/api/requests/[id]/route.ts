import { NextResponse } from 'next/server';
import { db, delay } from '@/lib/mockDb';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const p = await params;
  const body = await request.json();
  const { status } = body; // 'approved' | 'denied'

  await delay(600); // Simulate network latency

  const timeOffRequest = db.requests.find(r => r.id === p.id);
  
  if (!timeOffRequest) {
    return NextResponse.json({ error: 'Request not found' }, { status: 404 });
  }

  // 10% chance of failure
  if (Math.random() < 0.1) {
    return NextResponse.json({ error: 'HCM system unavailable' }, { status: 503 });
  }

  // If approved or denied, update status (since we already deducted balance on request)
  // Wait, if it's denied we should refund the balance.
  if (status === 'denied' && timeOffRequest.status === 'pending') {
    const balance = db.balances.find(
      b => b.employeeId === timeOffRequest.employeeId && b.locationId === timeOffRequest.locationId
    );
    if (balance) {
      balance.availableDays += timeOffRequest.requestedDays;
    }
  }

  timeOffRequest.status = status;

  return NextResponse.json(timeOffRequest);
}
