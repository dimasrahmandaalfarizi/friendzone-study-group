export type StudyMode = 'ONLINE' | 'OFFLINE' | 'BOTH';

export interface LearningStyle {
  time: 'EARLY_BIRD' | 'NIGHT_OWL' | 'FLEXIBLE';
  place: 'LIBRARY' | 'CAFE' | 'HOME' | 'CAMPUS';
  method: 'POMODORO' | 'SPRINT' | 'DISCUSSION';
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  university: string;
  faculty?: string;
  major: string;
  semester: number;
  avatar_url?: string;
  bio?: string;
  study_mode: StudyMode;
  learning_style: LearningStyle;
  courses: string[];
  interests: string[];
  overall_rating: number;
  rating_count: number;
  created_at: string;
}

export interface CandidateCard extends User {
  match_score: number;
}

export interface Match {
  id: string;
  user_a_id: string;
  user_b_id: string;
  user_a?: User;
  user_b?: User;
  match_score: number;
  current_streak: number;
  last_streak_evaluated_at?: string;
  status: 'ACTIVE' | 'ARCHIVED';
  created_at: string;
}

export interface NoteBlock {
  id: string;
  type: 'heading' | 'paragraph' | 'checklist' | 'code';
  content: string;
  checked?: boolean;
}

export interface TaskNote {
  id: string;
  match_id: string;
  title: string;
  content: NoteBlock[];
  last_edited_by: string;
  updated_at: string;
}

export interface StudySchedule {
  id: string;
  match_id: string;
  created_by: string;
  title: string;
  scheduled_at: string;
  study_mode: StudyMode;
  location_details?: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
}

export interface GlobalChatMessage {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_avatar?: string;
  sender_university: string;
  message: string;
  created_at: string;
}

export interface SwipeResponse {
  is_match: boolean;
  match_id?: string;
  match_score?: number;
  match?: Match;
}

export interface LandingStats {
  total_students: number;
  total_universities: number;
  active_matches: number;
  total_evaluations: number;
  avg_rating: number;
  top_streak: number;
}

export interface FeaturedCandidate {
  id: string;
  full_name: string;
  university: string;
  major: string;
  study_mode: StudyMode;
  learning_style: LearningStyle;
  courses: string[];
  overall_rating: number;
  match_score: number;
}

export interface FeaturedWorkspaceTask {
  id: string;
  title: string;
  status: 'done' | 'progress' | 'todo';
  owner_label: string;
}

export interface FeaturedWorkspace {
  match_id: string;
  partner_title: string;
  session_meta: string;
  match_score: number;
  current_streak: number;
  note_snippet: string;
  tasks: FeaturedWorkspaceTask[];
}

export interface RecentChatPreview {
  sender_name: string;
  sender_university: string;
  message: string;
}

export interface LandingOverview {
  backend_status: 'online' | 'offline';
  runtime?: 'golang' | 'nextjs' | 'preview';
  storage_mode?: 'vercel_postgres' | 'memory_preview' | 'postgres';
  database_engine: string;
  sse_active: boolean;
  sse_clients: number;
  stats: LandingStats;
  featured_candidates: FeaturedCandidate[];
  featured_workspace?: FeaturedWorkspace;
  recent_chat?: RecentChatPreview;
}
