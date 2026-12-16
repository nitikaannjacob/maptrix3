import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatCoord, useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { Avatar } from '../components/Avatar';
import { BottomNav } from '../components/BottomNav';
import { MaterialIcon } from '../components/MaterialIcon';
import { DashboardMapSvg } from '../components/TacticalMapSvg';
import { ThemeToggleButton } from '../components/ThemeToggleButton';

export const DriverDashboardScreen: React.FC = () => {
  const {
    driver,
    telemetry,
    settings,
    preferences,
    colors,
    navigate,
    setNavMode,
    startJourney,
    stopJourney,
    simulateTunnelLoss,
    formatSpeed,
    formatUncertainty,
  } = useMaptrix();

  const insets = useSafeAreaInsets();
  const speed = formatSpeed(telemetry.speedKmh);
  const accuracyLabel =
    telemetry.mode === 'dead-reckoning'
      ? `${formatUncertainty(telemetry.drUncertaintyMeters)} (Estimated)`
      : `${formatUncertainty(telemetry.gpsAccuracyMeters)} (Illustrative)`;

  const modeColor =
    telemetry.mode === 'dead-reckoning'
      ? colors.deadReckoning
      : telemetry.mode === 'fusion'
      ? colors.fusion
      : colors.gps;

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
        <View style={styles.profileLeft}>
          <Pressable
            onPress={() => navigate('profile', { direction: 'tab' })}
            accessibilityLabel="Open driver profile"
          >
            <Avatar src={driver.avatarUrl} name={driver.name} size={44} borderColor={colors.primary} />
          </Pressable>
          <View>
            <Text style={[styles.greeting, { color: colors.onSurfaceVariant }]}>
              Good afternoon, Driver
            </Text>
            <Text style={[styles.driverName, { color: colors.onSurface }]}>{driver.name}</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <ThemeToggleButton />
          <Pressable
            onPress={() => navigate('settings', { direction: 'forward' })}
            accessibilityLabel="Open settings"
            style={[
              styles.iconButton,
              {
                backgroundColor: colors.surfaceContainerHigh,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <MaterialIcon name="settings" size={20} color={colors.onSurface} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Navigation Mode Selector */}
        <View
          style={[
            styles.modeStrip,
            {
              backgroundColor: colors.surfaceContainer,
              borderColor: colors.outlineVariant,
            },
          ]}
        >
          <Pressable
            onPress={() => setNavMode('gps')}
            style={[
              styles.modePill,
              {
                backgroundColor:
                  telemetry.mode === 'gps' ? colors.gpsContainer : colors.surfaceContainerHigh,
                borderColor: telemetry.mode === 'gps' ? colors.gps : 'transparent',
              },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: colors.gps }]} />
            <Text
              style={[
                styles.modePillText,
                { color: telemetry.mode === 'gps' ? colors.onGpsContainer : colors.gps },
              ]}
            >
              GPS MODE
            </Text>
          </Pressable>

          <Pressable
            onPress={simulateTunnelLoss}
            style={[
              styles.modePill,
              {
                backgroundColor:
                  telemetry.mode === 'dead-reckoning'
                    ? colors.deadReckoningContainer
                    : colors.surfaceContainerHigh,
                borderColor:
                  telemetry.mode === 'dead-reckoning' ? colors.deadReckoning : 'transparent',
              },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: colors.deadReckoning }]} />
            <Text
              style={[
                styles.modePillText,
                {
                  color:
                    telemetry.mode === 'dead-reckoning'
                      ? colors.onDeadReckoningContainer
                      : colors.deadReckoning,
                },
              ]}
            >
              DEAD RECKONING
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setNavMode('fusion')}
            style={[
              styles.modePill,
              {
                backgroundColor:
                  telemetry.mode === 'fusion'
                    ? colors.fusionContainer
                    : colors.surfaceContainerHigh,
                borderColor: telemetry.mode === 'fusion' ? colors.fusion : 'transparent',
              },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: colors.fusion }]} />
            <Text
              style={[
                styles.modePillText,
                { color: telemetry.mode === 'fusion' ? colors.onFusionContainer : colors.fusion },
              ]}
            >
              FUSION
            </Text>
          </Pressable>
        </View>

        {/* Large Live Map Card */}
        <View
          style={[
            styles.mapCard,
            {
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.outlineVariant,
            },
          ]}
        >
          <DashboardMapSvg
            mode={telemetry.mode}
            progress={telemetry.routeProgress}
            highContrast={settings.highContrastNightMap}
            showUncertaintyHalo={preferences.showUncertaintyHalo}
            theme={settings.theme}
          />

          {/* Top Map Overlay */}
          <View style={styles.mapOverlayRow}>
            <View
              style={[
                styles.overlayChip,
                {
                  backgroundColor: colors.surfaceContainer,
                  borderColor: colors.outlineVariant,
                },
              ]}
            >
              <MaterialIcon
                name={telemetry.mode === 'dead-reckoning' ? 'gps_off' : 'satellite_alt'}
                size={18}
                color={modeColor}
              />
              <View>
                <Text style={[styles.chipTitle, { color: modeColor }]}>
                  {telemetry.mode === 'dead-reckoning'
                    ? 'DR Active • 0 Sats'
                    : telemetry.mode === 'fusion'
                    ? `Fusion • ${telemetry.satellites} Sats`
                    : `GPS Locked • ${telemetry.satellites} Sats`}
                </Text>
                <Text
                  style={[
                    styles.chipSub,
                    { color: colors.onSurfaceVariant, fontFamily: MONO_FONT },
                  ]}
                >
                  {accuracyLabel}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.speedBox,
                {
                  backgroundColor: colors.surfaceContainer,
                  borderColor: colors.outlineVariant,
                },
              ]}
            >
              <Text style={[styles.speedVal, { color: colors.primary }]}>{speed.value}</Text>
              <Text style={[styles.speedUnit, { color: colors.onSurfaceVariant }]}>
                {speed.unit}
              </Text>
            </View>
          </View>

          {/* Bottom Map Overlay */}
          <View style={styles.mapOverlayRowBottom}>
            <View
              style={[
                styles.coordChip,
                {
                  backgroundColor: colors.surfaceContainer,
                  borderColor: colors.outlineVariant,
                },
              ]}
            >
              {telemetry.isJourneyActive ? (
                <View style={[styles.dot, { backgroundColor: colors.gps }]} />
              ) : null}
              <Text style={[styles.coordText, { color: colors.onSurface, fontFamily: MONO_FONT }]}>
                {formatCoord(telemetry.currentPos.lat, telemetry.currentPos.lng)}
              </Text>
            </View>
            <Pressable
              onPress={() => navigate('live-navigation', { direction: 'forward' })}
              accessibilityLabel="Expand full-screen navigation"
              style={[
                styles.iconButton,
                {
                  backgroundColor: colors.surfaceContainerHigh,
                  borderColor: colors.outlineVariant,
                },
              ]}
            >
              <MaterialIcon name="open_in_full" size={20} color={colors.primary} />
            </Pressable>
          </View>
        </View>

        {/* Journey Controls */}
        <View style={styles.controlsRow}>
          <Pressable
            onPress={() => {
              startJourney();
              navigate('live-navigation', { direction: 'forward' });
            }}
            style={({ pressed }) => [
              styles.controlBtn,
              {
                backgroundColor: colors.primaryContainer,
                borderColor: colors.primaryContainer,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <MaterialIcon name="play_arrow" size={20} color={colors.onPrimaryContainer} />
            <Text style={[styles.controlBtnText, { color: colors.onPrimaryContainer }]}>
              {telemetry.isJourneyActive ? 'Live View' : 'Start Journey'}
            </Text>
          </Pressable>

          <Pressable
            onPress={stopJourney}
            style={({ pressed }) => [
              styles.controlBtn,
              {
                backgroundColor: colors.surfaceContainerHigh,
                borderColor: telemetry.isJourneyActive ? colors.primary : colors.outlineVariant,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <MaterialIcon
              name="stop"
              size={20}
              color={telemetry.isJourneyActive ? colors.onSurface : colors.onSurfaceVariant}
            />
            <Text
              style={[
                styles.controlBtnText,
                {
                  color: telemetry.isJourneyActive ? colors.onSurface : colors.onSurfaceVariant,
                },
              ]}
            >
              Stop Journey
            </Text>
          </Pressable>
        </View>

        {/* Emergency SOS Button */}
        <Pressable
          onPress={() => navigate('sos-confirm', { direction: 'forward' })}
          style={({ pressed }) => [
            styles.sosButton,
            {
              backgroundColor: colors.errorBright,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <MaterialIcon name="sos" size={24} color={colors.onErrorBright} />
          <Text style={[styles.sosButtonText, { color: colors.onErrorBright }]}>Emergency SOS</Text>
        </Pressable>
      </ScrollView>

      <BottomNav variant="driver" active="dashboard" />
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
    gap: 12,
  },
  profileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  greeting: {
    fontSize: 12,
    fontWeight: '500',
  },
  driverName: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
    gap: 12,
  },
  modeStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    padding: 6,
  },
  modePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  modePillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  mapCard: {
    height: 340,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'space-between',
    padding: 12,
  },
  mapOverlayRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  mapOverlayRowBottom: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
  },
  overlayChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  chipTitle: {
    fontSize: 11,
    fontWeight: '700',
  },
  chipSub: {
    fontSize: 10,
  },
  speedBox: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'flex-end',
  },
  speedVal: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 26,
  },
  speedUnit: {
    fontSize: 10,
    fontWeight: '600',
  },
  coordChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  coordText: {
    fontSize: 11,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  controlBtn: {
    flex: 1,
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  controlBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  sosButton: {
    minHeight: 56,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  sosButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
