import { QueueLevel, FreshnessStatus, GoAdvisory } from '../types';

export function calculateQueueLevel(waitTimeMinutes: number): QueueLevel {
  const mins = isNaN(waitTimeMinutes) ? 0 : Math.max(0, waitTimeMinutes);
  if (mins <= 10) return 'very_low';
  if (mins <= 30) return 'moderate';
  if (mins <= 60) return 'high';
  return 'very_high';
}

export function getQueueLevelDetails(level: QueueLevel) {
  switch (level) {
    case 'very_low':
      return {
        label: 'Very Low',
        hindiLabel: 'Very Low Wait',
        color: 'bg-emerald-500',
        textColor: 'text-emerald-700',
        bgColor: 'bg-emerald-50',
        borderColor: 'border-emerald-200',
        dotColor: 'bg-emerald-500',
        emoji: '🟢',
        badge: '0–10 min',
      };
    case 'moderate':
      return {
        label: 'Moderate',
        hindiLabel: 'Moderate Wait',
        color: 'bg-amber-500',
        textColor: 'text-amber-700',
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-200',
        dotColor: 'bg-amber-500',
        emoji: '🟡',
        badge: '10–30 min',
      };
    case 'high':
      return {
        label: 'High',
        hindiLabel: 'Long Queue',
        color: 'bg-orange-500',
        textColor: 'text-orange-700',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-200',
        dotColor: 'bg-orange-500',
        emoji: '🟠',
        badge: '30–60 min',
      };
    case 'very_high':
      return {
        label: 'Very High',
        hindiLabel: 'Heavy Crowd / 1h+',
        color: 'bg-rose-600',
        textColor: 'text-rose-700',
        bgColor: 'bg-rose-50',
        borderColor: 'border-rose-200',
        dotColor: 'bg-rose-600',
        emoji: '🔴',
        badge: '60+ min',
      };
    default:
      return {
        label: 'Moderate',
        hindiLabel: 'Moderate Wait',
        color: 'bg-amber-500',
        textColor: 'text-amber-700',
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-200',
        dotColor: 'bg-amber-500',
        emoji: '🟡',
        badge: '10–30 min',
      };
  }
}

export function calculateFreshness(isoDateString?: string): FreshnessStatus {
  if (!isoDateString) return 'fresh';
  const timestamp = new Date(isoDateString).getTime();
  if (isNaN(timestamp)) return 'fresh';
  
  const diffMinutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
  if (diffMinutes <= 15) return 'fresh';
  if (diffMinutes <= 45) return 'aging';
  return 'stale';
}

export function getFreshnessDetails(status: FreshnessStatus) {
  switch (status) {
    case 'fresh':
      return { label: 'Fresh Report', color: 'text-emerald-600', bg: 'bg-emerald-100', dot: 'bg-emerald-500' };
    case 'aging':
      return { label: 'Aging Data', color: 'text-amber-600', bg: 'bg-amber-100', dot: 'bg-amber-500' };
    case 'stale':
      return { label: 'Stale Report', color: 'text-slate-500', bg: 'bg-slate-100', dot: 'bg-slate-400' };
  }
}

export function formatTimeAgo(isoDateString?: string): string {
  if (!isoDateString) return 'Just now';
  const timestamp = new Date(isoDateString).getTime();
  if (isNaN(timestamp)) return 'Just now';

  const diffMs = Date.now() - timestamp;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);

  if (diffSec < 30) return 'Just now';
  if (diffSec < 60) return `${diffSec} sec ago`;
  if (diffMin < 60) return `${diffMin} min ago`;
  if (diffHour < 24) return `${diffHour} hr ago`;
  return `${Math.floor(diffHour / 24)} days ago`;
}

export function calculateGoAdvisory(currentWait: number, averageWait: number): GoAdvisory {
  if (isNaN(averageWait) || averageWait <= 0) return 'maybe_wait';
  const cur = isNaN(currentWait) ? 0 : currentWait;
  const ratio = cur / averageWait;
  if (ratio <= 0.75) return 'go_now';
  if (ratio <= 1.25) return 'maybe_wait';
  return 'avoid_now';
}

export function getGoAdvisoryDetails(advisory: GoAdvisory) {
  switch (advisory) {
    case 'go_now':
      return {
        badge: '🟢 GO NOW',
        title: 'Great time to visit!',
        description: 'Current wait time is significantly lower than usual baseline.',
        color: 'bg-emerald-50 border-emerald-200 text-emerald-800',
        badgeColor: 'bg-emerald-600 text-white',
      };
    case 'maybe_wait':
      return {
        badge: '🟡 MAYBE WAIT',
        title: 'Moderate crowd expected',
        description: 'Queue is currently near typical expected daily average.',
        color: 'bg-amber-50 border-amber-200 text-amber-800',
        badgeColor: 'bg-amber-600 text-white',
      };
    case 'avoid_now':
      return {
        badge: '🔴 AVOID FOR NOW',
        title: 'Unusually heavy rush',
        description: 'Current queue wait time is substantially higher than normal.',
        color: 'bg-rose-50 border-rose-200 text-rose-800',
        badgeColor: 'bg-rose-600 text-white',
      };
    default:
      return {
        badge: '🟡 MAYBE WAIT',
        title: 'Moderate crowd expected',
        description: 'Queue is currently near typical expected daily average.',
        color: 'bg-amber-50 border-amber-200 text-amber-800',
        badgeColor: 'bg-amber-600 text-white',
      };
  }
}

// Distance calculation formula between coordinates in KM with NaN guards
export function calculateDistanceKm(lat1?: number, lon1?: number, lat2?: number, lon2?: number): number {
  if (lat1 === undefined || lon1 === undefined || lat2 === undefined || lon2 === undefined) return 0;
  if (isNaN(lat1) || isNaN(lon1) || isNaN(lat2) || isNaN(lon2)) return 0;

  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const res = Math.round(R * c * 10) / 10;
  return isNaN(res) ? 0 : res;
}
