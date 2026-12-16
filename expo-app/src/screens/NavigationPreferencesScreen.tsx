import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { MaterialIcon } from '../components/MaterialIcon';
import { ToggleSwitch } from '../components/ToggleSwitch';

const TIMEOUT_OPTIONS = [2.0, 3.0, 5.0];

export const NavigationPreferencesScreen: React.FC = () => {
  const { preferences, updatePreferences, goBack, colors } = useMaptrix();
  const insets = useSafeAreaInsets();

  const [autoDeadReckoning, setAutoDeadReckoning] = useState(preferences.autoDeadReckoning);
  const [kalmanSensorFusion, setKalmanSensorFusion] = useState(preferences.kalmanSensorFusion);
  const [showUncertaintyHalo, setShowUncertaintyHalo] = useState(preferences.showUncertaintyHalo);
  const [units, setUnits] = useState<'metric' | 'imperial'>(preferences.units);
  const [gpsTimeoutSeconds, setGpsTimeoutSeconds] = useState(preferences.gpsTimeoutSeconds);

  const cycleTimeout = () => {
    const idx = TIMEOUT_OPTIONS.indexOf(gpsTimeoutSeconds);
    const next = TIMEOUT_OPTIONS[(idx + 1) % TIMEOUT_OPTIONS.length];
    setGpsTimeoutSeconds(next);
  };

  const handleApply = () => {
    updatePreferences({
      autoDeadReckoning,
      kalmanSensorFusion,
      showUncertaintyHalo,
      units,
      gpsTimeoutSeconds,
    });
    goBack('settings');
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.surface }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(18, insets.top + 8),
            paddingBottom: Math.max(24, insets.bottom + 14),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Contextual Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => goBack('settings')}
            accessibilityLabel="Go back"
            style={[
              styles.backBtn,
              { backgroundColor: colors.surfaceContainerHigh, borderColor: colors.outlineVariant },
            ]}
          >
            <MaterialIcon name="arrow_back" size={22} color={colors.onSurface} />
          </Pressable>
          <View>
            <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
              Navigation Preferences
            </Text>
            <Text style={[styles.headerSub, { color: colors.onSurfaceVariant }]}>
              Dead reckoning & fusion parameters
            </Text>
          </View>
        </View>

        <View style={styles.body}>
          <ToggleSwitch
            checked={autoDeadReckoning}
            onChange={setAutoDeadReckoning}
            label="Auto Dead Reckoning"
            description="Switch automatically when GPS SNR drops."
          />

          <ToggleSwitch
            checked={kalmanSensorFusion}
            onChange={setKalmanSensorFusion}
            label="Kalman Sensor Fusion"
            description="Smoothly re-align trajectory when GPS returns."
          />

          <ToggleSwitch
            checked={showUncertaintyHalo}
            onChange={setShowUncertaintyHalo}
            label="Show Uncertainty Halo"
            description="Render ±m drift radius on map during outages."
          />

          {/* Units & Threshold Card */}
          <View
            style={[
              styles.thresholdCard,
              { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
            ]}
          >
            <Pressable
              onPress={() => setUnits((u) => (u === 'metric' ? 'imperial' : 'metric'))}
              style={styles.thresholdRow}
            >
              <Text style={[styles.thresholdLabel, { color: colors.onSurface }]}>
                Speed & Distance Units
              </Text>
              <Text style={[styles.thresholdVal, { color: colors.primary, fontFamily: MONO_FONT }]}>
                {units === 'metric' ? 'Metric (km/h, m)' : 'Imperial (mph, ft)'}
              </Text>
            </Pressable>

            <Pressable
              onPress={cycleTimeout}
              style={[
                styles.thresholdRow,
                styles.thresholdDivider,
                { borderTopColor: colors.outlineVariant },
              ]}
            >
              <Text style={[styles.thresholdLabel, { color: colors.onSurface }]}>
                GPS Timeout Threshold
              </Text>
              <Text
                style={[
                  styles.thresholdVal,
                  { color: colors.deadReckoning, fontFamily: MONO_FONT },
                ]}
              >
                {gpsTimeoutSeconds.toFixed(1)} seconds
              </Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={handleApply}
          style={({ pressed }) => [
            styles.applyBtn,
            { backgroundColor: colors.primaryContainer, opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <Text style={[styles.applyBtnText, { color: colors.onPrimaryContainer }]}>
            Apply Preferences
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    gap: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  headerSub: {
    fontSize: 13,
  },
  body: {
    flex: 1,
    gap: 14,
  },
  thresholdCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  thresholdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  thresholdDivider: {
    paddingTop: 12,
    borderTopWidth: 1,
  },
  thresholdLabel: {
    fontSize: 14,
  },
  thresholdVal: {
    fontSize: 12,
  },
  applyBtn: {
    minHeight: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
  },
  applyBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
