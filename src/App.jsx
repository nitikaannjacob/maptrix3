/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { NavisafeProvider, useNavisafe } from './context/NavisafeContext.jsx';
import { WelcomeScreen } from './screens/WelcomeScreen.jsx';
import { DriverDashboardScreen } from './screens/DriverDashboardScreen.jsx';
import { LiveNavigationScreen } from './screens/LiveNavigationScreen.jsx';
import { GpsSignalLostScreen } from './screens/GpsSignalLostScreen.jsx';
import { EmergencySosConfirmScreen } from './screens/EmergencySosConfirmScreen.jsx';
import { EmergencyMessagePreviewScreen } from './screens/EmergencyMessagePreviewScreen.jsx';
import { JourneyHistoryScreen } from './screens/JourneyHistoryScreen.jsx';
import { ReceiverDashboardScreen } from './screens/ReceiverDashboardScreen.jsx';
import { EmergencyAlertDetailsScreen } from './screens/EmergencyAlertDetailsScreen.jsx';
import { EmergencyLocationMapScreen } from './screens/EmergencyLocationMapScreen.jsx';
import { UserProfileScreen } from './screens/UserProfileScreen.jsx';
import { EmergencyContactScreen } from './screens/EmergencyContactScreen.jsx';
import { SettingsScreen } from './screens/SettingsScreen.jsx';
import { PermissionsSensorScreen } from './screens/PermissionsSensorScreen.jsx';
import { NavigationPreferencesScreen } from './screens/NavigationPreferencesScreen.jsx';
import { AboutNavisafeScreen } from './screens/AboutNavisafeScreen.jsx';
import { MaterialIcon } from './components/MaterialIcon.jsx';

const ScreenRenderer = () => {
  const { screen, transitionDirection, toastMessage } = useNavisafe();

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
        return <AboutNavisafeScreen />;
      default:
        return <WelcomeScreen />;
    }
  };

  const variants = {
    initial: (dir) => ({
      opacity: 0,
      x: dir === 'forward' ? 24 : dir === 'back' ? -24 : 0,
    }),
    animate: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.24,
        ease: [0.2, 0, 0, 1],
      },
    },
    exit: (dir) => ({
      opacity: 0,
      x: dir === 'forward' ? -16 : dir === 'back' ? 16 : 0,
      transition: {
        duration: 0.16,
        ease: [0.3, 0, 1, 1],
      },
    }),
  };

  return (
    <div className="min-h-screen w-full bg-surface-container-lowest flex justify-center">
      <div className="relative w-full max-w-[390px] min-h-screen bg-surface md:border-x md:border-outline-variant/40 md:shadow-2xl overflow-x-hidden">
        <AnimatePresence mode="wait" custom={transitionDirection}>
          <motion.div
            key={screen}
            custom={transitionDirection}
            variants={variants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-full min-h-screen"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>

        {/* Non-intrusive Feedback Toast */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.18 } }}
              exit={{ opacity: 0, y: 8, transition: { duration: 0.14 } }}
              role="status"
              aria-live="polite"
              className="fixed bottom-20 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[358px] z-50 rounded-md bg-surface-container-highest border border-primary/40 px-3.5 py-2.5 shadow-xl flex items-center gap-2.5 pointer-events-none"
            >
              <MaterialIcon name="info" className="text-primary text-[18px] shrink-0" />
              <span className="text-body-md text-on-surface">{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <NavisafeProvider>
        <ScreenRenderer />
      </NavisafeProvider>
    </MotionConfig>
  );
}
