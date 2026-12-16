import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatCoord, useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { Avatar } from '../components/Avatar';
import { MaterialIcon } from '../components/MaterialIcon';

export const EmergencySosConfirmScreen: React.FC = () => {
  const {
    telemetry,
    emergencyContact,
    colors,
    navigate,
    goBack,
    formatUncertainty,
  } = useMaptrix();

  const insets = useSafeAreaInsets();
  const isDr = telemetry.mode === 'dead-reckoning';
  const estUncertainty = isDr
    ? formatUncertainty(telemetry.drUncertaintyMeters)
    : formatUncertainty(telemetry.gpsAccuracyMeters);

  return (
    <View style={[styles.root, { backgroundColor: colors.surface }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(20, insets.top + 10),
            paddingBottom: Math.max(24, insets.bottom + 14),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Contextual Back Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => goBack('driver-dashboard')}
            accessibilityLabel="Go back"
            style={[
              styles.backBtn,
              {
                backgroundColor: colors.surfaceContainerHigh,
                borderColor: colors.outlineVariant,
              },
            ]}
          >
            <MaterialIcon name="arrow_back" size={22} color={colors.onSurface} />
          </Pressable>
          <View
            style={[
              styles.badge,
              { backgroundColor: colors.errorContainer, borderColor: colors.error },
            ]}
          >
            <MaterialIcon name="warning" size={14} color={colors.onErrorContainer} />
            <Text style={[styles.badgeText, { color: colors.onErrorContainer }]}>
              EMERGENCY DISPATCH
            </Text>
          </View>
        </View>

        {/* Hero SOS Trigger */}
        <View style={styles.hero}>
          <Pressable
            onPress={() => navigate('sos-preview', { direction: 'forward' })}
            style={({ pressed }) => [
              styles.sosCircle,
              {
                backgroundColor: colors.errorBright,
                borderColor: colors.errorContainer,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <MaterialIcon name="sos" size={36} color={colors.onErrorBright} />
            <Text style={[styles.sosTriggerLabel, { color: colors.onErrorBright }]}>TRIGGER</Text>
          </Pressable>

          <Text style={[styles.title, { color: colors.onSurface }]}>Vehicle Breakdown?</Text>
          <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
            Your last verified GPS fix and current Dead Reckoning estimated location will be
            prepared in an SMS for your emergency contact.
          </Text>
        </View>

        {/* Telemetry Summary Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
          ]}
        >
          <View style={[styles.summaryHead, { borderBottomColor: colors.outlineVariant }]}>
            <Text style={[styles.summaryHeadLabel, { color: colors.onSurfaceVariant }]}>
              Location Status
            </Text>
            <Text
              style={[
                styles.summaryHeadVal,
                { color: isDr ? colors.deadReckoning : colors.gps },
              ]}
            >
              {isDr ? 'Dead Reckoning Active' : 'GPS Signal Locked'}
            </Text>
          </View>

          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.onSurfaceVariant }]}>Last Known GPS</Text>
            <Text style={[styles.rowMono, { color: colors.gps, fontFamily: MONO_FONT }]}>
              {formatCoord(telemetry.lastKnownGps.lat, telemetry.lastKnownGps.lng)}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.onSurfaceVariant }]}>
              Estimated Current
            </Text>
            <Text style={[styles.rowMono, { color: colors.deadReckoning, fontFamily: MONO_FONT }]}>
              {formatCoord(telemetry.currentPos.lat, telemetry.currentPos.lng)}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.onSurfaceVariant }]}>
              Estimated Uncertainty
            </Text>
            <Text style={[styles.rowMono, { color: colors.onSurface, fontFamily: MONO_FONT }]}>
              {estUncertainty} (Illustrative)
            </Text>
          </View>
        </View>

        {/* Emergency Contact Details */}
        <View
          style={[
            styles.contactCard,
            { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
          ]}
        >
          <Avatar
            src={emergencyContact.avatarUrl}
            name={emergencyContact.name}
            size={48}
            borderColor={colors.primary}
          />
          <View style={styles.contactBody}>
            <Text style={[styles.contactOverline, { color: colors.onSurfaceVariant }]}>
              Primary Emergency Contact
            </Text>
            <Text style={[styles.contactName, { color: colors.onSurface }]}>
              {emergencyContact.name}
            </Text>
            <Text
              style={[styles.contactPhone, { color: colors.primary, fontFamily: MONO_FONT }]}
            >
              {emergencyContact.phone}
            </Text>
          </View>
          <Pressable
            onPress={() => navigate('emergency-contact', { direction: 'forward' })}
            style={[
              styles.editBtn,
              { backgroundColor: colors.surfaceContainerHigh, borderColor: colors.outlineVariant },
            ]}
          >
            <Text style={[styles.editText, { color: colors.primary }]}>Edit</Text>
          </Pressable>
        </View>

        {/* Actions */}
        <View style={styles.footer}>
          <Pressable
            onPress={() => navigate('sos-preview', { direction: 'forward' })}
            style={({ pressed }) => [
              styles.confirmBtn,
              { backgroundColor: colors.errorBright, opacity: pressed ? 0.9 : 1 },
            ]}
          >
            <MaterialIcon name="sms" size={20} color={colors.onErrorBright} />
            <Text style={[styles.confirmText, { color: colors.onErrorBright }]}>Confirm SOS</Text>
          </Pressable>

          <Pressable
            onPress={() => goBack('driver-dashboard')}
            style={[
              styles.cancelBtn,
              { backgroundColor: colors.surfaceContainerHigh, borderColor: colors.outlineVariant },
            ]}
          >
            <Text style={[styles.cancelText, { color: colors.onSurface }]}>Cancel</Text>
          </Pressable>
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
    flexGrow: 1,
    paddingHorizontal: 16,
    gap: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  hero: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  sosCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosTriggerLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  summaryHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  summaryHeadLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  summaryHeadVal: {
    fontSize: 12,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowLabel: {
    fontSize: 13,
  },
  rowMono: {
    fontSize: 11,
  },
  contactCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  contactBody: {
    flex: 1,
  },
  contactOverline: {
    fontSize: 11,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '700',
  },
  contactPhone: {
    fontSize: 12,
  },
  editBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  editText: {
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    gap: 10,
    marginTop: 'auto',
  },
  confirmBtn: {
    minHeight: 52,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  confirmText: {
    fontSize: 15,
    fontWeight: '700',
  },
  cancelBtn: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
