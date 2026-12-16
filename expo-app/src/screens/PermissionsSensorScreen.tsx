import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatCompass, useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { MaterialIcon } from '../components/MaterialIcon';

export const PermissionsSensorScreen: React.FC = () => {
  const {
    permissions,
    updatePermissions,
    requestGnssPermission,
    telemetry,
    goBack,
    showToast,
    colors,
  } = useMaptrix();
  const insets = useSafeAreaInsets();

  const togglePermission = (key: 'motionImu' | 'smsIntent', label: string) => {
    const next = !permissions[key];
    updatePermissions({ [key]: next });
    showToast(`${label} ${next ? 'granted' : 'revoked'}`);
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
              Permissions & Sensors
            </Text>
            <Text style={[styles.headerSub, { color: colors.onSurfaceVariant }]}>
              Hardware & runtime status
            </Text>
          </View>
        </View>

        {/* Runtime Permissions */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.onSurfaceVariant }]}>
            Device Permissions
          </Text>

          <Pressable
            onPress={requestGnssPermission}
            style={[
              styles.permCard,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <View style={styles.permBody}>
              <Text style={[styles.permTitle, { color: colors.onSurface }]}>
                Precise Location (GNSS)
              </Text>
              <Text style={[styles.permSub, { color: colors.onSurfaceVariant }]}>
                Required for satellite fix & speed
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: permissions.gnssLocation
                    ? colors.gpsContainer
                    : colors.errorContainer,
                },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  {
                    color: permissions.gnssLocation
                      ? colors.onGpsContainer
                      : colors.onErrorContainer,
                  },
                ]}
              >
                {permissions.gnssLocation ? 'Granted' : 'Denied'}
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => togglePermission('motionImu', 'Physical Activity / Motion')}
            style={[
              styles.permCard,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <View style={styles.permBody}>
              <Text style={[styles.permTitle, { color: colors.onSurface }]}>
                Physical Activity / Motion
              </Text>
              <Text style={[styles.permSub, { color: colors.onSurfaceVariant }]}>
                Enables IMU dead reckoning
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: permissions.motionImu
                    ? colors.gpsContainer
                    : colors.errorContainer,
                },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  {
                    color: permissions.motionImu
                      ? colors.onGpsContainer
                      : colors.onErrorContainer,
                  },
                ]}
              >
                {permissions.motionImu ? 'Granted' : 'Denied'}
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => togglePermission('smsIntent', 'SMS Intent Access')}
            style={[
              styles.permCard,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <View style={styles.permBody}>
              <Text style={[styles.permTitle, { color: colors.onSurface }]}>SMS Intent Access</Text>
              <Text style={[styles.permSub, { color: colors.onSurfaceVariant }]}>
                Prepares SOS draft for user send
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: permissions.smsIntent
                    ? colors.gpsContainer
                    : colors.errorContainer,
                },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  {
                    color: permissions.smsIntent
                      ? colors.onGpsContainer
                      : colors.onErrorContainer,
                  },
                ]}
              >
                {permissions.smsIntent ? 'Granted' : 'Denied'}
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Onboard Sensor Diagnostics */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.onSurfaceVariant }]}>
            Onboard Sensor Telemetry
          </Text>

          <View
            style={[
              styles.telemetryBox,
              { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
            ]}
          >
            <View style={styles.telemetryRow}>
              <Text style={[styles.telemetryLabel, { color: colors.onSurface }]}>
                GPS / NavIC Receiver
              </Text>
              <Text
                style={[
                  styles.telemetryVal,
                  {
                    color:
                      telemetry.mode === 'dead-reckoning' ? colors.deadReckoning : colors.gps,
                    fontFamily: MONO_FONT,
                  },
                ]}
              >
                {telemetry.mode === 'dead-reckoning'
                  ? 'Tunnel Loss • 0 Sats'
                  : `Active • ${telemetry.satellites} Sats`}
              </Text>
            </View>

            <View style={styles.telemetryRow}>
              <Text style={[styles.telemetryLabel, { color: colors.onSurface }]}>
                3-Axis Accelerometer
              </Text>
              <Text style={[styles.telemetryVal, { color: colors.primary, fontFamily: MONO_FONT }]}>
                50 Hz • {telemetry.accelMagnitude.toFixed(2)} m/s²
              </Text>
            </View>

            <View style={styles.telemetryRow}>
              <Text style={[styles.telemetryLabel, { color: colors.onSurface }]}>
                3-Axis Gyroscope
              </Text>
              <Text style={[styles.telemetryVal, { color: colors.primary, fontFamily: MONO_FONT }]}>
                50 Hz • {telemetry.gyroYawRate >= 0 ? '+' : ''}
                {telemetry.gyroYawRate.toFixed(2)} °/s
              </Text>
            </View>

            <View style={styles.telemetryRow}>
              <Text style={[styles.telemetryLabel, { color: colors.onSurface }]}>
                Magnetometer (Compass)
              </Text>
              <Text style={[styles.telemetryVal, { color: colors.primary, fontFamily: MONO_FONT }]}>
                Calibrated ({formatCompass(telemetry.magHeading)})
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 20,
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
  section: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  permCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  permBody: {
    flex: 1,
    gap: 2,
  },
  permTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  permSub: {
    fontSize: 13,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  telemetryBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  telemetryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  telemetryLabel: {
    fontSize: 14,
  },
  telemetryVal: {
    fontSize: 11,
  },
});
