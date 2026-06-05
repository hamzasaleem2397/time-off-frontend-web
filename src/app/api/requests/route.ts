import { NextResponse } from 'next/server';
import { db, delay } from '@/lib/mockDb';

export async function GET() {
  await delay(500);
  return NextResponse.json(db.requests);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { employeeId, locationId, requestedDays } = body;
  
  await delay(800); // Simulate network latency
  
  const balance = db.balances.find(
    b => b.employeeId === employeeId && b.locationId === locationId
  );

  if (!balance) {
    return NextResponse.json({ error: 'Invalid dimensions' }, { status: 400 });
  }

  // 10% chance of random explicit failure (e.g. HCM timeout/error)
  if (Math.random() < 0.1) {
    return NextResponse.json({ error: 'HCM system unavailable' }, { status: 503 });
  }

  // 10% chance of clear rejection due to some policy we don't know
  if (Math.random() < 0.1) {
    return NextResponse.json({ error: 'Request rejected by HCM policy' }, { status: 403 });
  }

  // Normal flow: Check balance
  if (balance.availableDays < requestedDays) {
    return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });
  }

  // Simulate silent failure: 15% chance it returns success but doesn't actually deduct
  const isSilentFailure = Math.random() < 0.15;
  
  if (!isSilentFailure) {
    balance.availableDays -= requestedDays;
  }

  const newRequest = {
    id: Math.random().toString(36).substring(7),
    employeeId,
    locationId,
    requestedDays,
    status: 'pending' as const,
    createdAt: Date.now()
  };
  
  db.requests.push(newRequest);

  return NextResponse.json(newRequest);
}
