import crypto from "node:crypto";

export const STUDIO_AUTH_COOKIE = "gitpress_studio_session";

export function isPassphraseRequired(): boolean {
  return Boolean(process.env.GITPRESS_STUDIO_PASSPHRASE?.trim());
}

export function computeSessionToken(passphrase: string): string {
  return crypto
    .createHmac("sha256", "gitpress-studio-session-v1")
    .update(passphrase.trim())
    .digest("hex");
}

export function verifyPassphrase(candidate: string): boolean {
  const configured = process.env.GITPRESS_STUDIO_PASSPHRASE?.trim();
  if (!configured) return true;
  const expected = Buffer.from(computeSessionToken(configured), "hex");
  const actual = Buffer.from(computeSessionToken(candidate), "hex");
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function verifySessionCookie(cookieValue?: string): boolean {
  const configured = process.env.GITPRESS_STUDIO_PASSPHRASE?.trim();
  if (!configured) return true;
  if (!cookieValue) return false;
  const expected = Buffer.from(computeSessionToken(configured), "utf8");
  const actual = Buffer.from(cookieValue, "utf8");
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}
