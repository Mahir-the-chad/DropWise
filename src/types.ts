export type UserRole = 'student' | 'plumber' | 'principal';

export type StudentTab = 'home' | 'leaderboard';
export type PlumberTab = 'queue' | 'completed';
export type PrincipalTab = 'overview' | 'alerts';
export type AppTab = StudentTab | PlumberTab | PrincipalTab;

export type LeakPriority = 'critical' | 'standard';
export type TicketStatus = 'open' | 'resolved';
export type MediaKind = 'photo' | 'video';

export interface FixtureLocation {
  id: string;
  name: string;
  floor: string;
  wing: string;
  directions: string;
  plumberPhone: string;
  createdAt: string;
}

export interface LeakTicket {
  id: string;
  fixtureId: string;
  fixtureName: string;
  fixtureWing: string;
  reporterName: string;
  mediaType: MediaKind;
  /** Compressed JPEG data URL or bundled asset path for instant reliable display */
  beforeMediaPreview: string;
  /** Session-only ObjectURL for uploaded video playback (never persisted to localStorage) */
  videoObjectUrl?: string;
  /** True for pre-loaded sample video-verified ticket */
  isSampleVideoVerified?: boolean;
  priority: LeakPriority;
  estimatedLossLph: number;
  ecoPointsAwarded: number;
  aiAssessment: string;
  notes?: string;
  status: TicketStatus;
  createdAt: string;
  resolvedAt?: string;
  afterPhoto?: string;
  resolvedBy?: string;
  fixDurationMinutes?: number;
  waterSavedOnFix?: number;
}

export interface NotificationLogEntry {
  id: string;
  ticketId: string;
  fixtureId: string;
  fixtureName: string;
  channel: 'WhatsApp + SMS' | 'Principal Alert';
  recipient: string;
  message: string;
  priority: LeakPriority | 'resolved';
  timestamp: string;
}

export interface EcoChampion {
  id: string;
  name: string;
  classDiv: string;
  points: number;
  reportsCount: number;
  lastActive: string;
}

export interface ImpactStats {
  waterSavedLiters: number;
  costSavedInr: number;
  leaksFixed: number;
  avgFixMinutes: number;
}

export interface PushBannerMessage {
  id: string;
  title: string;
  body: string;
  tone: 'info' | 'critical' | 'success';
}
