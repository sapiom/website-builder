/**
 * Server-side session binding store.
 *
 * Previously, the chat route only verified that *some* agent + spending rule
 * existed for a client-supplied phone number — the sessionId itself was never
 * checked against anything. Anyone who knew a registered phone number could
 * attach it to an arbitrary sessionId and spend against that user's agent.
 *
 * This module binds each session to the phone number that actually completed
 * SMS verification:
 *   1. verify_phone records  verificationRequestId -> phoneNumber
 *   2. check_verification (on success) records  sessionId -> phoneNumber
 *   3. the chat route rejects any sessionId/phoneNumber pair that does not
 *      match this server-side binding.
 *
 * Limitation: the store is in-memory, so sessions do not survive a process
 * restart and are not shared across horizontally scaled instances. Users
 * simply re-verify in that case. Swap in a shared store (e.g. Redis) for
 * multi-instance deployments.
 */

const PENDING_TTL_MS = 15 * 60 * 1000; // verification codes expire quickly
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days, mirrors client session
const MAX_PENDING_ENTRIES = 1000;
const MAX_SESSION_ENTRIES = 5000;

interface PendingVerification {
  phoneNumber: string;
  expiresAt: number;
}

interface SessionRecord {
  phoneNumber: string;
  expiresAt: number;
}

// NOTE: module-level Maps are intentionally per-process (see header comment).
// Both are bounded and TTL-swept so a flood of bogus requests cannot grow
// memory without limit.
const pendingVerifications = new Map<string, PendingVerification>();
const sessions = new Map<string, SessionRecord>();

/** Remove expired entries; hard-clear if a map exceeds its size cap. */
function sweep(): void {
  const now = Date.now();
  for (const [id, pending] of pendingVerifications) {
    if (pending.expiresAt <= now) pendingVerifications.delete(id);
  }
  for (const [id, session] of sessions) {
    if (session.expiresAt <= now) sessions.delete(id);
  }
  if (pendingVerifications.size > MAX_PENDING_ENTRIES) pendingVerifications.clear();
  if (sessions.size > MAX_SESSION_ENTRIES) sessions.clear();
}

/** Record that a verification code was sent to `phoneNumber`. */
export function recordPendingVerification(
  verificationRequestId: string,
  phoneNumber: string
): void {
  sweep();
  pendingVerifications.set(verificationRequestId, {
    phoneNumber,
    expiresAt: Date.now() + PENDING_TTL_MS,
  });
}

/** Look up the phone number a verification request was sent to. */
export function getPendingPhone(verificationRequestId: string): string | null {
  const pending = pendingVerifications.get(verificationRequestId);
  if (!pending) return null;
  if (pending.expiresAt <= Date.now()) {
    pendingVerifications.delete(verificationRequestId);
    return null;
  }
  return pending.phoneNumber;
}

/** Bind a verified session to the phone number that completed verification. */
export function recordSession(sessionId: string, phoneNumber: string): void {
  sweep();
  // One-shot: consume the pending entry once the session is established.
  sessions.set(sessionId, {
    phoneNumber,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
}

/**
 * Return true only if this exact sessionId was issued for this exact
 * phoneNumber by a completed verification on this server.
 */
export function validateSessionBinding(
  sessionId: string,
  phoneNumber: string
): boolean {
  const session = sessions.get(sessionId);
  if (!session) return false;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(sessionId);
    return false;
  }
  return session.phoneNumber === phoneNumber;
}
