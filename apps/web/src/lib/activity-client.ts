import type { ActivityGrid } from '../server/app';

let cached: Promise<ActivityGrid | null> | null = null;

/**
 * Fetches `/api/activity/` once and shares the cached promise across all
 * callers (ContributionGrid + ExperienceDashboard) to avoid duplicate requests.
 * Resets the cache when the request fails or returns an invalid payload so
 * later attempts can retry.
 */
export function fetchActivityData(): Promise<ActivityGrid | null> {
  if (!cached) {
    cached = (async () => {
      try {
        const response = await fetch('/api/activity/');
        const body = (await response.json()) as { ok?: boolean; data?: ActivityGrid };
        if (body?.ok && body.data) {
          return body.data;
        }
        cached = null;
        return null;
      } catch {
        cached = null;
        return null;
      }
    })();
  }
  return cached;
}

export function resetActivityClientCache(): void {
  cached = null;
}
