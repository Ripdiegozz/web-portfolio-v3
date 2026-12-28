import type { Locale } from '../i18n/types';

/** Career start date: January 1, 2024 (SuperGIROS, Full Stack Developer - Trainee) */
export const CAREER_START_DATE = new Date('2024-01-01T00:00:00Z');

/** Verified baseline of merged PRs across the wazuh GitHub organization. */
export const WAZUH_MERGED_PRS_FALLBACK = 220;

/**
 * Floors a count down to the nearest milestone step (default 10):
 * e.g. 222 -> 220, 239 -> 230, 0 -> 0.
 */
export function floorToMilestone(count: number, step = 10): number {
  if (!Number.isFinite(count) || count <= 0 || step <= 0) {
    return 0;
  }
  return Math.floor(count / step) * step;
}

/**
 * Returns the floored Wazuh merged PR milestone number, never regressing below
 * the verified fallback baseline.
 */
export function getWazuhPrMilestone(count: number = WAZUH_MERGED_PRS_FALLBACK): number {
  return Math.max(WAZUH_MERGED_PRS_FALLBACK, floorToMilestone(count, 10));
}

/**
 * Formats the Wazuh merged PR milestone count:
 * - e.g. 222 -> '220+'
 */
export function formatWazuhPrCount(count: number = WAZUH_MERGED_PRS_FALLBACK): string {
  return `${getWazuhPrMilestone(count)}+`;
}

/**
 * Formats the Wazuh merged PR KPI value for the given locale:
 * - 'en': '220+ merged PRs'
 * - 'es': '+220 PRs fusionados'
 */
export function formatWazuhPrKpi(
  locale: Locale,
  count: number = WAZUH_MERGED_PRS_FALLBACK,
): string {
  const milestone = getWazuhPrMilestone(count);
  if (locale === 'es') {
    return `+${milestone} PRs fusionados`;
  }
  return `${milestone}+ merged PRs`;
}

/**
 * Calculates completed full years of professional experience from the career start date.
 */
export function getYearsOfExperience(referenceDate: Date = new Date()): number {
  if (referenceDate < CAREER_START_DATE) {
    return 0;
  }
  let years = referenceDate.getUTCFullYear() - CAREER_START_DATE.getUTCFullYear();
  const monthDiff = referenceDate.getUTCMonth() - CAREER_START_DATE.getUTCMonth();
  const dayDiff = referenceDate.getUTCDate() - CAREER_START_DATE.getUTCDate();

  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
    years -= 1;
  }
  return Math.max(1, years);
}

/**
 * Formats the experience snippet for sentences:
 * - 'en': '2+ years'
 * - 'es': 'más de 2 años'
 */
export function formatYearsOfExperience(
  locale: Locale,
  referenceDate: Date = new Date()
): string {
  const years = getYearsOfExperience(referenceDate);
  if (locale === 'es') {
    return `más de ${years} años`;
  }
  return `${years}+ years`;
}

/**
 * Formats the kicker pill text for the Hero section:
 * - 'en': 'Full-Stack Engineer · 2+ years in production'
 * - 'es': 'Ingeniero Full-Stack · Más de 2 años en producción'
 */
export function formatHeroKicker(
  locale: Locale,
  referenceDate: Date = new Date()
): string {
  const years = getYearsOfExperience(referenceDate);
  if (locale === 'es') {
    return `Ingeniero Full-Stack · Más de ${years} años en producción`;
  }
  return `Full-Stack Engineer · ${years}+ years in production`;
}
