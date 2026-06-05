import { NextResponse } from 'next/server';
import { db, delay } from '@/lib/mockDb';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ employeeId: string; locationId: string }> }
) {
  const p = await params;
  await delay(300); // Simulate network latency
  
  // Randomly trigger a work anniversary bonus 10% of the time on read
  if (Math.random() < 0.1) {
    db.triggerAnniversaryBonus(p.employeeId, p.locationId);
  }

  const balance = db.balances.find(
    b => b.employeeId === p.employeeId && b.locationId === p.locationId
  );

  if (!balance) {
    return NextResponse.json({ error: 'Balance not found' }, { status: 404 });
  }

  return NextResponse.json(balance);
}
