import { ActionCardPayload, AgentTrace } from "../types";

type CacheRecord = {
  expiresAt: number;
  answer: string;
  actionCards: ActionCardPayload[];
  trace: AgentTrace;
};

const CACHE_TTL_MS = 60_000;
const responseCache = new Map<string, CacheRecord>();

export function buildCacheKey(studentId: string, prompt: string, simulateFallback: boolean): string {
  return `${studentId.toLowerCase()}::${simulateFallback ? "fb" : "norm"}::${prompt.trim().toLowerCase().replace(/\s+/g, " ")}`;
}

export function getCachedResponse(key: string): CacheRecord | null {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return entry;
}

export function setCachedResponse(
  key: string,
  payload: { answer: string; actionCards: ActionCardPayload[]; trace: AgentTrace }
): void {
  responseCache.set(key, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    ...payload
  });
}

export function clearResponseCache(): void {
  responseCache.clear();
}