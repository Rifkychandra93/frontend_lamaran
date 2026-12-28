interface CacheEntry<T = unknown> {
  data: T;
  updatedAt: number;
}

const DEFAULT_TTL_MS = 30_000;
const responseCache = new Map<string, CacheEntry>();
const inflightRequests = new Map<string, Promise<unknown>>();

function buildCacheKey(url: string, token?: string | null): string {
  const scope = token ? token.slice(-16) : "public";
  return `${scope}:${url}`;
}

export function getCachedData<T>(url: string, token?: string | null): T | null {
  const key = buildCacheKey(url, token);
  const entry = responseCache.get(key);
  if (!entry) return null;
  return entry.data as T;
}

export async function fetchWithCache<T>(
  url: string,
  options?: {
    token?: string | null;
    force?: boolean;
    ttlMs?: number;
  }
): Promise<T> {
  const token = options?.token;
  const force = options?.force ?? false;
  const ttlMs = options?.ttlMs ?? DEFAULT_TTL_MS;
  const key = buildCacheKey(url, token);

  const existing = responseCache.get(key);
  if (!force && existing && Date.now() - existing.updatedAt < ttlMs) {
    return existing.data as T;
  }

  const inflight = inflightRequests.get(key);
  if (inflight) {
    return inflight as Promise<T>;
  }

  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const requestPromise = (async () => {
    try {
      const response = await fetch(url, { headers });
      const result = await response.json();

      if (!response.ok) {
        const error = new Error(result.message || "Gagal mengambil data") as Error & {
          status?: number;
        };
        error.status = response.status;
        throw error;
      }

      responseCache.set(key, {
        data: result,
        updatedAt: Date.now(),
      });

      return result as T;
    } finally {
      inflightRequests.delete(key);
    }
  })();

  inflightRequests.set(key, requestPromise);
  return requestPromise;
}

export function prefetchWithCache(
  url: string,
  token?: string | null,
  ttlMs = DEFAULT_TTL_MS
): void {
  const key = buildCacheKey(url, token);
  const existing = responseCache.get(key);
  if (existing && Date.now() - existing.updatedAt < ttlMs) {
    return;
  }
  fetchWithCache(url, { token, ttlMs }).catch(() => {});
}

export function invalidateCache(urlPattern?: string): void {
  if (!urlPattern) {
    responseCache.clear();
    return;
  }

  for (const key of responseCache.keys()) {
    if (key.includes(urlPattern)) {
      responseCache.delete(key);
    }
  }
}

export function clearApiCache(): void {
  responseCache.clear();
  inflightRequests.clear();
}
