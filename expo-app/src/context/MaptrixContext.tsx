import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { BackHandler } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { Accelerometer, Gyroscope, Magnetometer } from 'expo-sensors';
import * as Speech from 'expo-speech';
import {
  getNextTheme,
  getThemeColors,
  normalizeTheme,
  type ThemeColors,
} from '../theme/colors';
import {
  formatCompass,
  formatCoord,
  formatDistanceKm,
  formatDuration,
  formatIstTime,
  formatSpeedValue,
  formatUncertaintyMeters,
} from '../utils/formatters';
import type {
  AppSettings,
  DriverProfile,
  EmergencyAlert,
  EmergencyContact,
  JourneyRecord,
  NavMode,
  NavigationPreferences,
  PermissionState,
  ScreenId,
  TelemetryState,
  ThemeMode,
  TransitionDirection,
  UserRole,
} from '../types/maptrix';

export { formatCompass, formatCoord, formatDuration, formatIstTime };

export const DRIVER_AVATAR_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrBnVDUzbxNYicxdjSEZRGQS_okDN_929Ehfpxv42q82Wfj36XO7CGBoz_JHhRTdjRHvFEXCJyY77xp-W1GRkD2PXUdJag8pRZfoNqyn5INV-VB6sDRSyS9UmlO8t8QUZsOkP61ZH9caVSmBuQ-Ehz3rE0OdV0HjPyISPEudDkX5-DetXTK4okP13c9h6Ll7u1UWr8acIh0ZSEz5GSy1awxKTpOSty_emHWGywNatNfW4PyMDjsD';

export const CONTACT_AVATAR_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrA8yd3wDu-DruMOxm88oiq3ZK9dTCjfgNCVRm36qa1JmYW4hApwIxJJoJTPC4SDLxhDMRywNxOvkdLNo_GB5j0CEe15kX3bX25-fej8Wnj6hyRF7FgzU4deyArx1_KnS0pypax4cZp0SI2ls3yGZvGMcpruVTW-imVe8Zj8TRhkBwX8-GUaRBij2Cp4bqCglliEK740yVK6788StnciTyHWmDg2H6M02VSCHORfDRHmRBtV0lj1Lw';

const STORAGE_KEY = 'maptrix_app_state_v1';

const DEFAULT_DRIVER: DriverProfile = {
  name: 'Arjun Mehta',
  phone: '+91 98450 77412',
  vehicleModel: 'Tata Nexon EV',
  vehicleColor: 'Midnight Navy',
  plateNumber: 'KA-01-MJ-4829',
  avatarUrl: DRIVER_AVATAR_URL,
};

const DEFAULT_CONTACT: EmergencyContact = {
  name: 'Priya Mehta',
  phone: '+91 98450 11223',
  relationship: 'Spouse / Primary Contact',
  includeUncertaintyRadius: true,
  avatarUrl: CONTACT_AVATAR_URL,
};

const DEFAULT_PREFERENCES: NavigationPreferences = {
  autoDeadReckoning: true,
  kalmanSensorFusion: true,
  showUncertaintyHalo: true,
  units: 'metric',
  gpsTimeoutSeconds: 3.0,
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  voiceTunnelAlerts: true,
  highContrastNightMap: true,
};

const DEFAULT_PERMISSIONS: PermissionState = {
  gnssLocation: true,
  motionImu: true,
  smsIntent: true,
};

const DEFAULT_JOURNEYS: JourneyRecord[] = [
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
    alertId: 'MX-4829',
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

const DEFAULT_ALERTS: EmergencyAlert[] = [
  {
    id: 'MX-4829',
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

const INITIAL_TELEMETRY: TelemetryState = {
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

interface NavigateOptions {
  direction?: TransitionDirection;
  replace?: boolean;
}

interface MaptrixContextValue {
  screen: ScreenId;
  history: ScreenId[];
  transitionDirection: TransitionDirection;
  navigate: (to: ScreenId, opts?: NavigateOptions) => void;
  goBack: (fallback?: ScreenId) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  driver: DriverProfile;
  updateDriver: (patch: Partial<DriverProfile>) => void;
  emergencyContact: EmergencyContact;
  updateEmergencyContact: (contact: EmergencyContact) => void;
  preferences: NavigationPreferences;
  updatePreferences: (prefs: NavigationPreferences) => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  theme: ThemeMode;
  colors: ThemeColors;
  toggleTheme: () => void;
  permissions: PermissionState;
  updatePermissions: (patch: Partial<PermissionState>) => void;
  requestGnssPermission: () => Promise<boolean>;
  telemetry: TelemetryState;
  setNavMode: (mode: NavMode) => void;
  startJourney: () => void;
  stopJourney: () => void;
  simulateTunnelLoss: () => void;
  restoreGpsSignal: () => void;
  journeys: JourneyRecord[];
  alerts: EmergencyAlert[];
  activeAlert: EmergencyAlert;
  setActiveAlertId: (id: string) => void;
  dispatchSosAlert: (note?: string) => EmergencyAlert;
  toggleAlertResolved: (id: string) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  formatSpeed: (kmh: number) => { value: string; unit: string };
  formatDistKm: (km: number) => string;
  formatUncertainty: (meters: number) => string;
}

const MaptrixContext = createContext<MaptrixContextValue | null>(null);

export const MaptrixProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<ScreenId>('welcome');
  const [history, setHistory] = useState<ScreenId[]>([]);
  const [transitionDirection, setTransitionDirection] = useState<TransitionDirection>('forward');

  const [role, setRole] = useState<UserRole>('driver');
  const [driver, setDriver] = useState<DriverProfile>(DEFAULT_DRIVER);
  const [emergencyContact, setEmergencyContact] = useState<EmergencyContact>(DEFAULT_CONTACT);
  const [preferences, setPreferences] = useState<NavigationPreferences>(DEFAULT_PREFERENCES);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [permissions, setPermissions] = useState<PermissionState>(DEFAULT_PERMISSIONS);
  const [journeys, setJourneys] = useState<JourneyRecord[]>(DEFAULT_JOURNEYS);
  const [alerts, setAlerts] = useState<EmergencyAlert[]>(DEFAULT_ALERTS);
  const [activeAlertId, setActiveAlertId] = useState<string>(DEFAULT_ALERTS[0].id);

  const [telemetry, setTelemetry] = useState<TelemetryState>(INITIAL_TELEMETRY);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const liveSensorReadingRef = useRef<{
    accel?: number;
    gyro?: number;
    mag?: number;
  }>({});
  const journeyStartStatsRef = useRef({
    startDist: INITIAL_TELEMETRY.distanceTravelledKm,
    startOutage: 0,
    startDrDist: 0,
  });

  // Load persisted state from AsyncStorage on startup
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && active) {
          const parsed = JSON.parse(raw);
          if (parsed.role === 'driver' || parsed.role === 'receiver') {
            setRole(parsed.role);
          }
          if (parsed.driver) setDriver({ ...DEFAULT_DRIVER, ...parsed.driver });
          if (parsed.emergencyContact) {
            setEmergencyContact({ ...DEFAULT_CONTACT, ...parsed.emergencyContact });
          }
          if (parsed.preferences) {
            setPreferences({ ...DEFAULT_PREFERENCES, ...parsed.preferences });
          }
          if (parsed.settings) {
            setSettings({
              ...DEFAULT_SETTINGS,
              ...parsed.settings,
              theme: normalizeTheme(parsed.settings.theme),
            });
          }
          if (parsed.permissions) {
            setPermissions({ ...DEFAULT_PERMISSIONS, ...parsed.permissions });
          }
          if (Array.isArray(parsed.journeys) && parsed.journeys.length > 0) {
            setJourneys(parsed.journeys);
          }
          if (Array.isArray(parsed.alerts) && parsed.alerts.length > 0) {
            setAlerts(parsed.alerts);
          }
          if (parsed.activeAlertId) {
            setActiveAlertId(parsed.activeAlertId);
          }
        }
      } catch {
        // Fallback silently to defaults
      } finally {
        if (active) setHydrated(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Persist user settings, role, profiles, journeys & alerts
  useEffect(() => {
    if (!hydrated) return;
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
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {
      // Ignore storage failures
    });
  }, [
    hydrated,
    role,
    driver,
    emergencyContact,
    preferences,
    settings,
    permissions,
    journeys,
    alerts,
    activeAlertId,
  ]);

  // Attach native Expo IMU listeners when available & permitted
  useEffect(() => {
    if (!permissions.motionImu) return;

    let accelSub: { remove: () => void } | null = null;
    let gyroSub: { remove: () => void } | null = null;
    let magSub: { remove: () => void } | null = null;

    (async () => {
      try {
        const accelAvail = await Accelerometer.isAvailableAsync();
        if (accelAvail) {
          Accelerometer.setUpdateInterval(500);
          accelSub = Accelerometer.addListener(({ x, y, z }) => {
            const magG = Math.sqrt(x * x + y * y + z * z) * 9.81;
            liveSensorReadingRef.current.accel = Number(magG.toFixed(2));
          });
        }
      } catch {
        // Ignore on unsupported devices/simulators
      }

      try {
        const gyroAvail = await Gyroscope.isAvailableAsync();
        if (gyroAvail) {
          Gyroscope.setUpdateInterval(500);
          gyroSub = Gyroscope.addListener(({ z }) => {
            liveSensorReadingRef.current.gyro = Number(((z * 180) / Math.PI).toFixed(2));
          });
        }
      } catch {
        // Ignore on unsupported devices/simulators
      }

      try {
        const magAvail = await Magnetometer.isAvailableAsync();
        if (magAvail) {
          Magnetometer.setUpdateInterval(800);
          magSub = Magnetometer.addListener(({ x, y }) => {
            const heading = Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360);
            liveSensorReadingRef.current.mag = heading;
          });
        }
      } catch {
        // Ignore on unsupported devices/simulators
      }
    })();

    return () => {
      accelSub?.remove();
      gyroSub?.remove();
      magSub?.remove();
    };
  }, [permissions.motionImu]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  const speakAlert = useCallback(
    (text: string) => {
      if (!settings.voiceTunnelAlerts) return;
      try {
        Speech.stop();
        Speech.speak(text, { rate: 1.0, pitch: 1.0 });
      } catch {
        // Ignore speech synthesis failures on unsupported environments
      }
    },
    [settings.voiceTunnelAlerts]
  );

  const navigate = useCallback(
    (to: ScreenId, opts?: NavigateOptions) => {
      if (to === screen) return;
      const dir = opts?.direction ?? 'forward';
      setTransitionDirection(dir);
      if (!opts?.replace) {
        setHistory((prev) => [...prev.slice(-15), screen]);
      }
      setScreen(to);
    },
    [screen]
  );

  const goBack = useCallback(
    (fallback?: ScreenId) => {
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
    },
    [role]
  );

  // Android hardware back button support
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (history.length > 0) {
        goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [history.length, goBack]);

  // 1 Hz GNSS / Dead Reckoning telemetry loop
  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry((prev) => {
        const liveSensors = liveSensorReadingRef.current;
        const activeOrDr = prev.isJourneyActive || prev.mode === 'dead-reckoning';

        if (!activeOrDr) {
          return {
            ...prev,
            accelMagnitude:
              liveSensors.accel ?? Number((9.81 + (Math.random() - 0.5) * 0.04).toFixed(2)),
            gyroYawRate:
              liveSensors.gyro ?? Number(((Math.random() - 0.5) * 0.08).toFixed(2)),
            magHeading: liveSensors.mag ?? prev.headingDeg,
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

        const accel =
          liveSensors.accel ??
          Number(
            (9.81 + (nextSpeed - prev.speedKmh) * 0.12 + (Math.random() - 0.5) * 0.15).toFixed(2)
          );
        const gyro =
          liveSensors.gyro ?? Number(((Math.random() - 0.5) * 0.45).toFixed(2));
        const mag = liveSensors.mag ?? prev.headingDeg;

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
            magHeading: mag,
          };
        }

        const nextTunnelRem =
          prev.tunnelRemainingMeters > 40
            ? Math.max(20, prev.tunnelRemainingMeters - Math.round(distStepKm * 1000))
            : 400;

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
          magHeading: mag,
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const requestGnssPermission = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      const granted = status === 'granted';
      setPermissions((prev) => ({ ...prev, gnssLocation: granted }));
      showToast(
        granted
          ? 'Precise Location (GNSS) permission granted'
          : 'Location permission denied — using simulated coordinates'
      );
      return granted;
    } catch {
      setPermissions((prev) => {
        const next = !prev.gnssLocation;
        showToast(`Precise Location (GNSS) ${next ? 'granted' : 'revoked'}`);
        return { ...prev, gnssLocation: next };
      });
      return true;
    }
  }, [showToast]);

  const setNavMode = useCallback(
    (mode: NavMode) => {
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
        const tripDist = Math.max(
          1.2,
          Number((prev.distanceTravelledKm - journeyStartStatsRef.current.startDist).toFixed(1))
        );
        const newTrip: JourneyRecord = {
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
    (note?: string): EmergencyAlert => {
      const alertId = `MX-${Math.floor(1000 + Math.random() * 8999)}`;
      const now = new Date();
      const nowTime = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const newAlert: EmergencyAlert = {
        id: alertId,
        title: 'Vehicle Breakdown Reported',
        corridor:
          telemetry.mode === 'dead-reckoning'
            ? 'NH-44 Tunnel Corridor'
            : 'NH-44 Highway Corridor',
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
        estimatedPos:
          telemetry.mode === 'dead-reckoning' ? telemetry.currentPos : telemetry.lastKnownGps,
        uncertaintyMeters:
          telemetry.mode === 'dead-reckoning'
            ? telemetry.drUncertaintyMeters
            : telemetry.gpsAccuracyMeters,
        headingDeg: telemetry.headingDeg,
        distSinceLossKm: telemetry.mode === 'dead-reckoning' ? telemetry.drDistanceKm : 0,
        resolved: false,
        customNote: note,
      };

      setAlerts((prev) => [newAlert, ...prev]);
      setActiveAlertId(alertId);

      const sosTrip: JourneyRecord = {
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
    (id: string) => {
      setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, resolved: !a.resolved } : a)));
      showToast('Alert status updated');
    },
    [showToast]
  );

  const updateDriver = useCallback((patch: Partial<DriverProfile>) => {
    setDriver((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateEmergencyContact = useCallback(
    (contact: EmergencyContact) => {
      setEmergencyContact(contact);
      showToast(`Saved emergency contact: ${contact.name}`);
    },
    [showToast]
  );

  const updatePreferences = useCallback(
    (prefs: NavigationPreferences) => {
      setPreferences(prefs);
      showToast('Navigation preferences applied');
    },
    [showToast]
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => {
      const next = getNextTheme(prev.theme);
      showToast(next === 'light' ? 'Light mode enabled' : 'Dark mode enabled');
      return { ...prev, theme: next };
    });
  }, [showToast]);

  const updatePermissions = useCallback((patch: Partial<PermissionState>) => {
    setPermissions((prev) => ({ ...prev, ...patch }));
  }, []);

  const activeAlert = useMemo(
    () => alerts.find((a) => a.id === activeAlertId) ?? alerts[0],
    [alerts, activeAlertId]
  );

  const colors = useMemo(() => getThemeColors(settings.theme), [settings.theme]);

  const formatSpeed = useCallback(
    (kmh: number) => formatSpeedValue(kmh, preferences.units),
    [preferences.units]
  );

  const formatDistKm = useCallback(
    (km: number) => formatDistanceKm(km, preferences.units),
    [preferences.units]
  );

  const formatUncertainty = useCallback(
    (meters: number) => formatUncertaintyMeters(meters, preferences.units),
    [preferences.units]
  );

  const value: MaptrixContextValue = {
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
    colors,
    toggleTheme,
    permissions,
    updatePermissions,
    requestGnssPermission,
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

  return <MaptrixContext.Provider value={value}>{children}</MaptrixContext.Provider>;
};

export function useMaptrix(): MaptrixContextValue {
  const ctx = useContext(MaptrixContext);
  if (!ctx) throw new Error('useMaptrix must be used inside MaptrixProvider');
  return ctx;
}
