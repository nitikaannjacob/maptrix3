export type ScreenId =
  | 'welcome'
  | 'driver-dashboard'
  | 'live-navigation'
  | 'gps-signal-lost'
  | 'sos-confirm'
  | 'sos-preview'
  | 'journey-history'
  | 'receiver-dashboard'
  | 'alert-details'
  | 'emergency-map'
  | 'profile'
  | 'emergency-contact'
  | 'settings'
  | 'permissions'
  | 'nav-preferences'
  | 'about';

export type UserRole = 'driver' | 'receiver';

export type NavMode = 'gps' | 'dead-reckoning' | 'fusion';

export type ThemeMode = 'dark' | 'light';

export type TransitionDirection = 'forward' | 'back' | 'tab';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface DriverProfile {
  name: string;
  phone: string;
  vehicleModel: string;
  vehicleColor: string;
  plateNumber: string;
  avatarUrl: string;
}

export interface EmergencyContact {
  name: string;
  phone: string;
  relationship: string;
  includeUncertaintyRadius: boolean;
  avatarUrl: string;
}

export interface JourneyRecord {
  id: string;
  corridor: string;
  dateLabel: string;
  durationMin: number;
  status: 'sos' | 'completed';
  distanceKm: number;
  outageSeconds: number;
  drDistanceKm: number;
  sosRecipient?: string;
  alertId?: string;
}

export interface EmergencyAlert {
  id: string;
  title: string;
  corridor: string;
  driverName: string;
  vehicle: string;
  plate: string;
  driverPhone: string;
  timestampLabel: string;
  timeAgo: string;
  lastGpsFixTime: string;
  outageLabel: string;
  lastGps: LatLng;
  estimatedPos: LatLng;
  uncertaintyMeters: number;
  headingDeg: number;
  distSinceLossKm: number;
  resolved: boolean;
  customNote?: string;
}

export interface NavigationPreferences {
  autoDeadReckoning: boolean;
  kalmanSensorFusion: boolean;
  showUncertaintyHalo: boolean;
  units: 'metric' | 'imperial';
  gpsTimeoutSeconds: number;
}

export interface AppSettings {
  theme: ThemeMode;
  voiceTunnelAlerts: boolean;
  highContrastNightMap: boolean;
}

export interface PermissionState {
  gnssLocation: boolean;
  motionImu: boolean;
  smsIntent: boolean;
}

export interface TelemetryState {
  mode: NavMode;
  isJourneyActive: boolean;
  speedKmh: number;
  distanceTravelledKm: number;
  satellites: number;
  gpsAccuracyMeters: number;
  headingDeg: number;
  tunnelRemainingMeters: number;
  currentPos: LatLng;
  lastKnownGps: LatLng;
  lastGpsFixTime: string;
  drOutageSeconds: number;
  drDistanceKm: number;
  drUncertaintyMeters: number;
  routeProgress: number;
  accelMagnitude: number;
  gyroYawRate: number;
  magHeading: number;
}
