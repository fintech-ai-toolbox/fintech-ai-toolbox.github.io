import { NextRequest, NextResponse } from "next/server";
import {
  computeSessionToken,
  isPassphraseRequired,
  STUDIO_AUTH_COOKIE,
  verifyPassphrase,
  verifySessionCookie,
} from "@/lib/studio-auth";

export async function GET(req: NextRequest) {
  const required = isPassphraseRequired();
  const cookieVal = req.cookies.get(STUDIO_AUTH_COOKIE)?.value;
  const authenticated = !required || verifySessionCookie(cookieVal);
  return NextResponse.json({ required, authenticated });
}

export async function POST(req: NextRequest) {
  if (!isPassphraseRequired()) {
    return NextResponse.json({ authenticated: true });
  }

  const { passphrase } = (await req.json()) as { passphrase?: string };
  if (!passphrase || !verifyPassphrase(passphrase)) {
    return NextResponse.json(
      { authenticated: false, error: "Invalid studio passphrase" },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ authenticated: true });
  res.cookies.set(STUDIO_AUTH_COOKIE, computeSessionToken(passphrase), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.delete(STUDIO_AUTH_COOKIE);
  return res;
}
