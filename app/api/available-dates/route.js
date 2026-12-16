import { NextResponse } from 'next/server';
import { getNextAvailableDates } from '@/lib/availability';

export const dynamic = 'force-dynamic';

export function GET(request) {
  const raw = Number(new URL(request.url).searchParams.get('days'));
  const days = Number.isFinite(raw) && raw > 0 ? Math.min(Math.floor(raw), 30) : 7;
  return NextResponse.json({ dates: getNextAvailableDates(days) });
}
