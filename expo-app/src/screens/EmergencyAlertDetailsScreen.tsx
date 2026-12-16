import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatCompass, formatCoord, useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { Avatar } from '../components/Avatar';
import { BottomNav } from '../components/BottomNav';
import { MaterialIcon } from '../components/MaterialIcon';

export const EmergencyAlertDetailsScreen: React.FC = () => {
  const {
    driver,
    activeAlert,
    colors,
    navigate,
    toggleAlertResolved,
    showToast,
    formatDistKm,
    formatUncertainty,
  } = useMaptrix();

  const insets = useSafeAreaInsets();
  const mapsUrl = `https://maps.google.com/?q=${activeAlert.estimatedPos.lat.toFixed(
    4
  )},${activeAlert.estimatedPos.lng.toFixed(4)}`;

  const handleOpenMaps = async () => {
    showToast('Opening coordinates in external Maps');
    try {
      await Linking.openURL(mapsUrl);
    } catch {
      // Ignore on unsupported simulators
    }
  };

  const handleCallDriver = async () => {
    showToast(`Initiating call to ${activeAlert.driverName} (${activeAlert.driverPhone})`);
    try {
      await Linking.openURL(`tel:${activeAlert.driverPhone.replace(/\s+/g, '')}`);
    } catch {
      // Ignore on unsupported simulators
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.surface }]}>
      {/* Urgent Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: activeAlert.resolved
              ? colors.surfaceContainerLow
              : colors.errorContainer,
            borderBottomColor: activeAlert.resolved ? colors.outlineVariant : colors.error,
            paddingTop: Math.max(14, insets.top + 8),
          },
        ]}
      >
        <View style={styles.headerLeft}>
          <MaterialIcon
            name={activeAlert.resolved ? 'verified' : 'sos'}
            size={26}
            color={activeAlert.resolved ? colors.gps : colors.error}
          />
          <View style={styles.headerTextWrap}>
            <Text
              style={[
                styles.headerTitle,
                { color: activeAlert.resolved ? colors.onSurface : colors.onErrorContainer },
              ]}
            >
              {activeAlert.resolved ? 'Alert Resolved' : activeAlert.title}
            </Text>
            <Text
              style={[
                styles.headerSub,
                {
                  color: activeAlert.resolved ? colors.onSurfaceVariant : colors.onErrorContainer,
                  fontFamily: MONO_FONT,
                },
              ]}
            >
              Alert ID #{activeAlert.id} •{' '}
              {activeAlert.timestampLabel.split('•')[1]?.trim() ?? '14:23 IST'}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => toggleAlertResolved(activeAlert.id)}
          style={[
            styles.statusBtn,
            {
              backgroundColor: activeAlert.resolved ? colors.gpsContainer : colors.errorContainer,
              borderColor: activeAlert.resolved ? colors.gps : colors.error,
            },
          ]}
        >
          <Text
            style={[
              styles.statusBtnText,
              {
                color: activeAlert.resolved ? colors.onGpsContainer : colors.onErrorContainer,
              },
            ]}
          >
            {activeAlert.resolved ? 'RESOLVED' : 'URGENT'}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Driver & Vehicle Card */}
        <View
          style={[
            styles.driverCard,
            { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
          ]}
        >
          <Avatar
            src={driver.avatarUrl}
            name={activeAlert.driverName}
            size={56}
            borderColor={activeAlert.resolved ? colors.gps : colors.error}
            borderWidth={2}
          />
          <View style={styles.driverInfo}>
            <Text style={[styles.driverName, { color: colors.onSurface }]}>
              {activeAlert.driverName}
            </Text>
            <Text style={[styles.vehicleText, { color: colors.onSurfaceVariant }]}>
              {activeAlert.vehicle}
            </Text>
            <Text style={[styles.plateText, { color: colors.primary, fontFamily: MONO_FONT }]}>
              {activeAlert.plate}
            </Text>
          </View>
        </View>

        {/* Telemetry Breakdown */}
        <View
          style={[
            styles.telemetryCard,
            { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
          ]}
        >
          <Text
            style={[
              styles.sectionTitle,
              { color: colors.onSurface, borderBottomColor: colors.outlineVariant },
            ]}
          >
            Position & Dead Reckoning Data
          </Text>

          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.onSurfaceVariant }]}>Last Known GPS</Text>
            <Text style={[styles.rowMono, { color: colors.gps, fontFamily: MONO_FONT }]}>
              {formatCoord(activeAlert.lastGps.lat, activeAlert.lastGps.lng)}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.onSurfaceVariant }]}>
              Estimated Current
            </Text>
            <Text style={[styles.rowMono, { color: colors.deadReckoning, fontFamily: MONO_FONT }]}>
              {formatCoord(activeAlert.estimatedPos.lat, activeAlert.estimatedPos.lng)}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.onSurfaceVariant }]}>
              Last GPS Fix Time
            </Text>
            <Text style={[styles.rowMono, { color: colors.onSurface, fontFamily: MONO_FONT }]}>
              {activeAlert.lastGpsFixTime} ({activeAlert.outageLabel})
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.onSurfaceVariant }]}>
              Est. Uncertainty
            </Text>
            <Text style={[styles.rowMono, { color: colors.deadReckoning, fontFamily: MONO_FONT }]}>
              {formatUncertainty(activeAlert.uncertaintyMeters)} (Approximate)
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.onSurfaceVariant }]}>
              Direction of Travel
            </Text>
            <Text style={[styles.rowMono, { color: colors.onSurface, fontFamily: MONO_FONT }]}>
              {formatCompass(activeAlert.headingDeg)}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.onSurfaceVariant }]}>
              Dist. Since GPS Loss
            </Text>
            <Text style={[styles.rowMono, { color: colors.onSurface, fontFamily: MONO_FONT }]}>
              {formatDistKm(activeAlert.distSinceLossKm)}
            </Text>
          </View>
          {activeAlert.customNote ? (
            <View style={[styles.noteRow, { borderTopColor: colors.outlineVariant }]}>
              <Text style={[styles.rowLabel, { color: colors.onSurfaceVariant }]}>Driver Note</Text>
              <Text style={[styles.noteVal, { color: colors.tertiary }]}>
                {activeAlert.customNote}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Actions */}
        <View style={styles.actionsWrap}>
          <Pressable
            onPress={() => navigate('emergency-map', { direction: 'forward' })}
            style={({ pressed }) => [
              styles.primaryBtn,
              { backgroundColor: colors.primaryContainer, opacity: pressed ? 0.9 : 1 },
            ]}
          >
            <MaterialIcon name="my_location" size={20} color={colors.onPrimaryContainer} />
            <Text style={[styles.primaryBtnText, { color: colors.onPrimaryContainer }]}>
              View Estimated Location
            </Text>
          </Pressable>

          <View style={styles.secondaryRow}>
            <Pressable
              onPress={handleOpenMaps}
              style={[
                styles.secondaryBtn,
                {
                  backgroundColor: colors.surfaceContainerHigh,
                  borderColor: colors.outlineVariant,
                },
              ]}
            >
              <MaterialIcon name="map" size={18} color={colors.onSurface} />
              <Text style={[styles.secondaryBtnText, { color: colors.onSurface }]}>
                Open in Maps
              </Text>
            </Pressable>

            <Pressable
              onPress={handleCallDriver}
              style={[
                styles.callBtn,
                { backgroundColor: colors.errorBright },
              ]}
            >
              <MaterialIcon name="call" size={18} color={colors.onErrorBright} />
              <Text style={[styles.secondaryBtnText, { color: colors.onErrorBright }]}>
                Call Driver
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <BottomNav variant="receiver" active="alerts" />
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
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  headerSub: {
    fontSize: 11,
  },
  statusBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
    gap: 14,
  },
  driverCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  driverInfo: {
    flex: 1,
    gap: 2,
  },
  driverName: {
    fontSize: 18,
    fontWeight: '700',
  },
  vehicleText: {
    fontSize: 13,
  },
  plateText: {
    fontSize: 12,
  },
  telemetryCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    paddingBottom: 8,
    borderBottomWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  rowLabel: {
    fontSize: 13,
  },
  rowMono: {
    fontSize: 11,
  },
  noteRow: {
    paddingTop: 10,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  noteVal: {
    flex: 1,
    fontSize: 13,
    textAlign: 'right',
  },
  actionsWrap: {
    gap: 10,
  },
  primaryBtn: {
    minHeight: 50,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  callBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
