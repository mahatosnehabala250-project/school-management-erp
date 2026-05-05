import { NextResponse } from "next/server";
import { getUserFromRequest } from '@/lib/jwt';

export async function GET(request: Request) {
  const auth = getUserFromRequest(request);
  if (!auth) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

  return NextResponse.json({ message: "Hello, world!" });
}