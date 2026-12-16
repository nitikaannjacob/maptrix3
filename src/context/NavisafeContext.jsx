import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getNextTheme, normalizeTheme } from '../utils/theme';

export const DRIVER_AVATAR_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrBnVDUzbxNYicxdjSEZRGQS_okDN_929Ehfpxv42q82Wfj36XO7CGBoz_JHhRTdjRHvFEXCJyY77xp-W1GRkD2PXUdJag8pRZfoNqyn5INV-VB6sDRSyS9UmlO8t8QUZsOkP61ZH9caVSmBuQ-Ehz3rE0OdV0HjPyISPEudDkX5-DetXTK4okP13c9h6Ll7u1UWr8acIh0ZSEz5GSy1awxKTpOSty_emHWGywNatNfW4PyMDjsD';

export const CONTACT_AVATAR_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrA8yd3wDu-DruMOxm88oiq3ZK9dTCjfgNCVRm36qa1JmYW4hApwIxJJoJTPC4SDLxhDMRywNxOvkdLNo_GB5j0CEe15kX3bX25-fej8Wnj6hyRF7FgzU4deyArx1_KnS0pypax4cZp0SI2ls3yGZvGMcpruVTW-imVe8Zj8TRhkBwX8-GUaRBij2Cp4bqCglliEK740yVK6788StnciTyHWmDg2H6M02VSCHORfDRHmRBtV0lj1Lw';

const STORAGE_KEY = 'navisafe_app_state_v1';

const DEFAULT_DRIVER = {
  name: 'Arjun Mehta',
  phone: '+91 98450 77412',
  vehicleModel: 'Tata Nexon EV',
  vehicleColor: 'Midnight Navy',
  plateNumber: 'KA-01-MJ-4829',
  avatarUrl: DRIVER_AVATAR_URL,
};

const DEFAULT_CONTACT = {
  name: 'Priya Mehta',
  phone: '+91 98450 11223',
  relationship: 'Spouse / Primary Contact',
  includeUncertaintyRadius: true,
  avatarUrl: CONTACT_AVATAR_URL,
};

const DEFAULT_PREFERENCES = {
  autoDeadReckoning: true,
  kalmanSensorFusion: true,
  showUncertaintyHalo: true,
  units: 'metric',
  gpsTimeoutSeconds: 3.0,
};

const DEFAULT_SETTINGS = {
  theme: 'dark',
  voiceTunnelAlerts: true,
  highContrastNightMap: true,
};

const DEFAULT_PERMISSIONS = {
  gnssLocation: true,
  motionImu: true,
  smsIntent: true,
};

const DEFAULT_JOURNEYS = [
  {
    id: 'trip-1',
    corridor: 'NH-44 Tunnel Corridor',
    dateLabel: '11 Dec 2026',
    durationMin: 42,
    status: 'sos',
    distanceKm: 28.4,
    outageSeconds: 258,
    drDistanceKm: 3.2,
    sosRecipient: 'Priya Mehta',
    alertId: 'NS-4829',
  },
  {
    id: 'trip-2',
    corridor: 'Outer Ring Underpass',
    dateLabel: '09 Dec 2026',
    durationMin: 31,
    status: 'completed',
    distanceKm: 19.6,
    outageSeconds: 112,
    drDistanceKm: 1.4,
  },
  {
    id: 'trip-3',
    corridor: 'Hebbal Flyover Loop',
    dateLabel: '06 Dec 2026',
    durationMin: 24,
    status: 'completed',
    distanceKm: 14.1,
    outageSeconds: 0,
    drDistanceKm: 0.0,
  },
];

const DEFAULT_ALERTS = [
  {
    id: 'NS-4829',
    title: 'Vehicle Breakdown Reported',
    corridor: 'NH-44 Tunnel Corridor',
    driverName: 'Arjun Mehta',
    vehicle: 'Tata Nexon EV • Midnight Navy',
    plate: 'KA-01-MJ-4829',
    driverPhone: '+91 98450 77412',
    timestampLabel: '11 Dec 2026 • 14:23 IST',
    timeAgo: '1m ago',
    lastGpsFixTime: '14:22:08 IST',
    outageLabel: '01m 24s ago',
    lastGps: { lat: 12.9716, lng: 77.5946 },
    estimatedPos: { lat: 12.9784, lng: 77.6012 },
    uncertaintyMeters: 42,
    headingDeg: 42,
    distSinceLossKm: 1.14,
    resolved: false,
  },
];

const INITIAL_TELEMETRY = {
  mode: 'gps',
  isJourneyActive: false,
  speedKmh: 64,
  distanceTravelledKm: 14.2,
  satellites: 9,
  gpsAccuracyMeters: 4,
  headingDeg: 42,
  tunnelRemainingMeters: 400,
  currentPos: { lat: 12.9716, lng: 77.5946 },
  lastKnownGps: { lat: 12.9716, lng: 77.5946 },
  lastGpsFixTime: '14:22:08 IST',
  drOutageSeconds: 84,
  drDistanceKm: 1.14,
  drUncertaintyMeters: 42,
  routeProgress: 0.48,
  accelMagnitude: 9.82,
  gyroYawRate: 0.14,
  magHeading: 42,
};

export function formatCoord(lat, lng) {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

export function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export function formatCompass(deg) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return `${String(Math.round(deg)).padStart(3, '0')}° ${dirs[idx]}`;
}

export function formatIstTime(date = new Date()) {
  return (
    date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }) + ' IST'
  );
}

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

const NavisafeContext = createContext(null);

export const NavisafeProvider = ({ children }) => {
  const persisted = useMemo(() => loadPersistedState(), []);

  const [screen, setScreen] = useState('welcome');
  const [history, setHistory] = useState([]);
  const [transitionDirection, setTransitionDirection] = useState('forward');

  const [role, setRole] = useState(persisted.role ?? 'driver');
  const [driver, setDriver] = useState(persisted.driver ?? DEFAULT_DRIVER);
  const [emergencyContact, setEmergencyContact] = useState(
    persisted.emergencyContact ?? DEFAULT_CONTACT
  );
  const [preferences, setPreferences] = useState(
    persisted.preferences ?? DEFAULT_PREFERENCES
  );
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...persisted.settings,
    theme: normalizeTheme(persisted.settings?.theme),
  }));
  const [permissions, setPermissions] = useState(
    persisted.permissions ?? DEFAULT_PERMISSIONS
  );
  const [journeys, setJourneys] = useState(persisted.journeys ?? DEFAULT_JOURNEYS);
  const [alerts, setAlerts] = useState(persisted.alerts ?? DEFAULT_ALERTS);
  const [activeAlertId, setActiveAlertId] = useState(
    persisted.activeAlertId ?? DEFAULT_ALERTS[0].id
  );

  const [telemetry, setTelemetry] = useState(INITIAL_TELEMETRY);
  const [toastMessage, setToastMessage] = useState(null);
  const toastTimerRef = useRef(null);
  const journeyStartStatsRef = useRef({
    startDist: INITIAL_TELEMETRY.distanceTravelledKm,
    startOutage: 0,
    startDrDist: 0,
  });

  useEffect(() => {
    try {
      const payload = {
        role,
        driver,
        emergencyContact,
        preferences,
        settings,
        permissions,
        journeys,
        alerts,
        activeAlertId,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [role, driver, emergencyContact, preferences, settings, permissions, journeys, alerts, activeAlertId]);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.style.colorScheme = settings.theme;
  }, [settings.theme]);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  const speakAlert = useCallback(
    (text) => {
      if (!settings.voiceTunnelAlerts) return;
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          utter.rate = 1.02;
          utter.volume = 0.7;
          window.speechSynthesis.speak(utter);
        }
      } catch {
        // Ignore speech synthesis failures
      }
    },
    [settings.voiceTunnelAlerts]
  );

  const navigate = useCallback(
    (to, opts) => {
      if (to === screen) return;
      const dir = opts?.direction ?? 'forward';
      setTransitionDirection(dir);
      if (!opts?.replace) {
        setHistory((prev) => [...prev.slice(-15), screen]);
      }
      setScreen(to);
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [screen]
  );

  const goBack = useCallback(
    (fallback) => {
      setTransitionDirection('back');
      setHistory((prev) => {
        if (prev.length === 0) {
          setScreen(fallback ?? (role === 'driver' ? 'driver-dashboard' : 'receiver-dashboard'));
          return [];
        }
        const nextHistory = prev.slice(0, -1);
        const target = prev[prev.length - 1];
        setScreen(target);
        return nextHistory;
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [role]
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTelemetry((prev) => {
        const activeOrDr = prev.isJourneyActive || prev.mode === 'dead-reckoning';
        if (!activeOrDr) {
          return {
            ...prev,
            accelMagnitude: Number((9.81 + (Math.random() - 0.5) * 0.04).toFixed(2)),
            gyroYawRate: Number(((Math.random() - 0.5) * 0.08).toFixed(2)),
          };
        }

        const speedDelta = (Math.random() - 0.48) * 2.4;
        const nextSpeed = Math.max(42, Math.min(82, Math.round(prev.speedKmh + speedDelta)));
        const distStepKm = nextSpeed / 3600;
        const nextDistTotal = Number((prev.distanceTravelledKm + distStepKm).toFixed(3));
        const nextProgress = (prev.routeProgress + 0.008) % 1;
        const rad = (prev.headingDeg * Math.PI) / 180;
        const dLat = Math.cos(rad) * distStepKm * 0.009;
        const dLng = Math.sin(rad) * distStepKm * 0.009;

        const nextPos = {
          lat: Number((prev.currentPos.lat + dLat).toFixed(5)),
          lng: Number((prev.currentPos.lng + dLng).toFixed(5)),
        };

        const accel = Number((9.81 + (nextSpeed - prev.speedKmh) * 0.12 + (Math.random() - 0.5) * 0.15).toFixed(2));
        const gyro = Number(((Math.random() - 0.5) * 0.45).toFixed(2));

        if (prev.mode === 'dead-reckoning') {
          const nextOutage = prev.drOutageSeconds + 1;
          const nextDrDist = Number((prev.drDistanceKm + distStepKm).toFixed(2));
          const nextUncertainty = Math.min(180, Math.round(14 + nextOutage * 0.34));
          return {
            ...prev,
            speedKmh: nextSpeed,
            distanceTravelledKm: nextDistTotal,
            currentPos: nextPos,
            drOutageSeconds: nextOutage,
            drDistanceKm: nextDrDist,
            drUncertaintyMeters: nextUncertainty,
            routeProgress: nextProgress,
            accelMagnitude: accel,
            gyroYawRate: gyro,
            magHeading: prev.headingDeg,
          };
        }

        const nextTunnelRem =
          prev.tunnelRemainingMeters > 40 ? Math.max(20, prev.tunnelRemainingMeters - Math.round(distStepKm * 1000)) : 400;

        return {
          ...prev,
          speedKmh: nextSpeed,
          distanceTravelledKm: nextDistTotal,
          currentPos: nextPos,
          lastKnownGps: nextPos,
          lastGpsFixTime: formatIstTime(),
          tunnelRemainingMeters: nextTunnelRem,
          routeProgress: nextProgress,
          gpsAccuracyMeters: prev.mode === 'fusion' ? 5 : 4,
          accelMagnitude: accel,
          gyroYawRate: gyro,
          magHeading: prev.headingDeg,
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const setNavMode = useCallback(
    (mode) => {
      setTelemetry((prev) => ({
        ...prev,
        mode,
        satellites: mode === 'dead-reckoning' ? 0 : 9,
        gpsAccuracyMeters: mode === 'fusion' ? 5 : 4,
      }));
      if (mode === 'dead-reckoning') {
        showToast('Switched to Dead Reckoning estimation');
      } else if (mode === 'fusion') {
        showToast('Kalman Sensor Fusion active');
      } else {
        showToast('Live GPS Mode active');
      }
    },
    [showToast]
  );

  const startJourney = useCallback(() => {
    setTelemetry((prev) => {
      journeyStartStatsRef.current = {
        startDist: prev.distanceTravelledKm,
        startOutage: prev.mode === 'dead-reckoning' ? prev.drOutageSeconds : 0,
        startDrDist: prev.mode === 'dead-reckoning' ? prev.drDistanceKm : 0,
      };
      return {
        ...prev,
        isJourneyActive: true,
        mode: prev.mode === 'dead-reckoning' ? 'dead-reckoning' : 'fusion',
        gpsAccuracyMeters: 5,
      };
    });
    showToast('Live navigation started');
  }, [showToast]);

  const stopJourney = useCallback(() => {
    setTelemetry((prev) => {
      if (prev.isJourneyActive) {
        const tripDist = Math.max(1.2, Number((prev.distanceTravelledKm - journeyStartStatsRef.current.startDist).toFixed(1)));
        const newTrip = {
          id: `trip-${Date.now()}`,
          corridor: 'NH-44 Live Corridor',
          dateLabel: '11 Dec 2026',
          durationMin: Math.max(1, Math.round(tripDist * 1.4)),
          status: 'completed',
          distanceKm: tripDist,
          outageSeconds: prev.mode === 'dead-reckoning' ? prev.drOutageSeconds : 0,
          drDistanceKm: prev.mode === 'dead-reckoning' ? prev.drDistanceKm : 0,
        };
        setJourneys((j) => [newTrip, ...j]);
      }
      return {
        ...prev,
        isJourneyActive: false,
        mode: 'gps',
      };
    });
    showToast('Journey stopped & logged to History');
  }, [showToast]);

  const simulateTunnelLoss = useCallback(() => {
    setTelemetry((prev) => ({
      ...prev,
      mode: 'dead-reckoning',
      isJourneyActive: true,
      satellites: 0,
      lastKnownGps: prev.lastKnownGps,
      lastGpsFixTime: prev.lastGpsFixTime,
      drOutageSeconds: 84,
      drDistanceKm: 1.14,
      drUncertaintyMeters: 42,
      currentPos: { lat: 12.9784, lng: 77.6012 },
    }));
    speakAlert('GPS signal lost. Switching to intelligent dead reckoning.');
    navigate('gps-signal-lost', { direction: 'forward' });
  }, [navigate, speakAlert]);

  const restoreGpsSignal = useCallback(() => {
    setTelemetry((prev) => ({
      ...prev,
      mode: preferences.kalmanSensorFusion ? 'fusion' : 'gps',
      satellites: 9,
      gpsAccuracyMeters: preferences.kalmanSensorFusion ? 5 : 4,
      lastKnownGps: prev.currentPos,
      lastGpsFixTime: formatIstTime(),
      tunnelRemainingMeters: 400,
    }));
    speakAlert('GPS signal restored. Kalman sensor fusion re-aligned.');
    showToast(
      preferences.kalmanSensorFusion
        ? 'GPS restored — Kalman fusion re-aligned trajectory'
        : 'GPS signal restored'
    );
    navigate('live-navigation', { direction: 'back' });
  }, [navigate, preferences.kalmanSensorFusion, showToast, speakAlert]);

  const dispatchSosAlert = useCallback(
    (note) => {
      const alertId = `NS-${Math.floor(1000 + Math.random() * 8999)}`;
      const nowTime = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      const newAlert = {
        id: alertId,
        title: 'Vehicle Breakdown Reported',
        corridor: telemetry.mode === 'dead-reckoning' ? 'NH-44 Tunnel Corridor' : 'NH-44 Highway Corridor',
        driverName: driver.name,
        vehicle: `${driver.vehicleModel} • ${driver.vehicleColor}`,
        plate: driver.plateNumber,
        driverPhone: driver.phone,
        timestampLabel: `11 Dec 2026 • ${nowTime} IST`,
        timeAgo: 'Just now',
        lastGpsFixTime: telemetry.lastGpsFixTime,
        outageLabel:
          telemetry.mode === 'dead-reckoning'
            ? `${formatDuration(telemetry.drOutageSeconds)} ago`
            : 'Live GPS fix',
        lastGps: telemetry.lastKnownGps,
        estimatedPos: telemetry.mode === 'dead-reckoning' ? telemetry.currentPos : telemetry.lastKnownGps,
        uncertaintyMeters:
          telemetry.mode === 'dead-reckoning' ? telemetry.drUncertaintyMeters : telemetry.gpsAccuracyMeters,
        headingDeg: telemetry.headingDeg,
        distSinceLossKm: telemetry.mode === 'dead-reckoning' ? telemetry.drDistanceKm : 0,
        resolved: false,
        customNote: note,
      };

      setAlerts((prev) => [newAlert, ...prev]);
      setActiveAlertId(alertId);

      const sosTrip = {
        id: `trip-${Date.now()}`,
        corridor: newAlert.corridor,
        dateLabel: '11 Dec 2026',
        durationMin: 18,
        status: 'sos',
        distanceKm: Number(telemetry.distanceTravelledKm.toFixed(1)),
        outageSeconds: telemetry.mode === 'dead-reckoning' ? telemetry.drOutageSeconds : 0,
        drDistanceKm: telemetry.mode === 'dead-reckoning' ? telemetry.drDistanceKm : 0,
        sosRecipient: emergencyContact.name,
        alertId,
      };
      setJourneys((prev) => [sosTrip, ...prev]);
      return newAlert;
    },
    [driver, emergencyContact.name, telemetry]
  );

  const toggleAlertResolved = useCallback(
    (id) => {
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, resolved: !a.resolved } : a))
      );
      showToast('Alert status updated');
    },
    [showToast]
  );

  const updateDriver = useCallback((patch) => {
    setDriver((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateEmergencyContact = useCallback(
    (contact) => {
      setEmergencyContact(contact);
      showToast(`Saved emergency contact: ${contact.name}`);
    },
    [showToast]
  );

  const updatePreferences = useCallback(
    (prefs) => {
      setPreferences(prefs);
      showToast('Navigation preferences applied');
    },
    [showToast]
  );

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => {
      const next = getNextTheme(prev.theme);
      showToast(next === 'light' ? 'Light mode enabled' : 'Dark mode enabled');
      return { ...prev, theme: next };
    });
  }, [showToast]);

  const updatePermissions = useCallback((patch) => {
    setPermissions((prev) => ({ ...prev, ...patch }));
  }, []);

  const activeAlert = useMemo(
    () => alerts.find((a) => a.id === activeAlertId) ?? alerts[0],
    [alerts, activeAlertId]
  );

  const formatSpeed = useCallback(
    (kmh) => {
      if (preferences.units === 'imperial') {
        return { value: String(Math.round(kmh * 0.621371)), unit: 'mph' };
      }
      return { value: String(Math.round(kmh)), unit: 'km/h' };
    },
    [preferences.units]
  );

  const formatDistKm = useCallback(
    (km) => {
      if (preferences.units === 'imperial') {
        return `${(km * 0.621371).toFixed(2)} mi`;
      }
      return `${km.toFixed(2)} km`;
    },
    [preferences.units]
  );

  const formatUncertainty = useCallback(
    (meters) => {
      if (preferences.units === 'imperial') {
        return `±${Math.round(meters * 3.28084)} ft`;
      }
      return `±${Math.round(meters)} m`;
    },
    [preferences.units]
  );

  const value = {
    screen,
    history,
    transitionDirection,
    navigate,
    goBack,
    role,
    setRole,
    driver,
    updateDriver,
    emergencyContact,
    updateEmergencyContact,
    preferences,
    updatePreferences,
    settings,
    updateSettings,
    theme: settings.theme,
    toggleTheme,
    permissions,
    updatePermissions,
    telemetry,
    setNavMode,
    startJourney,
    stopJourney,
    simulateTunnelLoss,
    restoreGpsSignal,
    journeys,
    alerts,
    activeAlert,
    setActiveAlertId,
    dispatchSosAlert,
    toggleAlertResolved,
    toastMessage,
    showToast,
    formatSpeed,
    formatDistKm,
    formatUncertainty,
  };

  return <NavisafeContext.Provider value={value}>{children}</NavisafeContext.Provider>;
};

export function useNavisafe() {
  const ctx = useContext(NavisafeContext);
  if (!ctx) throw new Error('useNavisafe must be used inside NavisafeProvider');
  return ctx;
}
