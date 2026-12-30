export type Severity = 'urgent' | 'attention';

export type IssueStatus = 'reported' | 'escalated' | 'in_progress' | 'fixed';

export type Language = 'en' | 'ta';

export type IssueCategory =
  | 'Pothole'
  | 'Broken Streetlight'
  | 'Overflowing Garbage'
  | 'Open Drain'
  | 'Water Leak'
  | 'Fallen Wire'
  | 'Other';

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory | string;
  severity: Severity;
  status: IssueStatus;
  photo_url: string;
  after_photo_url?: string | null;
  latitude: number;
  longitude: number;
  ward: string;
  address: string;
  complaint_draft: string;
  is_anonymous: boolean;
  reporter_name: string;
  upvotes_count: number;
  created_at: string;
  updated_at?: string;
}

export interface CivicBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  requirement: number;
}