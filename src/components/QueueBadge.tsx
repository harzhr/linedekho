import React from 'react';
import { QueueLevel, FreshnessStatus } from '../types';
import { getQueueLevelDetails, getFreshnessDetails, calculateFreshness, formatTimeAgo } from '../services/queueEngine';

interface QueueBadgeProps {
  level: QueueLevel;
  size?: 'sm' | 'md' | 'lg';
  showBadgeTime?: boolean;
}

export const QueueBadge: React.FC<QueueBadgeProps> = ({ level, size = 'md', showBadgeTime = true }) => {
  const details = getQueueLevelDetails(level);

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 rounded-full font-semibold',
    md: 'text-sm px-3 py-1 rounded-full font-bold',
    lg: 'text-base px-4 py-1.5 rounded-full font-extrabold',
  }[size];

  return (
    <span
      className={`inline-flex items-center gap-1.5 border ${details.bgColor} ${details.borderColor} ${details.textColor} ${sizeClasses} shadow-xs`}
    >
      <span className={`w-2 h-2 rounded-full ${details.dotColor} animate-pulse`} />
      <span>{details.emoji}</span>
      <span>{details.label}</span>
      {showBadgeTime && <span className="opacity-75 font-normal">({details.badge})</span>}
    </span>
  );
};

interface FreshnessBadgeProps {
  isoDateString: string;
}

export const FreshnessBadge: React.FC<FreshnessBadgeProps> = ({ isoDateString }) => {
  const status: FreshnessStatus = calculateFreshness(isoDateString);
  const details = getFreshnessDetails(status);
  const timeAgo = formatTimeAgo(isoDateString);

  return (
    <span
      className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md font-medium ${details.bg} ${details.color}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${details.dot}`} />
      <span>Updated {timeAgo}</span>
      <span className="opacity-60">• {details.label}</span>
    </span>
  );
};
