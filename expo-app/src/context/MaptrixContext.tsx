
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
  gnssLocation: false,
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

const distanceBetweenKm = (
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
) => {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const haversine =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return (
    earthRadiusKm *
    2 *
    Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))
  );
};

const INITIAL_TELEMETRY: TelemetryState = {
  mode: 'gps',
  isJourneyActive: false,
  speedKmh: 0,
  distanceTravelledKm: 0,
  satellites: 0,
  gpsAccuracyMeters: 0,
  headingDeg: 0,
  tunnelRemainingMeters: 400,
  currentPos: { lat: 0, lng: 0 },
  lastKnownGps: { lat: 0, lng: 0 },
  lastGpsFixTime: 'No GPS fix yet',
  drOutageSeconds: 0,
  drDistanceKm: 0,
  drUncertaintyMeters: 0,
  routeProgress: 0,
  accelMagnitude: 9.82,
  gyroYawRate: 0,
  magHeading: 0,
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

export const MaptrixProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<ScreenId>('welcome');
  const [history, setHistory] = useState<ScreenId[]>([]);
  const [transitionDirection, setTransitionDirection] =
    useState<TransitionDirection>('forward');

  const [role, setRole] = useState<UserRole>('driver');
  const [driver, setDriver] = useState<DriverProfile>(DEFAULT_DRIVER);
  const [emergencyContact, setEmergencyContact] =
    useState<EmergencyContact>(DEFAULT_CONTACT);
  const [preferences, setPreferences] =
    useState<NavigationPreferences>(DEFAULT_PREFERENCES);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [permissions, setPermissions] =
    useState<PermissionState>(DEFAULT_PERMISSIONS);
  const [journeys, setJourneys] =
    useState<JourneyRecord[]>(DEFAULT_JOURNEYS);
  const [alerts, setAlerts] = useState<EmergencyAlert[]>(DEFAULT_ALERTS);
  const [activeAlertId, setActiveAlertId] = useState<string>(
    DEFAULT_ALERTS[0].id
  );

  const [telemetry, setTelemetry] =
    useState<TelemetryState>(INITIAL_TELEMETRY);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const liveSensorReadingRef = useRef<{
    accel?: number;
    gyro?: number;
    mag?: number;
  }>({});

  const lastGpsUpdateAtRef = useRef<number | null>(null);

  // Last accepted GPS position used for distance calculations.
  const lastAcceptedGpsPositionRef = useRef<{
    lat: number;
    lng: number;
  } | null>(null);

  const lastAcceptedGpsTimestampRef = useRef<number | null>(null);

  // Require consecutive movement readings before counting movement.
  const movementCandidateCountRef = useRef(0);

  const journeyStartStatsRef = useRef({
    startDist: INITIAL_TELEMETRY.distanceTravelledKm,
    startOutage: 0,
    startDrDist: 0,
  });

  // Load persisted state from AsyncStorage on startup.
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

          if (parsed.driver) {
            setDriver({ ...DEFAULT_DRIVER, ...parsed.driver });
          }

          if (parsed.emergencyContact) {
            setEmergencyContact({
              ...DEFAULT_CONTACT,
              ...parsed.emergencyContact,
            });
          }

          if (parsed.preferences) {
            setPreferences({
              ...DEFAULT_PREFERENCES,
              ...parsed.preferences,
            });
          }

          if (parsed.settings) {
            setSettings({
              ...DEFAULT_SETTINGS,
              ...parsed.settings,
              theme: normalizeTheme(parsed.settings.theme),
            });
          }

          if (parsed.permissions) {
            setPermissions({
              ...DEFAULT_PERMISSIONS,
              ...parsed.permissions,
            });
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
        // Use default values if stored data cannot be loaded.
      } finally {
        if (active) setHydrated(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Check the actual location permission after loading saved data.
  useEffect(() => {
    if (!hydrated) return;

    let active = true;

    (async () => {
      try {
        const { status } =
          await Location.getForegroundPermissionsAsync();

        if (active) {
          setPermissions((prev) => ({
            ...prev,
            gnssLocation: status === 'granted',
          }));
        }
      } catch {
        if (active) {
          setPermissions((prev) => ({
            ...prev,
            gnssLocation: false,
          }));
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [hydrated]);

  // Save application data to AsyncStorage.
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
      // Ignore storage failures.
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

  // Attach native Expo IMU listeners when available and permitted.
  useEffect(() => {
    if (!permissions.motionImu) return;

    let active = true;

    let accelSub: { remove: () => void } | null = null;
    let gyroSub: { remove: () => void } | null = null;
    let magSub: { remove: () => void } | null = null;

    (async () => {
      try {
        const accelAvail = await Accelerometer.isAvailableAsync();

        if (accelAvail && active) {
          Accelerometer.setUpdateInterval(500);

          accelSub = Accelerometer.addListener(({ x, y, z }) => {
            const magnitudeG = Math.sqrt(x * x + y * y + z * z) * 9.81;

            liveSensorReadingRef.current.accel = Number(
              magnitudeG.toFixed(2)
            );
          });
        }
      } catch {
        // Ignore unsupported devices.
      }

      try {
        const gyroAvail = await Gyroscope.isAvailableAsync();

        if (gyroAvail && active) {
          Gyroscope.setUpdateInterval(500);

          gyroSub = Gyroscope.addListener(({ z }) => {
            liveSensorReadingRef.current.gyro = Number(
              ((z * 180) / Math.PI).toFixed(2)
            );
          });
        }
      } catch {
        // Ignore unsupported devices.
      }

      try {
        const magAvail = await Magnetometer.isAvailableAsync();

        if (magAvail && active) {
          Magnetometer.setUpdateInterval(800);

          magSub = Magnetometer.addListener(({ x, y }) => {
            const heading = Math.round(
              ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360
            );

            liveSensorReadingRef.current.mag = heading;
          });
        }
      } catch {
        // Ignore unsupported devices.
      }
    })();

    return () => {
      active = false;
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
        // Ignore speech synthesis failures.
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
          setScreen(
            fallback ??
              (role === 'driver'
                ? 'driver-dashboard'
                : 'receiver-dashboard')
          );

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

  // Android hardware back button support.
  useEffect(() => {
    const sub = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (history.length > 0) {
          goBack();
          return true;
        }

        return false;
      }
    );

    return () => sub.remove();
  }, [history.length, goBack]);

  // Update sensor readings. Do not invent movement during GPS outages.
  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry((prev) => {
        const liveSensors = liveSensorReadingRef.current;

        const accel =
          liveSensors.accel ??
          Number((9.81 + (Math.random() - 0.5) * 0.04).toFixed(2));

        const gyro =
          liveSensors.gyro ??
          Number(((Math.random() - 0.5) * 0.08).toFixed(2));

        const mag = liveSensors.mag ?? prev.headingDeg;

        if (prev.mode === 'dead-reckoning') {
          const nextOutage = prev.drOutageSeconds + 1;

          return {
            ...prev,
            speedKmh: 0,
            drOutageSeconds: nextOutage,
            drUncertaintyMeters: Math.min(
              180,
              Math.round(14 + nextOutage * 0.34)
            ),
            accelMagnitude: accel,
            gyroYawRate: gyro,
            magHeading: mag,
          };
        }

        return {
          ...prev,
          accelMagnitude: accel,
          gyroYawRate: gyro,
          magHeading: mag,
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Start live GPS tracking when a journey is active.
  useEffect(() => {
    if (
      !hydrated ||
      !permissions.gnssLocation ||
      !telemetry.isJourneyActive ||
      telemetry.mode === 'dead-reckoning'
    ) {
      return;
    }

    let active = true;
    let subscription: Location.LocationSubscription | null = null;

    (async () => {
      try {
        const { status } =
          await Location.getForegroundPermissionsAsync();

        if (status !== 'granted') {
          if (active) {
            setPermissions((prev) => ({
              ...prev,
              gnssLocation: false,
            }));
          }
          return;
        }

        const current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.BestForNavigation,
        });

        if (!active) return;

        const initialPosition = {
          lat: current.coords.latitude,
          lng: current.coords.longitude,
        };

        const initialTimestamp = current.timestamp || Date.now();

        lastGpsUpdateAtRef.current = Date.now();

        // Establish a starting point. Initial GPS fix is not movement.
        lastAcceptedGpsPositionRef.current = initialPosition;
        lastAcceptedGpsTimestampRef.current = initialTimestamp;
        movementCandidateCountRef.current = 0;

        setTelemetry((prev) => ({
          ...prev,
          currentPos: initialPosition,
          lastKnownGps: initialPosition,
          speedKmh: 0,
          headingDeg:
            current.coords.heading != null && current.coords.heading >= 0
              ? current.coords.heading
              : prev.headingDeg,
          gpsAccuracyMeters: current.coords.accuracy ?? 0,
          lastGpsFixTime: formatIstTime(),
        }));

        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.BestForNavigation,
            timeInterval: 1000,
            distanceInterval: 1,
          },
          (location) => {
            if (!active) return;

            const newPosition = {
              lat: location.coords.latitude,
              lng: location.coords.longitude,
            };

            const timestamp = location.timestamp || Date.now();
            const accuracy = location.coords.accuracy ?? 999;
            const reportedSpeed = location.coords.speed;

            lastGpsUpdateAtRef.current = Date.now();

            let filteredSpeed = 0;
            let addedDistance = 0;

            const previousPosition =
              lastAcceptedGpsPositionRef.current;

            const previousTimestamp =
              lastAcceptedGpsTimestampRef.current;

            // Ignore fixes with very poor accuracy for movement calculations.
            if (
              previousPosition &&
              previousTimestamp !== null &&
              accuracy <= 35
            ) {
              const travelledKm = distanceBetweenKm(
                previousPosition,
                newPosition
              );

              const travelledMeters = travelledKm * 1000;

              // Require movement beyond the expected GPS error radius.
              const movementThreshold = Math.max(
                15,
                Math.min(35, accuracy * 1.5)
              );

              if (travelledMeters >= movementThreshold) {
                movementCandidateCountRef.current += 1;

                // Confirm movement across consecutive GPS readings.
                if (movementCandidateCountRef.current >= 2) {
                  const elapsedSeconds = Math.max(
                    (timestamp - previousTimestamp) / 1000,
                    1
                  );

                  const calculatedSpeed =
                    (travelledKm * 3600) / elapsedSeconds;

                  const reportedSpeedIsStationary =
                    reportedSpeed !== null &&
                    reportedSpeed !== undefined &&
                    Number.isFinite(reportedSpeed) &&
                    reportedSpeed < 0.8;

                  const validCalculatedSpeed =
                    calculatedSpeed >= 2 &&
                    calculatedSpeed <= 160;

                  if (
                    validCalculatedSpeed &&
                    !reportedSpeedIsStationary
                  ) {
                    filteredSpeed = Math.min(
                      160,
                      Math.max(0, calculatedSpeed)
                    );

                    addedDistance = travelledKm;

                    lastAcceptedGpsPositionRef.current = newPosition;
                    lastAcceptedGpsTimestampRef.current = timestamp;
                  }

                  movementCandidateCountRef.current = 0;
                }
              } else {
                // Small coordinate changes are treated as GPS drift.
                movementCandidateCountRef.current = 0;
              }
            } else {
              movementCandidateCountRef.current = 0;
            }

            setTelemetry((prev) => ({
              ...prev,
              currentPos: newPosition,
              lastKnownGps: newPosition,
              speedKmh: filteredSpeed,
              distanceTravelledKm: Number(
                (prev.distanceTravelledKm + addedDistance).toFixed(3)
              ),
              gpsAccuracyMeters: accuracy,
              headingDeg:
                location.coords.heading != null &&
                location.coords.heading >= 0
                  ? location.coords.heading
                  : prev.headingDeg,
              lastGpsFixTime: formatIstTime(),
            }));
          }
        );

        if (!active) {
          subscription.remove();
          subscription = null;
        }
      } catch {
        if (active) {
          showToast('Unable to obtain GPS location. Check device settings.');
        }
      }
    })();

    return () => {
      active = false;
      subscription?.remove();
      lastGpsUpdateAtRef.current = null;
      movementCandidateCountRef.current = 0;
    };
  }, [
    hydrated,
    permissions.gnssLocation,
    telemetry.isJourneyActive,
    telemetry.mode,
    showToast,
  ]);

  // Automatically switch to dead reckoning if GPS updates stop.
  useEffect(() => {
    if (
      !telemetry.isJourneyActive ||
      !permissions.gnssLocation ||
      telemetry.mode === 'dead-reckoning' ||
      !preferences.autoDeadReckoning
    ) {
      return;
    }

    const interval = setInterval(() => {
      const lastUpdate = lastGpsUpdateAtRef.current;

      if (lastUpdate == null) return;

      const elapsedSeconds = (Date.now() - lastUpdate) / 1000;

      if (elapsedSeconds >= preferences.gpsTimeoutSeconds) {
        setTelemetry((prev) => {
          if (
            !prev.isJourneyActive ||
            prev.mode === 'dead-reckoning'
          ) {
            return prev;
          }

          return {
            ...prev,
            mode: 'dead-reckoning',
            speedKmh: 0,
            satellites: 0,
            drOutageSeconds: 0,
            drDistanceKm: 0,
            drUncertaintyMeters: 14,
          };
        });

        showToast('GPS signal lost. Switching to Dead Reckoning.');
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [
    telemetry.isJourneyActive,
    telemetry.mode,
    permissions.gnssLocation,
    preferences.autoDeadReckoning,
    preferences.gpsTimeoutSeconds,
    showToast,
  ]);

  const requestGnssPermission = useCallback(async () => {
    try {
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      const granted = status === 'granted';

      setPermissions((prev) => ({
        ...prev,
        gnssLocation: granted,
      }));

      showToast(
        granted
          ? 'Location permission granted'
          : 'Location permission denied'
      );

      return granted;
    } catch {
      setPermissions((prev) => ({
        ...prev,
        gnssLocation: false,
      }));

      showToast('Unable to request location permission.');
      return false;
    }
  }, [showToast]);

  const setNavMode = useCallback(
    (mode: NavMode) => {
      setTelemetry((prev) => ({
        ...prev,
        mode,
        satellites:
          mode === 'dead-reckoning' ? 0 : prev.satellites,
        speedKmh:
          mode === 'dead-reckoning' ? 0 : prev.speedKmh,
      }));

      if (mode === 'dead-reckoning') {
        showToast('Switched to Dead Reckoning estimation');
      } else if (mode === 'fusion') {
        showToast('Sensor Fusion mode selected');
      } else {
        showToast('GPS mode selected');
      }
    },
    [showToast]
  );

  const startJourney = useCallback(async () => {
    let hasPermission = permissions.gnssLocation;

    if (!hasPermission) {
      hasPermission = await requestGnssPermission();
    }

    if (!hasPermission) {
      showToast('Location permission is required to start tracking.');
      return;
    }

    lastAcceptedGpsPositionRef.current = null;
    lastAcceptedGpsTimestampRef.current = null;
    movementCandidateCountRef.current = 0;

    setTelemetry((prev) => {
      journeyStartStatsRef.current = {
        startDist: prev.distanceTravelledKm,
        startOutage:
          prev.mode === 'dead-reckoning' ? prev.drOutageSeconds : 0,
        startDrDist:
          prev.mode === 'dead-reckoning' ? prev.drDistanceKm : 0,
      };

      return {
        ...prev,
        isJourneyActive: true,
        speedKmh: 0,
        mode:
          prev.mode === 'dead-reckoning'
            ? 'dead-reckoning'
            : preferences.kalmanSensorFusion
              ? 'fusion'
              : 'gps',
      };
    });

    showToast('Live navigation started');
  }, [
    permissions.gnssLocation,
    requestGnssPermission,
    preferences.kalmanSensorFusion,
    showToast,
  ]);

  const stopJourney = useCallback(() => {
    setTelemetry((prev) => {
      if (prev.isJourneyActive) {
        const tripDist = Math.max(
          0,
          Number(
            (prev.distanceTravelledKm -
              journeyStartStatsRef.current.startDist).toFixed(1)
          )
        );

        const newTrip: JourneyRecord = {
          id: `trip-${Date.now()}`,
          corridor: 'Live Journey',
          dateLabel: formatIstTime(),
          durationMin: Math.max(1, Math.round(tripDist * 1.4)),
          status: 'completed',
          distanceKm: tripDist,
          outageSeconds: Math.max(
            0,
            prev.drOutageSeconds -
              journeyStartStatsRef.current.startOutage
          ),
          drDistanceKm: Math.max(
            0,
            Number(
              (prev.drDistanceKm -
                journeyStartStatsRef.current.startDrDist).toFixed(2)
            )
          ),
        };

        setJourneys((current) => [newTrip, ...current]);
      }

      return {
        ...prev,
        isJourneyActive: false,
        mode: 'gps',
        speedKmh: 0,
      };
    });

    lastGpsUpdateAtRef.current = null;
    lastAcceptedGpsPositionRef.current = null;
    lastAcceptedGpsTimestampRef.current = null;
    movementCandidateCountRef.current = 0;

    showToast('Journey stopped and saved to History');
  }, [showToast]);

  const simulateTunnelLoss = useCallback(() => {
    setTelemetry((prev) => ({
      ...prev,
      mode: 'dead-reckoning',
      isJourneyActive: true,
      speedKmh: 0,
      satellites: 0,
      drOutageSeconds: 0,
      drDistanceKm: 0,
      drUncertaintyMeters: 14,
    }));

    speakAlert(
      'GPS signal lost. Switching to intelligent dead reckoning.'
    );

    navigate('gps-signal-lost', { direction: 'forward' });
  }, [navigate, speakAlert]);

  const restoreGpsSignal = useCallback(() => {
    lastAcceptedGpsPositionRef.current = null;
    lastAcceptedGpsTimestampRef.current = null;
    movementCandidateCountRef.current = 0;

    setTelemetry((prev) => ({
      ...prev,
      mode: preferences.kalmanSensorFusion ? 'fusion' : 'gps',
      speedKmh: 0,
      tunnelRemainingMeters: 400,
    }));

    speakAlert('GPS signal restored.');
    showToast('GPS signal restored. Waiting for a fresh GPS fix.');

    navigate('live-navigation', { direction: 'back' });
  }, [
    navigate,
    preferences.kalmanSensorFusion,
    showToast,
    speakAlert,
  ]);

  const dispatchSosAlert = useCallback(
    (note?: string): EmergencyAlert => {
      const alertId = `MX-${Math.floor(
        1000 + Math.random() * 8999
      )}`;

      const now = new Date();

      const nowTime = `${String(now.getHours()).padStart(
        2,
        '0'
      )}:${String(now.getMinutes()).padStart(2, '0')}`;

      const newAlert: EmergencyAlert = {
        id: alertId,
        title: 'Vehicle Breakdown Reported',
        corridor:
          telemetry.mode === 'dead-reckoning'
            ? 'GPS Outage Corridor'
            : 'Live GPS Corridor',
        driverName: driver.name,
        vehicle: `${driver.vehicleModel} • ${driver.vehicleColor}`,
        plate: driver.plateNumber,
        driverPhone: driver.phone,
        timestampLabel: `${formatIstTime()} • ${nowTime}`,
        timeAgo: 'Just now',
        lastGpsFixTime: telemetry.lastGpsFixTime,
        outageLabel:
          telemetry.mode === 'dead-reckoning'
            ? `${formatDuration(telemetry.drOutageSeconds)} ago`
            : 'Live GPS fix',
        lastGps: telemetry.lastKnownGps,
        estimatedPos:
          telemetry.mode === 'dead-reckoning'
            ? telemetry.currentPos
            : telemetry.lastKnownGps,
        uncertaintyMeters:
          telemetry.mode === 'dead-reckoning'
            ? telemetry.drUncertaintyMeters
            : telemetry.gpsAccuracyMeters,
        headingDeg: telemetry.headingDeg,
        distSinceLossKm:
          telemetry.mode === 'dead-reckoning'
            ? telemetry.drDistanceKm
            : 0,
        resolved: false,
        customNote: note,
      };

      setAlerts((prev) => [newAlert, ...prev]);
      setActiveAlertId(alertId);

      const sosTrip: JourneyRecord = {
        id: `trip-${Date.now()}`,
        corridor: newAlert.corridor,
        dateLabel: formatIstTime(),
        durationMin: 1,
        status: 'sos',
        distanceKm: Number(
          telemetry.distanceTravelledKm.toFixed(1)
        ),
        outageSeconds:
          telemetry.mode === 'dead-reckoning'
            ? telemetry.drOutageSeconds
            : 0,
        drDistanceKm:
          telemetry.mode === 'dead-reckoning'
            ? telemetry.drDistanceKm
            : 0,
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
      setAlerts((prev) =>
        prev.map((alert) =>
          alert.id === id
            ? { ...alert, resolved: !alert.resolved }
            : alert
        )
      );

      showToast('Alert status updated');
    },
    [showToast]
  );

  const updateDriver = useCallback(
    (patch: Partial<DriverProfile>) => {
      setDriver((prev) => ({ ...prev, ...patch }));
    },
    []
  );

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

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const toggleTheme = useCallback(() => {
    setSettings((prev) => {
      const next = getNextTheme(prev.theme);

      showToast(
        next === 'light'
          ? 'Light mode enabled'
          : 'Dark mode enabled'
      );

      return { ...prev, theme: next };
    });
  }, [showToast]);

  const updatePermissions = useCallback(
    (patch: Partial<PermissionState>) => {
      setPermissions((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const activeAlert = useMemo(
    () =>
      alerts.find((alert) => alert.id === activeAlertId) ??
      alerts[0],
    [alerts, activeAlertId]
  );

  const colors = useMemo(
    () => getThemeColors(settings.theme),
    [settings.theme]
  );

  const formatSpeed = useCallback(
    (kmh: number) => formatSpeedValue(kmh, preferences.units),
    [preferences.units]
  );

  const formatDistKm = useCallback(
    (km: number) => formatDistanceKm(km, preferences.units),
    [preferences.units]
  );

  const formatUncertainty = useCallback(
    (meters: number) =>
      formatUncertaintyMeters(meters, preferences.units),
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

  return (
    <MaptrixContext.Provider value={value}>
      {children}
    </MaptrixContext.Provider>
  );
};

export function useMaptrix(): MaptrixContextValue {
  const ctx = useContext(MaptrixContext);

  if (!ctx) {
    throw new Error(
      'useMaptrix must be used inside MaptrixProvider'
    );
  }

  return ctx;
}
