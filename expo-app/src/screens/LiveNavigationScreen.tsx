import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatCompass, useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { BottomNav } from '../components/BottomNav';
import { MaterialIcon } from '../components/MaterialIcon';
import { LiveNavMapSvg } from '../components/TacticalMapSvg';

export const LiveNavigationScreen: React.FC = () => {
  const {
    telemetry,
    settings,
    preferences,
    colors,
    navigate,
    simulateTunnelLoss,
    showToast,
    formatSpeed,
    formatUncertainty,
  } = useMaptrix();

  const insets = useSafeAreaInsets();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const speed = formatSpeed(telemetry.speedKmh);
  const travelledLabel =
    preferences.units === 'imperial'
      ? (telemetry.distanceTravelledKm * 0.621371).toFixed(1)
      : telemetry.distanceTravelledKm.toFixed(1);
  const distUnitLabel = preferences.units === 'imperial' ? 'mi travelled' : 'km travelled';

  const handleRecenter = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    showToast('Map recentered on vehicle');
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.surface }]}>
      {/* Full-screen Map Canvas */}
      <View style={[styles.mapCanvas, { backgroundColor: colors.surfaceContainerLowest }]}>
        <LiveNavMapSvg
          mode={telemetry.mode}
          progress={telemetry.routeProgress}
          zoom={zoom}
          pan={pan}
          highContrast={settings.highContrastNightMap}
          showUncertaintyHalo={preferences.showUncertaintyHalo}
          theme={settings.theme}
        />

        {/* Top Navigation Instruction & Mode Pill */}
        <View style={[styles.topOverlay, { paddingTop: Math.max(14, insets.top + 8) }]}>
          <View style={styles.topRow}>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    telemetry.mode === 'gps' ? colors.gpsContainer : colors.fusionContainer,
                  borderColor: telemetry.mode === 'gps' ? colors.gps : colors.fusion,
                },
              ]}
            >
              <View
                style={[
                  styles.dot,
                  { backgroundColor: telemetry.mode === 'gps' ? colors.gps : colors.fusion },
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  {
                    color:
                      telemetry.mode === 'gps' ? colors.onGpsContainer : colors.onFusionContainer,
                  },
                ]}
              >
                {telemetry.mode === 'gps' ? 'LIVE GPS MODE' : 'SENSOR FUSION MODE'}
              </Text>
            </View>

            <Pressable
              onPress={simulateTunnelLoss}
              style={[
                styles.simButton,
                {
                  backgroundColor: colors.surfaceContainer,
                  borderColor: colors.outlineVariant,
                },
              ]}
            >
              <MaterialIcon name="circle" size={12} color={colors.deadReckoning} />
              <Text style={[styles.simText, { color: colors.deadReckoning }]}>
                Simulate Tunnel
              </Text>
            </Pressable>
          </View>

          {/* Direction Card */}
          <View
            style={[
              styles.directionCard,
              {
                backgroundColor: colors.surfaceContainer,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <View style={[styles.dirIconBox, { backgroundColor: colors.primaryContainer }]}>
              <MaterialIcon name="north_east" size={26} color={colors.onPrimaryContainer} />
            </View>
            <View style={styles.dirTextWrap}>
              <Text style={[styles.dirTitle, { color: colors.onSurface }]}>
                Continue NH-44 North
              </Text>
              <Text style={[styles.dirSub, { color: colors.primary, fontFamily: MONO_FONT }]}>
                Heading {formatCompass(telemetry.headingDeg)} • Tunnel in{' '}
                {preferences.units === 'imperial'
                  ? `${Math.round(telemetry.tunnelRemainingMeters * 3.28084)} ft`
                  : `${telemetry.tunnelRemainingMeters} m`}
              </Text>
            </View>
          </View>
        </View>

        {/* Right Floating Controls */}
        <View style={styles.rightControls}>
          <Pressable
            onPress={() => navigate('sos-confirm', { direction: 'forward' })}
            accessibilityLabel="Trigger Emergency SOS"
            style={[styles.fab, { backgroundColor: colors.errorBright, borderColor: 'transparent' }]}
          >
            <MaterialIcon name="sos" size={24} color={colors.onErrorBright} />
          </Pressable>

          <Pressable
            onPress={() => setZoom((z) => Math.min(1.6, Number((z + 0.2).toFixed(1))))}
            accessibilityLabel="Zoom in map"
            style={[
              styles.fab,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <MaterialIcon name="add" size={22} color={colors.onSurface} />
          </Pressable>

          <Pressable
            onPress={handleRecenter}
            accessibilityLabel="Recenter map"
            style={[
              styles.fab,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <MaterialIcon name="my_location" size={22} color={colors.primary} />
          </Pressable>
        </View>

        {/* Bottom Telemetry & 4-Sensor Panel */}
        <View style={styles.bottomOverlay}>
          <View
            style={[
              styles.metricsCard,
              {
                backgroundColor: colors.surfaceContainer,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <View style={styles.metricCell}>
              <Text style={[styles.metricValue, { color: colors.primary }]}>{speed.value}</Text>
              <Text style={[styles.metricLabel, { color: colors.onSurfaceVariant }]}>
                {speed.unit}
              </Text>
            </View>
            <View
              style={[
                styles.metricCell,
                styles.metricCellBorder,
                { borderColor: colors.outlineVariant },
              ]}
            >
              <Text style={[styles.metricValue, { color: colors.onSurface }]}>{travelledLabel}</Text>
              <Text style={[styles.metricLabel, { color: colors.onSurfaceVariant }]}>
                {distUnitLabel}
              </Text>
            </View>
            <View style={styles.metricCell}>
              <Text style={[styles.metricValue, { color: colors.gps }]}>
                {formatUncertainty(telemetry.gpsAccuracyMeters)}
              </Text>
              <Text style={[styles.metricLabel, { color: colors.onSurfaceVariant }]}>
                GPS accuracy
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.sensorPanel,
              {
                backgroundColor: colors.surfaceContainerLow,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <View style={styles.sensorHeader}>
              <Text style={[styles.sensorHeading, { color: colors.onSurfaceVariant }]}>
                Active Sensor Fusion Telemetry
              </Text>
              <Pressable onPress={() => navigate('permissions', { direction: 'forward' })}>
                <Text style={[styles.diagLink, { color: colors.primary }]}>Diagnostics</Text>
              </Pressable>
            </View>
            <View style={styles.sensorGrid}>
              <View
                style={[
                  styles.sensorTile,
                  { backgroundColor: colors.surfaceContainer, borderColor: colors.gps },
                ]}
              >
                <Text style={[styles.sensorName, { color: colors.onSurface }]}>GPS</Text>
                <Text style={[styles.sensorVal, { color: colors.gps, fontFamily: MONO_FONT }]}>
                  OK
                </Text>
              </View>
              <View
                style={[
                  styles.sensorTile,
                  { backgroundColor: colors.surfaceContainer, borderColor: colors.primary },
                ]}
              >
                <Text style={[styles.sensorName, { color: colors.onSurface }]}>Accel</Text>
                <Text style={[styles.sensorVal, { color: colors.primary, fontFamily: MONO_FONT }]}>
                  50Hz
                </Text>
              </View>
              <View
                style={[
                  styles.sensorTile,
                  { backgroundColor: colors.surfaceContainer, borderColor: colors.primary },
                ]}
              >
                <Text style={[styles.sensorName, { color: colors.onSurface }]}>Gyro</Text>
                <Text style={[styles.sensorVal, { color: colors.primary, fontFamily: MONO_FONT }]}>
                  50Hz
                </Text>
              </View>
              <View
                style={[
                  styles.sensorTile,
                  { backgroundColor: colors.surfaceContainer, borderColor: colors.primary },
                ]}
              >
                <Text style={[styles.sensorName, { color: colors.onSurface }]}>Mag</Text>
                <Text style={[styles.sensorVal, { color: colors.primary, fontFamily: MONO_FONT }]}>
                  Calib
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <BottomNav variant="driver" active="navigate" />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  mapCanvas: {
    flex: 1,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  topOverlay: {
    paddingHorizontal: 16,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  statusBadge: {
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
    fontSize: 11,
    fontWeight: '700',
  },
  simButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  simText: {
    fontSize: 11,
    fontWeight: '700',
  },
  directionCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dirIconBox: {
    width: 46,
    height: 46,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dirTextWrap: {
    flex: 1,
    gap: 2,
  },
  dirTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  dirSub: {
    fontSize: 11,
  },
  rightControls: {
    alignSelf: 'flex-end',
    paddingHorizontal: 16,
    gap: 10,
  },
  fab: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomOverlay: {
    padding: 16,
    gap: 10,
  },
  metricsCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
  },
  metricCellBorder: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  metricValue: {
    fontSize: 22,
    fontWeight: '700',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  sensorPanel: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  sensorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sensorHeading: {
    fontSize: 12,
    fontWeight: '600',
  },
  diagLink: {
    fontSize: 11,
    fontWeight: '700',
  },
  sensorGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  sensorTile: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    paddingVertical: 6,
    alignItems: 'center',
  },
  sensorName: {
    fontSize: 11,
    fontWeight: '600',
  },
  sensorVal: {
    fontSize: 11,
  },
});
