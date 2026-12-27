import "server-only";
import { createHash, timingSafeEqual } from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const ALGORITHM = "HS256";
const COOKIE_NAME = "admin-session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 jours
const MIN_LENGTH = 12;

/**
 * Mot de passe admin, qui signe aussi les sessions. Sans valeur sûre, il n'y a
 * volontairement aucun repli : l'admin reste fermé.
 */
function getAdminToken(): string | null {
  const token = process.env.ADMIN_TOKEN;
  return token && token.length >= MIN_LENGTH ? token : null;
}

/** Comparaison à durée constante. */
function sameText(a: string, b: string) {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export function isAdminConfigured() {
  return getAdminToken() !== null;
}

export async function createSession(token: string) {
  const adminToken = getAdminToken();
  if (!adminToken || !sameText(token, adminToken)) {
    return false;
  }

  const jwt = await new SignJWT({ authenticated: true })
    .setProtectedHeader({ alg: ALGORITHM })
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + MAX_AGE)
    .sign(new TextEncoder().encode(adminToken));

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
  const adminToken = getAdminToken();
  if (!adminToken) return false;

  try {
    const cookieStore = await cookies();
    const session = cookieStore.get(COOKIE_NAME);

    if (!session?.value) {
      return false;
    }

    const { payload } = await jwtVerify(
      session.value,
      new TextEncoder().encode(adminToken),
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
