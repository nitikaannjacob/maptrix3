import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaptrixProvider, useMaptrix } from './src/context/MaptrixContext';
import { MaterialIcon } from './src/components/MaterialIcon';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { DriverDashboardScreen } from './src/screens/DriverDashboardScreen';
import { LiveNavigationScreen } from './src/screens/LiveNavigationScreen';
import { GpsSignalLostScreen } from './src/screens/GpsSignalLostScreen';
import { EmergencySosConfirmScreen } from './src/screens/EmergencySosConfirmScreen';
import { EmergencyMessagePreviewScreen } from './src/screens/EmergencyMessagePreviewScreen';
import { JourneyHistoryScreen } from './src/screens/JourneyHistoryScreen';
import { ReceiverDashboardScreen } from './src/screens/ReceiverDashboardScreen';
import { EmergencyAlertDetailsScreen } from './src/screens/EmergencyAlertDetailsScreen';
import { EmergencyLocationMapScreen } from './src/screens/EmergencyLocationMapScreen';
import { UserProfileScreen } from './src/screens/UserProfileScreen';
import { EmergencyContactScreen } from './src/screens/EmergencyContactScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { PermissionsSensorScreen } from './src/screens/PermissionsSensorScreen';
import { NavigationPreferencesScreen } from './src/screens/NavigationPreferencesScreen';
import { AboutMaptrixScreen } from './src/screens/AboutMaptrixScreen';

const ScreenRenderer: React.FC = () => {
  const { screen, transitionDirection, toastMessage, theme, colors } = useMaptrix();
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const startOffset =
      transitionDirection === 'forward' ? 18 : transitionDirection === 'back' ? -18 : 0;
    fadeAnim.setValue(0.85);
    slideAnim.setValue(startOffset);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [screen, transitionDirection, fadeAnim, slideAnim]);

  const renderScreen = () => {
    switch (screen) {
      case 'welcome':
        return <WelcomeScreen />;
      case 'driver-dashboard':
        return <DriverDashboardScreen />;
      case 'live-navigation':
        return <LiveNavigationScreen />;
      case 'gps-signal-lost':
        return <GpsSignalLostScreen />;
      case 'sos-confirm':
        return <EmergencySosConfirmScreen />;
      case 'sos-preview':
        return <EmergencyMessagePreviewScreen />;
      case 'journey-history':
        return <JourneyHistoryScreen />;
      case 'receiver-dashboard':
        return <ReceiverDashboardScreen />;
      case 'alert-details':
        return <EmergencyAlertDetailsScreen />;
      case 'emergency-map':
        return <EmergencyLocationMapScreen />;
      case 'profile':
        return <UserProfileScreen />;
      case 'emergency-contact':
        return <EmergencyContactScreen />;
      case 'settings':
        return <SettingsScreen />;
      case 'permissions':
        return <PermissionsSensorScreen />;
      case 'nav-preferences':
        return <NavigationPreferencesScreen />;
      case 'about':
        return <AboutMaptrixScreen />;
      default:
        return <WelcomeScreen />;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <Animated.View
        style={[
          styles.animatedScreen,
          {
            opacity: fadeAnim,
            transform: [{ translateX: slideAnim }],
          },
        ]}
      >
        {renderScreen()}
      </Animated.View>

      {toastMessage ? (
        <View
          pointerEvents="none"
          style={[
            styles.toast,
            {
              bottom: Math.max(82, insets.bottom + 72),
              backgroundColor: colors.surfaceContainerHighest,
              borderColor: colors.primary,
            },
          ]}
        >
          <MaterialIcon name="info" size={18} color={colors.primary} />
          <Text style={[styles.toastText, { color: colors.onSurface }]}>{toastMessage}</Text>
        </View>
      ) : null}
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <MaptrixProvider>
        <ScreenRenderer />
      </MaptrixProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  animatedScreen: {
    flex: 1,
  },
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    elevation: 6,
  },
  toastText: {
    fontSize: 13,
    flex: 1,
  },
});
