import type { StoredSession, StoredSite } from "@/types";

const SESSION_KEY = "sapiom_session";
const SITES_KEY = "sapiom_sites";

// ── Session helpers ──

export function getSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as StoredSession) : null;
  } catch {
    return null;
  }
}

export function setSession(session: StoredSession): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // storage full or disabled — fail silently
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // fail silently
  }
}

// ── Sites helpers ──

export function getSites(): StoredSite[] {
  try {
    const raw = localStorage.getItem(SITES_KEY);
    return raw ? (JSON.parse(raw) as StoredSite[]) : [];
  } catch {
    return [];
  }
}

export function addSite(site: StoredSite): void {
  try {
    const sites = getSites();
    sites.push(site);
    localStorage.setItem(SITES_KEY, JSON.stringify(sites));
  } catch {
    // storage full or disabled — fail silently
  }
}

export function removeSite(id: string): void {
  try {
    const sites = getSites().filter((s) => s.id !== id);
    localStorage.setItem(SITES_KEY, JSON.stringify(sites));
  } catch {
    // fail silently
  }
}
