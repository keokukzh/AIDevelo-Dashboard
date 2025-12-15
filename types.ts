export enum AgentLanguage {
  SWISS_GERMAN = 'Schweizerdeutsch',
  HIGH_GERMAN = 'Hochdeutsch',
  ENGLISH = 'English',
  FRENCH = 'Français'
}

export interface AgentConfig {
  name: string;
  businessName: string;
  industry: string;
  language: AgentLanguage;
  personaDescription: string;
}

export interface CallLog {
  id: string;
  caller: string;
  duration: string;
  status: 'completed' | 'missed' | 'voicemail';
  sentiment: 'positive' | 'neutral' | 'negative';
  timestamp: string;
  summary: string;
}

export interface DashboardStats {
  totalCalls: number;
  appointmentsBooked: number;
  avgDuration: string;
  missedCalls: number;
}