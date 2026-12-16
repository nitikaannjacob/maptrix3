import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatCoord, useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { Avatar } from '../components/Avatar';
import { BottomNav } from '../components/BottomNav';
import { MaterialIcon } from '../components/MaterialIcon';
import { ReceiverPreviewMapSvg } from '../components/TacticalMapSvg';
import { ThemeToggleButton } from '../components/ThemeToggleButton';

export const ReceiverDashboardScreen: React.FC = () => {
  const {
    driver,
    emergencyContact,
    alerts,
    activeAlert,
    setActiveAlertId,
    navigate,
    formatUncertainty,
    settings,
    colors,
  } = useMaptrix();

  const insets = useSafeAreaInsets();
  const unresolvedCount = alerts.filter((a) => !a.resolved).length;

  return (
    <View style={[styles.root, { backgroundColor: colors.surface }]}>
      {/* Top Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.surfaceContainerLow,
            borderBottomColor: colors.outlineVariant,
            paddingTop: Math.max(14, insets.top + 8),
          },
        ]}
      >
        <View style={styles.headerLeft}>
          <Avatar
            src={emergencyContact.avatarUrl}
            name={emergencyContact.name}
            size={44}
            borderColor={colors.primary}
          />
          <View style={styles.headerTextWrap}>
            <Text style={[styles.modeLabel, { color: colors.onSurfaceVariant }]}>
              Emergency Contact Mode
            </Text>
            <Text style={[styles.welcomeName, { color: colors.onSurface }]} numberOfLines={1}>
              Welcome, {emergencyContact.name}
            </Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <ThemeToggleButton />
          <View style={[styles.activePill, { backgroundColor: colors.gpsContainer }]}>
            <View style={[styles.dot, { backgroundColor: colors.gps }]} />
            <Text style={[styles.activeText, { color: colors.onGpsContainer }]}>Active</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Recent Emergency Alert Banner */}
        <Pressable
          onPress={() => {
            setActiveAlertId(activeAlert.id);
            navigate('alert-details', { direction: 'forward' });
          }}
          style={[
            styles.alertBanner,
            {
              backgroundColor: activeAlert.resolved
                ? colors.surfaceContainer
                : colors.errorContainer,
              borderColor: activeAlert.resolved ? colors.outlineVariant : colors.error,
            },
          ]}
        >
          <MaterialIcon
            name={activeAlert.resolved ? 'check_circle' : 'sos'}
            size={24}
            color={activeAlert.resolved ? colors.gps : colors.error}
          />
          <View style={styles.alertBody}>
            <View style={styles.alertTitleRow}>
              <Text
                style={[
                  styles.alertTitle,
                  { color: activeAlert.resolved ? colors.onSurface : colors.onErrorContainer },
                ]}
              >
                {activeAlert.resolved ? 'Breakdown Alert Resolved' : activeAlert.title}
              </Text>
              <Text
                style={[
                  styles.timeAgo,
                  {
                    color: activeAlert.resolved ? colors.onSurfaceVariant : colors.onErrorContainer,
                    fontFamily: MONO_FONT,
                  },
                ]}
              >
                {activeAlert.timeAgo}
              </Text>
            </View>
            <Text
              style={[
                styles.alertSub,
                { color: activeAlert.resolved ? colors.onSurfaceVariant : colors.onErrorContainer },
              ]}
            >
              {activeAlert.driverName} • {activeAlert.corridor}. Tap to view estimated location.
            </Text>
          </View>
          <MaterialIcon
            name="chevron_right"
            size={20}
            color={activeAlert.resolved ? colors.onSurfaceVariant : colors.onErrorContainer}
          />
        </Pressable>

        {/* Map Preview Card */}
        <View
          style={[
            styles.mapSection,
            { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
          ]}
        >
          <View style={[styles.mapWrap, { backgroundColor: colors.surfaceContainerLowest }]}>
            <ReceiverPreviewMapSvg
              theme={settings.theme}
              highContrast={settings.highContrastNightMap}
            />
            <Pressable
              onPress={() => {
                setActiveAlertId(activeAlert.id);
                navigate('emergency-map', { direction: 'forward' });
              }}
              style={[
                styles.openMapBtn,
                { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
              ]}
            >
              <MaterialIcon name="map" size={16} color={colors.primary} />
              <Text style={[styles.openMapText, { color: colors.primary }]}>Open Full Map</Text>
            </Pressable>
          </View>
          <View style={styles.mapFooter}>
            <Text style={[styles.estLabel, { color: colors.onSurfaceVariant }]}>
              Est. Position ({formatUncertainty(activeAlert.uncertaintyMeters)})
            </Text>
            <Text
              style={[styles.estCoord, { color: colors.deadReckoning, fontFamily: MONO_FONT }]}
            >
              {formatCoord(activeAlert.estimatedPos.lat, activeAlert.estimatedPos.lng)}
            </Text>
          </View>
        </View>

        {/* Registered Drivers */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: colors.onSurface }]}>
              Registered Drivers
            </Text>
            <Pressable onPress={() => navigate('emergency-contact', { direction: 'forward' })}>
              <Text style={[styles.manageLink, { color: colors.primary }]}>+ Manage</Text>
            </Pressable>
          </View>

          <View
            style={[
              styles.driverCard,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <Avatar
              src={driver.avatarUrl}
              name={driver.name}
              size={44}
              borderColor={unresolvedCount > 0 ? colors.error : colors.gps}
            />
            <View style={styles.driverInfo}>
              <Text style={[styles.driverNameCard, { color: colors.onSurface }]}>
                {driver.name}
              </Text>
              <Text
                style={[
                  styles.driverPlate,
                  { color: colors.onSurfaceVariant, fontFamily: MONO_FONT },
                ]}
              >
                {driver.plateNumber} • {driver.vehicleModel}
              </Text>
            </View>
            <View
              style={[
                styles.driverBadge,
                {
                  backgroundColor:
                    unresolvedCount > 0 ? colors.errorContainer : colors.gpsContainer,
                },
              ]}
            >
              <Text
                style={[
                  styles.driverBadgeText,
                  {
                    color: unresolvedCount > 0 ? colors.onErrorContainer : colors.onGpsContainer,
                  },
                ]}
              >
                {unresolvedCount > 0 ? 'SOS Alert' : 'Safe'}
              </Text>
            </View>
          </View>
        </View>

        {/* Emergency History */}
        <View style={styles.sectionBlock}>
          <Text style={[styles.sectionTitle, { color: colors.onSurface }]}>Emergency History</Text>
          {alerts.map((item) => (
            <View
              key={item.id}
              style={[
                styles.historyCard,
                { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
              ]}
            >
              <View style={styles.historyBody}>
                <Text style={[styles.historyTitle, { color: colors.onSurface }]}>
                  {item.corridor} SOS {item.resolved ? '(Resolved)' : ''}
                </Text>
                <Text
                  style={[
                    styles.historyTime,
                    { color: colors.onSurfaceVariant, fontFamily: MONO_FONT },
                  ]}
                >
                  {item.timestampLabel}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  setActiveAlertId(item.id);
                  navigate('alert-details', { direction: 'forward' });
                }}
                style={styles.inspectBtn}
              >
                <Text style={[styles.inspectText, { color: colors.primary }]}>Inspect</Text>
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>

      <BottomNav variant="receiver" active="monitor" />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  headerTextWrap: {
    flex: 1,
  },
  modeLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  welcomeName: {
    fontSize: 17,
    fontWeight: '700',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  activeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  alertBanner: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  alertBody: {
    flex: 1,
    gap: 4,
  },
  alertTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  alertTitle: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  timeAgo: {
    fontSize: 11,
  },
  alertSub: {
    fontSize: 13,
    lineHeight: 18,
  },
  mapSection: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  mapWrap: {
    height: 176,
    position: 'relative',
  },
  openMapBtn: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  openMapText: {
    fontSize: 11,
    fontWeight: '700',
  },
  mapFooter: {
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  estLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  estCoord: {
    fontSize: 11,
  },
  sectionBlock: {
    gap: 10,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  manageLink: {
    fontSize: 12,
    fontWeight: '700',
  },
  driverCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  driverInfo: {
    flex: 1,
    gap: 2,
  },
  driverNameCard: {
    fontSize: 16,
    fontWeight: '700',
  },
  driverPlate: {
    fontSize: 11,
  },
  driverBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  driverBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  historyCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  historyBody: {
    flex: 1,
    gap: 2,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  historyTime: {
    fontSize: 11,
  },
  inspectBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  inspectText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
