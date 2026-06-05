import { NextResponse } from 'next/server';
import { db, delay } from '@/lib/mockDb';

export async function GET() {
  await delay(800); // Simulate network latency
  
  // Return the full corpus of balances
  return NextResponse.json(db.balances);
}
