import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const SECRET_KEY = process.env.ADMIN_TOKEN || process.env.JWT_SECRET || "change-me-in-production";
const ALGORITHM = "HS256";
const COOKIE_NAME = "admin-session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 jours

export async function createSession(token: string) {
  const adminToken = process.env.ADMIN_TOKEN;
  if (!adminToken || token !== adminToken) {
    return false;
  }

  const jwt = await new SignJWT({ authenticated: true })
    .setProtectedHeader({ alg: ALGORITHM })
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + MAX_AGE)
    .sign(new TextEncoder().encode(SECRET_KEY));

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, jwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: MAX_AGE,
    path: "/",
  });

  return true;
}

export async function verifySession(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get(COOKIE_NAME);

    if (!session?.value) {
      return false;
    }

    const { payload } = await jwtVerify(
      session.value,
      new TextEncoder().encode(SECRET_KEY),
      { algorithms: [ALGORITHM] }
    );

    return payload.authenticated === true;
  } catch {
    return false;
  }
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function requireAuth() {
  const isAuthenticated = await verifySession();
  if (!isAuthenticated) {
    throw new Error("Unauthorized");
  }
}
