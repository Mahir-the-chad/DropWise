import {useCallback, useEffect, useRef, useState} from 'react';
import {
  DEFAULT_PLUMBER_NAME,
  DEFAULT_PLUMBER_PHONE,
  DEFAULT_PLUMBER_ROLE,
  INITIAL_CHAMPIONS,
  INITIAL_FIXTURES,
  INITIAL_IMPACT_STATS,
  INITIAL_NOTIFICATIONS,
  INITIAL_TICKETS,
} from '../data/initialData';
import type {
  EcoChampion,
  FixtureLocation,
  ImpactStats,
  LeakTicket,
  MediaKind,
  NotificationLogEntry,
  PushBannerMessage,
} from '../types';

const STORAGE_KEY = 'dropwise_uhs_pilot_v2';

interface PersistedState {
  fixtures: FixtureLocation[];
  tickets: LeakTicket[];
  champions: EcoChampion[];
  notifications: NotificationLogEntry[];
  impact: ImpactStats;
}

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        fixtures: INITIAL_FIXTURES,
        tickets: INITIAL_TICKETS,
        champions: INITIAL_CHAMPIONS,
        notifications: INITIAL_NOTIFICATIONS,
        impact: INITIAL_IMPACT_STATS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      fixtures: Array.isArray(parsed.fixtures) && parsed.fixtures.length > 0 ? parsed.fixtures : INITIAL_FIXTURES,
      tickets: Array.isArray(parsed.tickets) ? parsed.tickets : INITIAL_TICKETS,
      champions: Array.isArray(parsed.champions) ? parsed.champions : INITIAL_CHAMPIONS,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : INITIAL_NOTIFICATIONS,
      impact: parsed.impact ?? INITIAL_IMPACT_STATS,
    };
  } catch {
    return {
      fixtures: INITIAL_FIXTURES,
      tickets: INITIAL_TICKETS,
      champions: INITIAL_CHAMPIONS,
      notifications: INITIAL_NOTIFICATIONS,
      impact: INITIAL_IMPACT_STATS,
    };
  }
}

export interface SubmitLeakPayload {
  fixture: FixtureLocation;
  reporterName: string;
  mediaType: MediaKind;
  beforeMediaPreview: string;
  videoObjectUrl?: string;
  notes?: string;
}

export interface ResolveLeakPayload {
  ticketId: string;
  afterPhoto: string;
}

export interface AddFixturePayload {
  id: string;
  name: string;
  floor: string;
  wing: string;
  directions: string;
}

export function useDropWiseStore() {
  const [state, setState] = useState<PersistedState>(loadState);
  const [banner, setBanner] = useState<PushBannerMessage | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  // Keep video ObjectURLs strictly in memory (never serialized to localStorage)
  const videoUrlsRef = useRef<Map<string, string>>(new Map());

  const showBanner = useCallback((msg: Omit<PushBannerMessage, 'id'>) => {
    if (bannerTimerRef.current) {
      window.clearTimeout(bannerTimerRef.current);
    }
    const id = `banner-${Date.now()}`;
    setBanner({...msg, id});
    bannerTimerRef.current = window.setTimeout(() => {
      setBanner((prev) => (prev?.id === id ? null : prev));
    }, 5800);
  }, []);

  const dismissBanner = useCallback(() => {
    if (bannerTimerRef.current) {
      window.clearTimeout(bannerTimerRef.current);
    }
    setBanner(null);
  }, []);

  // Persist lightweight state to localStorage (stripping volatile videoObjectUrl)
  useEffect(() => {
    try {
      const serializable: PersistedState = {
        ...state,
        tickets: state.tickets.map(({videoObjectUrl: _omit, ...rest}) => rest),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Handle localStorage quota gracefully by trimming oldest resolved photo thumbnails if ever needed
      try {
        const trimmed: PersistedState = {
          ...state,
          tickets: state.tickets.slice(0, 15).map(({videoObjectUrl: _omit, ...rest}) => rest),
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      } catch {
        // Stay operational in memory
      }
    }
  }, [state]);

  const submitLeakReport = useCallback(
    (payload: SubmitLeakPayload) => {
      const isVideo = payload.mediaType === 'video';
      const priority = isVideo ? 'critical' : 'standard';
      const estimatedLossLph = isVideo ? 140 : 18;
      const ecoPointsAwarded = isVideo ? 100 : 50;
      const aiAssessment = isVideo
        ? 'Video Flow Check: High discharge rate detected — Auto-escalated to Critical | ~140 L/hr loss'
        : 'Photo Verified — Drip/minor leak | ~18 L/hr loss';

      const ticketNumber = 1043 + Math.floor(Math.random() * 890);
      const ticketId = `DW-${ticketNumber}`;
      const timestamp = new Date().toISOString();

      if (payload.videoObjectUrl) {
        videoUrlsRef.current.set(ticketId, payload.videoObjectUrl);
      }

      const newTicket: LeakTicket = {
        id: ticketId,
        fixtureId: payload.fixture.id,
        fixtureName: payload.fixture.name,
        fixtureWing: `${payload.fixture.wing} · ${payload.fixture.floor}`,
        reporterName: payload.reporterName.trim(),
        mediaType: payload.mediaType,
        beforeMediaPreview: payload.beforeMediaPreview,
        videoObjectUrl: payload.videoObjectUrl,
        priority,
        estimatedLossLph,
        ecoPointsAwarded,
        aiAssessment,
        notes: payload.notes?.trim() || undefined,
        status: 'open',
        createdAt: timestamp,
      };

      const plumberNotif: NotificationLogEntry = {
        id: `notif-${Date.now()}-p`,
        ticketId,
        fixtureId: payload.fixture.id,
        fixtureName: payload.fixture.name,
        channel: 'WhatsApp + SMS',
        recipient: `${DEFAULT_PLUMBER_NAME} (${DEFAULT_PLUMBER_ROLE})`,
        message: `${
          isVideo ? 'CRITICAL LEAK (~140 L/hr)' : 'STANDARD DRIP (~18 L/hr)'
        }: ${payload.fixture.name} [${payload.fixture.id}]. ${
          isVideo ? 'Video-verified' : 'Photo-verified'
        } by ${payload.reporterName.trim()}.`,
        priority,
        timestamp,
      };

      const principalNotif: NotificationLogEntry = {
        id: `notif-${Date.now()}-a`,
        ticketId,
        fixtureId: payload.fixture.id,
        fixtureName: payload.fixture.name,
        channel: 'Principal Alert',
        recipient: 'Principal Office · UHS Ghatkopar',
        message: `New ${priority.toUpperCase()} ticket ${ticketId} logged at ${payload.fixture.name}. Dispatched to ${DEFAULT_PLUMBER_NAME}.`,
        priority,
        timestamp,
      };

      // Parse "Name – Class" or fallback
      const rawReporter = payload.reporterName.trim();
      const splitMatch = rawReporter.split(/\s*[–—-]\s*/);
      const studentName = splitMatch[0]?.trim() || rawReporter;
      const studentClass = splitMatch[1]?.trim() || 'UHS Campus';

      setState((prev) => {
        const existingIdx = prev.champions.findIndex(
          (c) => c.name.toLowerCase() === studentName.toLowerCase()
        );
        let updatedChampions: EcoChampion[];
        if (existingIdx >= 0) {
          updatedChampions = prev.champions.map((c, idx) =>
            idx === existingIdx
              ? {
                  ...c,
                  points: c.points + ecoPointsAwarded,
                  reportsCount: c.reportsCount + 1,
                  lastActive: timestamp,
                }
              : c
          );
        } else {
          updatedChampions = [
            ...prev.champions,
            {
              id: `champ-${Date.now()}`,
              name: studentName,
              classDiv: studentClass,
              points: ecoPointsAwarded,
              reportsCount: 1,
              lastActive: timestamp,
            },
          ];
        }
        updatedChampions.sort((a, b) => b.points - a.points);

        return {
          ...prev,
          tickets: [newTicket, ...prev.tickets],
          notifications: [plumberNotif, principalNotif, ...prev.notifications],
          champions: updatedChampions,
        };
      });

      showBanner({
        title: `Report ${ticketId} Submitted · +${ecoPointsAwarded} Eco-Points`,
        body: `Instant WhatsApp & SMS alert sent to ${DEFAULT_PLUMBER_NAME} (${DEFAULT_PLUMBER_ROLE}) + Principal notified`,
        tone: isVideo ? 'critical' : 'info',
      });

      return newTicket;
    },
    [showBanner]
  );

  const resolveLeakTicket = useCallback(
    (payload: ResolveLeakPayload) => {
      const nowIso = new Date().toISOString();

      setState((prev) => {
        const target = prev.tickets.find((t) => t.id === payload.ticketId);
        if (!target || target.status === 'resolved') return prev;

        const elapsedMins = Math.max(
          8,
          Math.round((Date.now() - new Date(target.createdAt).getTime()) / 60000)
        );
        // Prevented water waste estimate for pilot: critical saves ~4h gush (560 L), standard saves ~8h drip (144 L)
        const preventedLiters = target.priority === 'critical' ? 560 : 144;
        const preventedCostInr = Math.round(preventedLiters * 0.77);

        const nextFixedCount = prev.impact.leaksFixed + 1;
        const nextAvgMinutes = Math.round(
          (prev.impact.avgFixMinutes * prev.impact.leaksFixed + elapsedMins) / nextFixedCount
        );

        const resolvedTicket: LeakTicket = {
          ...target,
          status: 'resolved',
          resolvedAt: nowIso,
          afterPhoto: payload.afterPhoto,
          resolvedBy: DEFAULT_PLUMBER_NAME,
          fixDurationMinutes: elapsedMins,
          waterSavedOnFix: preventedLiters,
        };

        const principalNotif: NotificationLogEntry = {
          id: `notif-${Date.now()}-fix`,
          ticketId: target.id,
          fixtureId: target.fixtureId,
          fixtureName: target.fixtureName,
          channel: 'Principal Alert',
          recipient: 'Principal Office · UHS Ghatkopar',
          message: `Ticket ${target.id} fixed by ${DEFAULT_PLUMBER_NAME} with After-Repair Photo. +${preventedLiters.toLocaleString('en-IN')} L added to UHS Water Saved.`,
          priority: 'resolved',
          timestamp: nowIso,
        };

        return {
          ...prev,
          tickets: prev.tickets.map((t) => (t.id === target.id ? resolvedTicket : t)),
          notifications: [principalNotif, ...prev.notifications],
          impact: {
            waterSavedLiters: prev.impact.waterSavedLiters + preventedLiters,
            costSavedInr: prev.impact.costSavedInr + preventedCostInr,
            leaksFixed: nextFixedCount,
            avgFixMinutes: nextAvgMinutes,
          },
        };
      });

      showBanner({
        title: 'Repair Verified & Ticket Closed',
        body: `Before/After proof saved, UHS Water Saved updated, and Principal notified.`,
        tone: 'success',
      });
    },
    [showBanner]
  );

  const addFixtureLocation = useCallback(
    (payload: AddFixturePayload) => {
      const cleanId = payload.id
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9-]/g, '-');
      const newFixture: FixtureLocation = {
        id: cleanId.startsWith('UHS-') ? cleanId : `UHS-${cleanId}`,
        name: payload.name.trim(),
        floor: payload.floor.trim() || 'Floor 1',
        wing: payload.wing.trim() || 'Main Block',
        directions: payload.directions.trim() || `${payload.wing.trim()}, ${payload.floor.trim()}`,
        plumberPhone: DEFAULT_PLUMBER_PHONE,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => {
        if (prev.fixtures.some((f) => f.id === newFixture.id)) {
          return prev;
        }
        return {
          ...prev,
          fixtures: [newFixture, ...prev.fixtures],
        };
      });

      showBanner({
        title: `QR Tag ${newFixture.id} Created`,
        body: `Ready to print and scan for ${newFixture.name}.`,
        tone: 'success',
      });

      return newFixture;
    },
    [showBanner]
  );

  // Hydrate active session video URLs onto tickets
  const hydratedTickets = state.tickets.map((t) => ({
    ...t,
    videoObjectUrl: t.videoObjectUrl || videoUrlsRef.current.get(t.id),
  }));

  return {
    fixtures: state.fixtures,
    tickets: hydratedTickets,
    champions: state.champions,
    notifications: state.notifications,
    impact: state.impact,
    banner,
    dismissBanner,
    submitLeakReport,
    resolveLeakTicket,
    addFixtureLocation,
  };
}
