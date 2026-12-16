import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMaptrix } from '../context/MaptrixContext';
import { MaterialIcon } from './MaterialIcon';
import type { ScreenId, UserRole } from '../types/maptrix';

interface BottomNavProps {
  variant: UserRole;
  active: 'dashboard' | 'navigate' | 'history' | 'profile' | 'monitor' | 'alerts';
}

export const BottomNav: React.FC<BottomNavProps> = ({ variant, active }) => {
  const { navigate, telemetry, alerts, colors } = useMaptrix();
  const insets = useSafeAreaInsets();
  const activeAlertsCount = alerts.filter((a) => !a.resolved).length;

  const go = (to: ScreenId) => {
    navigate(to, { direction: 'tab' });
  };

  const renderTab = (
    key: string,
    label: string,
    icon: React.ComponentProps<typeof MaterialIcon>['name'],
    isActive: boolean,
    onPress: () => void,
    badge?: boolean
  ) => (
    <Pressable
      key={key}
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      style={({ pressed }) => [
        styles.tab,
        {
          backgroundColor: isActive ? colors.surfaceContainerHigh : 'transparent',
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View style={styles.iconWrap}>
        <MaterialIcon
          name={icon}
          size={22}
          color={isActive ? colors.primary : colors.onSurfaceVariant}
        />
        {badge ? (
          <View style={[styles.badgeDot, { backgroundColor: colors.errorBright }]} />
        ) : null}
      </View>
      <Text
        style={[
          styles.label,
          { color: isActive ? colors.primary : colors.onSurfaceVariant },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surfaceContainerLow,
          borderTopColor: colors.outlineVariant,
          paddingBottom: Math.max(8, insets.bottom),
        },
      ]}
    >
      {variant === 'receiver' ? (
        <>
          {renderTab('monitor', 'Monitor', 'shield_person', active === 'monitor', () =>
            go('receiver-dashboard')
          )}
          {renderTab(
            'alerts',
            'Alerts',
            'notifications_active',
            active === 'alerts',
            () => go('alert-details'),
            activeAlertsCount > 0
          )}
          {renderTab('profile', 'Profile', 'person', active === 'profile', () => go('profile'))}
        </>
      ) : (
        <>
          {renderTab('dashboard', 'Dashboard', 'dashboard', active === 'dashboard', () =>
            go('driver-dashboard')
          )}
          {renderTab('navigate', 'Navigate', 'navigation', active === 'navigate', () =>
            go(telemetry.mode === 'dead-reckoning' ? 'gps-signal-lost' : 'live-navigation')
          )}
          {renderTab('history', 'History', 'history', active === 'history', () =>
            go('journey-history')
          )}
          {renderTab('profile', 'Profile', 'person', active === 'profile', () => go('profile'))}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingHorizontal: 8,
    paddingTop: 6,
    gap: 4,
  },
  tab: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    gap: 2,
  },
  iconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDot: {
    position: 'absolute',
    top: -1,
    right: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
  },
});
