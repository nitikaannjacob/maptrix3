import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatCoord, formatDuration, useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { BottomNav } from '../components/BottomNav';
import { MaterialIcon } from '../components/MaterialIcon';
import { DeadReckoningMapSvg } from '../components/TacticalMapSvg';

export const GpsSignalLostScreen: React.FC = () => {
  const {
    telemetry,
    settings,
    preferences,
    colors,
    navigate,
    restoreGpsSignal,
    formatDistKm,
    formatUncertainty,
  } = useMaptrix();

  const insets = useSafeAreaInsets();
  const uncertaintyText = formatUncertainty(telemetry.drUncertaintyMeters);

  return (
    <View style={[styles.root, { backgroundColor: colors.surface }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(16, insets.top + 8) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Orange Warning Banner */}
        <View
          style={[
            styles.banner,
            {
              backgroundColor: colors.deadReckoningContainer,
              borderColor: colors.deadReckoning,
            },
          ]}
        >
          <MaterialIcon name="gps_off" size={24} color={colors.deadReckoning} />
          <View style={styles.bannerBody}>
            <Text style={[styles.bannerTitle, { color: colors.onDeadReckoningContainer }]}>
              GPS SIGNAL UNAVAILABLE
            </Text>
            <Text style={[styles.bannerSub, { color: colors.onDeadReckoningContainer }]}>
              Switching to Intelligent Dead Reckoning.
            </Text>
          </View>
        </View>

        {/* Status Pill & Restore GPS Action */}
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: colors.deadReckoningContainer,
                borderColor: colors.deadReckoning,
              },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: colors.deadReckoning }]} />
            <Text style={[styles.statusText, { color: colors.onDeadReckoningContainer }]}>
              Position estimation active
            </Text>
          </View>

          <Pressable
            onPress={restoreGpsSignal}
            style={[
              styles.restoreBtn,
              {
                backgroundColor: colors.gpsContainer,
                borderColor: colors.gps,
              },
            ]}
          >
            <Text
              style={[styles.restoreText, { color: colors.onGpsContainer, fontFamily: MONO_FONT }]}
            >
              Restore GPS
            </Text>
          </Pressable>
        </View>

        {/* Dead Reckoning Map Card */}
        <View
          style={[
            styles.mapCard,
            {
              backgroundColor: colors.surfaceContainerLowest,
              borderColor: colors.deadReckoning,
            },
          ]}
        >
          <DeadReckoningMapSvg
            uncertaintyMeters={telemetry.drUncertaintyMeters}
            showUncertaintyHalo={preferences.showUncertaintyHalo}
            highContrast={settings.highContrastNightMap}
            variant="card"
            theme={settings.theme}
          />

          <View style={styles.legendRow}>
            <View
              style={[
                styles.legendChip,
                { backgroundColor: colors.surfaceContainer, borderColor: colors.gps },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: colors.gps }]} />
              <Text style={[styles.legendText, { color: colors.onSurface }]}>Last GPS Fix</Text>
            </View>
            <View
              style={[
                styles.legendChip,
                { backgroundColor: colors.surfaceContainer, borderColor: colors.deadReckoning },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: colors.deadReckoning }]} />
              <Text style={[styles.legendText, { color: colors.onSurface }]}>
                Estimated Position ({uncertaintyText})
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.mapFooterBar,
              {
                backgroundColor: colors.surfaceContainer,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <Text style={[styles.mapFooterNote, { color: colors.deadReckoning }]}>
              Approximate position derived from IMU + speed model
            </Text>
            <Text
              style={[
                styles.tunnelTag,
                { color: colors.onSurfaceVariant, fontFamily: MONO_FONT },
              ]}
            >
              Tunnel Zone
            </Text>
          </View>
        </View>

        {/* Metrics Row */}
        <View style={styles.metricsRow}>
          <View
            style={[
              styles.metricCard,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <Text style={[styles.metricValue, { color: colors.deadReckoning }]}>
              {formatDistKm(telemetry.drDistanceKm)}
            </Text>
            <Text style={[styles.metricLabel, { color: colors.onSurfaceVariant }]}>
              Est. Distance
            </Text>
          </View>
          <View
            style={[
              styles.metricCard,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <Text style={[styles.metricValue, { color: colors.onSurface }]}>
              {formatDuration(telemetry.drOutageSeconds)}
            </Text>
            <Text style={[styles.metricLabel, { color: colors.onSurfaceVariant }]}>
              Since GPS Fix
            </Text>
          </View>
          <View
            style={[
              styles.metricCard,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <Text style={[styles.metricValue, { color: colors.deadReckoning }]}>
              {uncertaintyText}
            </Text>
            <Text style={[styles.metricLabel, { color: colors.onSurfaceVariant }]}>
              Uncertainty
            </Text>
          </View>
        </View>

        {/* Coordinates Card */}
        <View
          style={[
            styles.coordsCard,
            { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
          ]}
        >
          <View style={styles.coordRow}>
            <Text style={[styles.coordLabel, { color: colors.gps }]}>
              Last Known GPS ({telemetry.lastGpsFixTime})
            </Text>
            <Text style={[styles.coordVal, { color: colors.onSurface, fontFamily: MONO_FONT }]}>
              {formatCoord(telemetry.lastKnownGps.lat, telemetry.lastKnownGps.lng)}
            </Text>
          </View>
          <View
            style={[
              styles.coordRow,
              styles.coordRowDivider,
              { borderTopColor: colors.outlineVariant },
            ]}
          >
            <Text style={[styles.coordLabel, { color: colors.deadReckoning }]}>
              Estimated Current (DR)
            </Text>
            <Text style={[styles.coordVal, { color: colors.onSurface, fontFamily: MONO_FONT }]}>
              {formatCoord(telemetry.currentPos.lat, telemetry.currentPos.lng)}
            </Text>
          </View>
        </View>

        {/* Quick SOS */}
        <Pressable
          onPress={() => navigate('sos-confirm', { direction: 'forward' })}
          style={({ pressed }) => [
            styles.sosBtn,
            { backgroundColor: colors.errorBright, opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <MaterialIcon name="sos" size={22} color={colors.onErrorBright} />
          <Text style={[styles.sosText, { color: colors.onErrorBright }]}>Emergency SOS</Text>
        </Pressable>
      </ScrollView>

      <BottomNav variant="driver" active="navigate" />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    gap: 12,
  },
  banner: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  bannerBody: {
    flex: 1,
    gap: 2,
  },
  bannerTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  bannerSub: {
    fontSize: 13,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  restoreBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  restoreText: {
    fontSize: 11,
    fontWeight: '700',
  },
  mapCard: {
    height: 290,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'space-between',
    padding: 12,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  legendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
  },
  mapFooterBar: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  mapFooterNote: {
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
  },
  tunnelTag: {
    fontSize: 11,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metricCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
    gap: 2,
  },
  metricValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  metricLabel: {
    fontSize: 11,
  },
  coordsCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  coordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  coordRowDivider: {
    paddingTop: 10,
    borderTopWidth: 1,
  },
  coordLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  coordVal: {
    fontSize: 11,
  },
  sosBtn: {
    minHeight: 52,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sosText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
