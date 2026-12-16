import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatCompass, formatCoord, useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { MaterialIcon } from '../components/MaterialIcon';
import { DeadReckoningMapSvg } from '../components/TacticalMapSvg';

export const EmergencyLocationMapScreen: React.FC = () => {
  const {
    activeAlert,
    preferences,
    settings,
    colors,
    goBack,
    showToast,
    formatUncertainty,
  } = useMaptrix();

  const insets = useSafeAreaInsets();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const uncertaintyText = formatUncertainty(activeAlert.uncertaintyMeters);

  return (
    <View style={[styles.root, { backgroundColor: colors.surfaceContainerLowest }]}>
      <DeadReckoningMapSvg
        uncertaintyMeters={activeAlert.uncertaintyMeters}
        showUncertaintyHalo={preferences.showUncertaintyHalo}
        highContrast={settings.highContrastNightMap}
        variant="fullscreen"
        zoom={zoom}
        pan={pan}
        theme={settings.theme}
      />

      {/* Top Header & Warning */}
      <View style={[styles.topOverlay, { paddingTop: Math.max(16, insets.top + 8) }]}>
        <View style={styles.topRow}>
          <Pressable
            onPress={() => goBack('alert-details')}
            accessibilityLabel="Back to alert details"
            style={[
              styles.backBtn,
              { backgroundColor: colors.surfaceContainerHigh, borderColor: colors.outlineVariant },
            ]}
          >
            <MaterialIcon name="arrow_back" size={22} color={colors.onSurface} />
          </Pressable>

          <View style={styles.legendWrap}>
            <View
              style={[
                styles.legendChip,
                { backgroundColor: colors.surfaceContainer, borderColor: colors.gps },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: colors.gps }]} />
              <Text style={[styles.legendText, { color: colors.onSurface }]}>Actual GPS</Text>
            </View>
            <View
              style={[
                styles.legendChip,
                { backgroundColor: colors.surfaceContainer, borderColor: colors.deadReckoning },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: colors.deadReckoning }]} />
              <Text style={[styles.legendText, { color: colors.onSurface }]}>Est. Position</Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.warningBanner,
            {
              backgroundColor: colors.deadReckoningContainer,
              borderColor: colors.deadReckoning,
            },
          ]}
        >
          <MaterialIcon name="info" size={20} color={colors.deadReckoning} />
          <Text style={[styles.warningText, { color: colors.onDeadReckoningContainer }]}>
            Displayed position is approximate ({uncertaintyText} uncertainty radius).
          </Text>
        </View>
      </View>

      {/* Right Floating Map Controls */}
      <View style={styles.rightControls}>
        <Pressable
          onPress={() => setZoom((z) => Math.min(1.8, Number((z + 0.2).toFixed(1))))}
          accessibilityLabel="Zoom in"
          style={[
            styles.fab,
            { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
          ]}
        >
          <MaterialIcon name="add" size={20} color={colors.onSurface} />
        </Pressable>
        <Pressable
          onPress={() => setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))))}
          accessibilityLabel="Zoom out"
          style={[
            styles.fab,
            { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
          ]}
        >
          <MaterialIcon name="remove" size={20} color={colors.onSurface} />
        </Pressable>
        <Pressable
          onPress={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
            showToast('Centered on estimated vehicle position');
          }}
          accessibilityLabel="Recenter map"
          style={[
            styles.fab,
            { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
          ]}
        >
          <MaterialIcon name="my_location" size={20} color={colors.primary} />
        </Pressable>
      </View>

      {/* Bottom Information Card */}
      <View style={[styles.bottomOverlay, { paddingBottom: Math.max(18, insets.bottom + 10) }]}>
        <View
          style={[
            styles.infoCard,
            { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
          ]}
        >
          <View style={[styles.infoHead, { borderBottomColor: colors.outlineVariant }]}>
            <View style={styles.infoHeadLeft}>
              <Text style={[styles.driverPlate, { color: colors.onSurface }]}>
                {activeAlert.driverName} • {activeAlert.plate}
              </Text>
              <Text
                style={[styles.fixTime, { color: colors.onSurfaceVariant, fontFamily: MONO_FONT }]}
              >
                Last GPS Fix: {activeAlert.lastGpsFixTime}
              </Text>
            </View>
            <View style={[styles.lostPill, { backgroundColor: colors.deadReckoningContainer }]}>
              <Text style={[styles.lostText, { color: colors.onDeadReckoningContainer }]}>
                GPS LOST
              </Text>
            </View>
          </View>

          <View style={styles.infoGrid}>
            <View style={styles.infoCol}>
              <Text style={[styles.infoLabel, { color: colors.onSurfaceVariant }]}>
                Direction of Travel
              </Text>
              <Text style={[styles.infoHeading, { color: colors.primary, fontFamily: MONO_FONT }]}>
                {formatCompass(activeAlert.headingDeg)}
              </Text>
            </View>
            <View style={styles.infoCol}>
              <Text style={[styles.infoLabel, { color: colors.onSurfaceVariant }]}>
                Est. Coordinates
              </Text>
              <Text
                style={[styles.infoCoords, { color: colors.deadReckoning, fontFamily: MONO_FONT }]}
              >
                {formatCoord(activeAlert.estimatedPos.lat, activeAlert.estimatedPos.lng)}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  topOverlay: {
    paddingHorizontal: 16,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendWrap: {
    flexDirection: 'row',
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
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
  },
  warningBanner: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  rightControls: {
    alignSelf: 'flex-end',
    paddingHorizontal: 16,
    gap: 8,
  },
  fab: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomOverlay: {
    paddingHorizontal: 16,
  },
  infoCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  infoHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  infoHeadLeft: {
    flex: 1,
    gap: 2,
  },
  driverPlate: {
    fontSize: 15,
    fontWeight: '700',
  },
  fixTime: {
    fontSize: 11,
  },
  lostPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  lostText: {
    fontSize: 11,
    fontWeight: '700',
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  infoCol: {
    flex: 1,
    gap: 2,
  },
  infoLabel: {
    fontSize: 11,
  },
  infoHeading: {
    fontSize: 13,
    fontWeight: '600',
  },
  infoCoords: {
    fontSize: 11,
  },
});
