export type QueueLevel = 'very_low' | 'moderate' | 'high' | 'very_high';
export type FreshnessStatus = 'fresh' | 'aging' | 'stale';
export type CategoryId = 
  | 'temples' 
  | 'hospitals' 
  | 'government' 
  | 'banks' 
  | 'railway_bus' 
  | 'airports' 
  | 'ticket_counters' 
  | 'restaurants' 
  | 'markets' 
  | 'colleges' 
  | 'other';

export type QueueSize = 'small' | 'medium' | 'large' | 'extreme';

export type GoAdvisory = 'go_now' | 'maybe_wait' | 'avoid_now';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  hindiName: string;
  icon: string;
  color: string;
  description: string;
}

export interface Place {
  id: string;
  name: string;
  hindiName?: string;
  category: CategoryId;
  city: string;
  district: string;
  state: string;
  address: string;
  latitude: number;
  longitude: number;
  average_wait: number; // in minutes
  current_wait: number; // in minutes
  queue_level: QueueLevel;
  last_reported_at: string; // ISO String
  recent_reports_count: number;
  confidence_score: number; // percentage 0-100
  image_url?: string;
  description?: string;
  is_verified?: boolean;
  busy_hours: { hour: number; label: string; avgWait: number }[];
  should_go_now: GoAdvisory;
  spike_alert?: {
    is_active: boolean;
    reason: string;
    normal_range: string;
    current_wait: number;
  };
  today_stats: {
    avg_wait: number;
    min_wait: number;
    max_wait: number;
    reports: number;
    confirmations: number;
  };
}

export interface QueueReport {
  id: string;
  place_id: string;
  place_name: string;
  category: CategoryId;
  city: string;
  state: string;
  user_id: string;
  user_name: string;
  is_anonymous: boolean;
  wait_time: number; // in minutes
  wait_range: string;
  queue_level: QueueLevel;
  queue_size: QueueSize;
  service_type: string;
  photo_url?: string;
  reported_at: string; // ISO String
  confidence: number;
  confirmations_count: number;
  rejections_count: number;
  status: 'pending' | 'verified' | 'flagged' | 'removed';
  user_vote?: 'yes' | 'no';
}

export interface CityStats {
  id: string;
  name: string;
  hindiName?: string;
  state: string;
  live_reports_today: number;
  places_tracked: number;
  avg_wait: number;
  queue_index: number; // 0-100
  most_queued_place: string;
}

export interface StateStats {
  id: string;
  name: string;
  code: string;
  reports_today: number;
  places_tracked: number;
  avg_wait: number;
  most_crowded_city: string;
  most_crowded_category: string;
  queue_index: number; // 0-100
}

export interface UserProfile {
  id: string;
  name: string;
  city: string;
  reports_submitted: number;
  reports_confirmed: number;
  helpful_reports: number;
  contribution_score: number;
  badges: string[];
  joined_date: string;
}

export interface SavedPlace {
  id: string;
  place_id: string;
  label: 'Home' | 'Office' | 'College' | 'Temple' | 'Hospital' | 'Custom';
  added_at: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'queue_drop' | 'queue_spike' | 'confirmation' | 'system';
  place_id?: string;
  read: boolean;
}
