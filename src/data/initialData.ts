import dispenserAfterImg from '../assets/images/leak_dispenser_after_1797089030021.jpg';
import dispenserBeforeImg from '../assets/images/leak_dispenser_before_1797089030051.jpg';
import terraceTankImg from '../assets/images/leak_terrace_tank_1797094113426.jpg';
import type {
  EcoChampion,
  FixtureLocation,
  ImpactStats,
  LeakTicket,
  NotificationLogEntry,
} from '../types';

export const SCHOOL_NAME = 'Universal High School, Ghatkopar';
export const DEFAULT_PLUMBER_NAME = 'Suresh Patil';
export const DEFAULT_PLUMBER_ROLE = 'UHS Default Plumber';
export const DEFAULT_PLUMBER_PHONE = '+91 98204 51290';
export const FALLBACK_VIDEO_POSTER = terraceTankImg;

export const INITIAL_FIXTURES: FixtureLocation[] = [
  {
    id: 'UHS-BW2-T3',
    name: "Boys' Washroom, Floor 2 – Tap 3",
    floor: 'Floor 2',
    wing: 'Main Academic Block',
    directions:
      'Take Staircase B to 2nd Floor, turn left past Class 9-B. Third basin pillar tap from entrance.',
    plumberPhone: DEFAULT_PLUMBER_PHONE,
    createdAt: '2026-06-15T08:00:00.000Z',
  },
  {
    id: 'UHS-MT-TANK',
    name: 'Main Terrace – Overhead Tank',
    floor: 'Terrace Level',
    wing: 'Roof Utility Deck',
    directions:
      'Use Service Staircase C to terrace access gate. Main overhead tank outlet flange valve #2.',
    plumberPhone: DEFAULT_PLUMBER_PHONE,
    createdAt: '2026-06-15T08:05:00.000Z',
  },
  {
    id: 'UHS-GW1-T2',
    name: "Girls' Washroom, Floor 1 – Tap 2",
    floor: 'Floor 1',
    wing: 'South Corridor',
    directions:
      '1st Floor south hallway near Staff Room. Second washbasin mixer tap on right wall.',
    plumberPhone: DEFAULT_PLUMBER_PHONE,
    createdAt: '2026-06-15T08:10:00.000Z',
  },
  {
    id: 'UHS-WD-F1',
    name: '1st Floor Corridor – Water Dispenser',
    floor: 'Floor 1',
    wing: 'Central Corridor',
    directions:
      'Directly opposite Auditorium staircase landing. Stainless steel chilled water dispenser.',
    plumberPhone: DEFAULT_PLUMBER_PHONE,
    createdAt: '2026-06-15T08:15:00.000Z',
  },
  {
    id: 'UHS-CHEM-S1',
    name: 'Chemistry Lab – Sink Tap 1',
    floor: 'Floor 2',
    wing: 'Science Wing',
    directions:
      'Chemistry Lab North Bench, Row 1 nearest the fume hood. Brass gooseneck lab tap.',
    plumberPhone: DEFAULT_PLUMBER_PHONE,
    createdAt: '2026-06-15T08:20:00.000Z',
  },
];

export const INITIAL_IMPACT_STATS: ImpactStats = {
  waterSavedLiters: 3450,
  costSavedInr: 2650,
  leaksFixed: 14,
  avgFixMinutes: 105, // 1h 45m
};

const now = Date.now();
const minsAgo = (m: number) => new Date(now - m * 60 * 1000).toISOString();

export const INITIAL_TICKETS: LeakTicket[] = [
  {
    id: 'DW-1042',
    fixtureId: 'UHS-MT-TANK',
    fixtureName: 'Main Terrace – Overhead Tank',
    fixtureWing: 'Roof Utility Deck · Terrace Level',
    reporterName: 'Aarav Mehta – 9th B',
    mediaType: 'video',
    beforeMediaPreview: terraceTankImg,
    isSampleVideoVerified: true,
    priority: 'critical',
    estimatedLossLph: 140,
    ecoPointsAwarded: 100,
    aiAssessment:
      'Video Flow Check: High discharge rate detected — Auto-escalated to Critical | ~140 L/hr loss',
    notes: 'Outlet flange collar leaking heavily across the terrace deck after morning pump cycle.',
    status: 'open',
    createdAt: minsAgo(34),
  },
  {
    id: 'DW-1039',
    fixtureId: 'UHS-WD-F1',
    fixtureName: '1st Floor Corridor – Water Dispenser',
    fixtureWing: 'Central Corridor · Floor 1',
    reporterName: 'Diya Nair – 10th A',
    mediaType: 'photo',
    beforeMediaPreview: dispenserBeforeImg,
    afterPhoto: dispenserAfterImg,
    priority: 'standard',
    estimatedLossLph: 18,
    ecoPointsAwarded: 50,
    aiAssessment: 'Photo Verified — Drip/minor leak | ~18 L/hr loss',
    notes: 'Steady dripping nozzle pooling water on the stainless steel drip tray after recess.',
    status: 'resolved',
    createdAt: minsAgo(245),
    resolvedAt: minsAgo(160),
    resolvedBy: DEFAULT_PLUMBER_NAME,
    fixDurationMinutes: 85,
    waterSavedOnFix: 144,
  },
];

export const INITIAL_CHAMPIONS: EcoChampion[] = [
  {
    id: 'champ-1',
    name: 'Aarav Mehta',
    classDiv: '9th B',
    points: 350,
    reportsCount: 4,
    lastActive: minsAgo(34),
  },
  {
    id: 'champ-2',
    name: 'Diya Nair',
    classDiv: '10th A',
    points: 300,
    reportsCount: 5,
    lastActive: minsAgo(160),
  },
  {
    id: 'champ-3',
    name: 'Rohan Kulkarni',
    classDiv: '8th C',
    points: 250,
    reportsCount: 3,
    lastActive: minsAgo(920),
  },
  {
    id: 'champ-4',
    name: 'Ananya Iyer',
    classDiv: '9th A',
    points: 200,
    reportsCount: 3,
    lastActive: minsAgo(1440),
  },
  {
    id: 'champ-5',
    name: 'Kabir Shah',
    classDiv: '10th B',
    points: 150,
    reportsCount: 2,
    lastActive: minsAgo(2200),
  },
  {
    id: 'champ-6',
    name: 'Meera Deshmukh',
    classDiv: '7th A',
    points: 100,
    reportsCount: 2,
    lastActive: minsAgo(3600),
  },
];

export const INITIAL_NOTIFICATIONS: NotificationLogEntry[] = [
  {
    id: 'notif-1',
    ticketId: 'DW-1042',
    fixtureId: 'UHS-MT-TANK',
    fixtureName: 'Main Terrace – Overhead Tank',
    channel: 'WhatsApp + SMS',
    recipient: `${DEFAULT_PLUMBER_NAME} (${DEFAULT_PLUMBER_ROLE})`,
    message:
      'CRITICAL LEAK (~140 L/hr): Main Terrace – Overhead Tank [UHS-MT-TANK]. Video-verified by Aarav Mehta – 9th B. Immediate valve shut-off required.',
    priority: 'critical',
    timestamp: minsAgo(34),
  },
  {
    id: 'notif-2',
    ticketId: 'DW-1039',
    fixtureId: 'UHS-WD-F1',
    fixtureName: '1st Floor Corridor – Water Dispenser',
    channel: 'Principal Alert',
    recipient: 'Principal Office · UHS Ghatkopar',
    message:
      'Repair verified with After-Repair Photo by Suresh Patil in 1h 25m. +144 L saved at 1st Floor Corridor – Water Dispenser.',
    priority: 'resolved',
    timestamp: minsAgo(160),
  },
  {
    id: 'notif-3',
    ticketId: 'DW-1039',
    fixtureId: 'UHS-WD-F1',
    fixtureName: '1st Floor Corridor – Water Dispenser',
    channel: 'WhatsApp + SMS',
    recipient: `${DEFAULT_PLUMBER_NAME} (${DEFAULT_PLUMBER_ROLE})`,
    message:
      'STANDARD DRIP (~18 L/hr): 1st Floor Corridor – Water Dispenser [UHS-WD-F1]. Photo reported by Diya Nair – 10th A.',
    priority: 'standard',
    timestamp: minsAgo(245),
  },
];
