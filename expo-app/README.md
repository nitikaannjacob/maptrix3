# MAPTRIX — React Native + Expo (TypeScript)

**Navigate Beyond Signal.**
Standalone React Native + Expo SDK 52 (TypeScript) project for MAPTRIX — GNSS-denied navigation, inertial dead reckoning telemetry, Kalman sensor fusion, Light & Dark theme support, and offline-capable SOS SMS dispatch.

## Running the Expo Project

```bash
cd expo-app
npm install
npx expo start
```

Press `a` for Android emulator, `i` for iOS simulator, `w` for web, or scan the QR code with Expo Go.

## Native Integrations Used

- `expo-location`: Foreground GNSS permission status and live request flow (`PermissionsSensorScreen`).
- `expo-sensors`: `Accelerometer`, `Gyroscope`, and `Magnetometer` listeners with simulation fallback.
- `expo-sms` & `Linking`: Pre-filled SOS SMS breakdown composer (`EmergencyMessagePreviewScreen`) plus Maps & Phone call actions (`EmergencyAlertDetailsScreen`).
- `expo-speech`: Spoken tunnel entry & GPS recovery announcements.
- `expo-clipboard`: Copy emergency SMS payload to device clipboard.
- `@react-native-async-storage/async-storage`: Persistent state for role, driver/contact profile, journeys, alerts, preferences, and Light/Dark theme.
- `react-native-svg` & `@expo/vector-icons`: Vector tactical maps and Material icons across all 16 screens.
