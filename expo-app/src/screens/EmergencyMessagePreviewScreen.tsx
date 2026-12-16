import React, { useState } from 'react';
import {
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import * as SMS from 'expo-sms';
import { formatCompass, formatCoord, useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { Avatar } from '../components/Avatar';
import { MaterialIcon } from '../components/MaterialIcon';

export const EmergencyMessagePreviewScreen: React.FC = () => {
  const {
    driver,
    emergencyContact,
    telemetry,
    colors,
    navigate,
    goBack,
    setRole,
    dispatchSosAlert,
    showToast,
    formatUncertainty,
  } = useMaptrix();

  const insets = useSafeAreaInsets();
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const isDr = telemetry.mode === 'dead-reckoning';
  const estPos = isDr ? telemetry.currentPos : telemetry.lastKnownGps;
  const uncertaintyStr = formatUncertainty(
    isDr ? telemetry.drUncertaintyMeters : telemetry.gpsAccuracyMeters
  );
  const mapsUrl = `https://maps.google.com/?q=${estPos.lat.toFixed(4)},${estPos.lng.toFixed(4)}`;

  const smsLines = [
    'SOS – Vehicle Breakdown',
    `Driver: ${driver.name} (${driver.plateNumber})`,
    `Last Reliable GPS: ${formatCoord(telemetry.lastKnownGps.lat, telemetry.lastKnownGps.lng)}`,
    `Est. Current Location: ${formatCoord(estPos.lat, estPos.lng)}`,
    `Last GPS Fix Time: ${telemetry.lastGpsFixTime}`,
    ...(emergencyContact.includeUncertaintyRadius
      ? [`Est. Uncertainty: ${uncertaintyStr} (${isDr ? 'Dead Reckoning' : 'GNSS Lock'})`]
      : []),
    `Direction of Travel: ${formatCompass(telemetry.headingDeg)}`,
    ...(note.trim() ? [`Note: ${note.trim()}`] : []),
    mapsUrl,
  ];

  const handleCopySms = async () => {
    try {
      await Clipboard.setStringAsync(smsLines.join('\n'));
      setCopied(true);
      showToast('SMS payload copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('SMS draft ready to send');
    }
  };

  const handleSendSos = async () => {
    const body = smsLines.join('\n');
    const phone = emergencyContact.phone.replace(/\s+/g, '');

    // Trigger native SMS composer when available on device
    try {
      const available = await SMS.isAvailableAsync();
      if (available) {
        await SMS.sendSMSAsync([phone], body);
      } else {
        const sep = Platform.OS === 'ios' ? '&' : '?';
        const smsUrl = `sms:${phone}${sep}body=${encodeURIComponent(body)}`;
        await Linking.openURL(smsUrl).catch(() => {});
      }
    } catch {
      // Fall through cleanly on simulators/web
    }

    const alert = dispatchSosAlert(note.trim() || undefined);
    setRole('receiver');
    showToast(`Emergency Alert #${alert.id} dispatched to ${emergencyContact.name}`);
    navigate('receiver-dashboard', { direction: 'forward' });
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
            onPress={() => goBack('sos-confirm')}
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
          <View style={styles.headerTitleWrap}>
            <Text style={[styles.headerTitle, { color: colors.onSurface }]}>
              Emergency SMS Preview
            </Text>
            <Text style={[styles.headerSub, { color: colors.onSurfaceVariant }]}>
              Review before sending via phone SMS
            </Text>
          </View>
        </View>

        {/* Recipient Pill */}
        <View
          style={[
            styles.recipientCard,
            { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
          ]}
        >
          <View style={styles.recipientLeft}>
            <Avatar
              src={emergencyContact.avatarUrl}
              name={emergencyContact.name}
              size={40}
              borderColor={colors.primary}
            />
            <View>
              <Text style={[styles.recipientName, { color: colors.onSurface }]}>
                {emergencyContact.name}
              </Text>
              <Text
                style={[
                  styles.recipientPhone,
                  { color: colors.onSurfaceVariant, fontFamily: MONO_FONT },
                ]}
              >
                {emergencyContact.phone}
              </Text>
            </View>
          </View>
          <View style={[styles.draftPill, { backgroundColor: colors.surfaceContainerHigh }]}>
            <Text style={[styles.draftPillText, { color: colors.primary }]}>SMS Draft</Text>
          </View>
        </View>

        {/* SMS Body Card */}
        <View
          style={[
            styles.smsCard,
            { backgroundColor: colors.surfaceContainerLowest, borderColor: colors.error },
          ]}
        >
          <View style={[styles.smsHead, { borderBottomColor: colors.outlineVariant }]}>
            <View style={styles.smsTitleRow}>
              <MaterialIcon name="sos" size={20} color={colors.error} />
              <Text style={[styles.smsTitle, { color: colors.error }]}>
                SOS – Vehicle Breakdown
              </Text>
            </View>
            <Pressable
              onPress={handleCopySms}
              style={[styles.copyBtn, { backgroundColor: colors.surfaceContainer }]}
            >
              <Text style={[styles.copyText, { color: colors.primary }]}>
                {copied ? 'Copied' : 'Copy'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.smsBody}>
            <Text style={[styles.smsLine, { color: colors.onSurface, fontFamily: MONO_FONT }]}>
              Driver: {driver.name} ({driver.plateNumber})
            </Text>
            <Text style={[styles.smsLine, { color: colors.gps, fontFamily: MONO_FONT }]}>
              Last Reliable GPS: {formatCoord(telemetry.lastKnownGps.lat, telemetry.lastKnownGps.lng)}
            </Text>
            <Text style={[styles.smsLine, { color: colors.deadReckoning, fontFamily: MONO_FONT }]}>
              Est. Current Location: {formatCoord(estPos.lat, estPos.lng)}
            </Text>
            <Text style={[styles.smsLine, { color: colors.onSurface, fontFamily: MONO_FONT }]}>
              Last GPS Fix Time: {telemetry.lastGpsFixTime}
            </Text>
            {emergencyContact.includeUncertaintyRadius ? (
              <Text style={[styles.smsLine, { color: colors.onSurface, fontFamily: MONO_FONT }]}>
                Est. Uncertainty: {uncertaintyStr} ({isDr ? 'Dead Reckoning' : 'GNSS Lock'})
              </Text>
            ) : null}
            <Text style={[styles.smsLine, { color: colors.onSurface, fontFamily: MONO_FONT }]}>
              Direction of Travel: {formatCompass(telemetry.headingDeg)}
            </Text>
            {note.trim() ? (
              <Text style={[styles.smsLine, { color: colors.tertiary, fontFamily: MONO_FONT }]}>
                Note: {note.trim()}
              </Text>
            ) : null}
            <Text
              style={[
                styles.smsLine,
                styles.urlLine,
                { color: colors.primary, fontFamily: MONO_FONT },
              ]}
            >
              {mapsUrl}
            </Text>
          </View>
        </View>

        {/* Optional Driver Note */}
        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: colors.onSurfaceVariant }]}>
            Optional Breakdown Note
          </Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="e.g., Flat tire inside right shoulder lane"
            placeholderTextColor={colors.outline}
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceContainerLow,
                borderColor: colors.outlineVariant,
                color: colors.onSurface,
              },
            ]}
          />
        </View>

        {/* Transparency Notice */}
        <View
          style={[
            styles.noticeBox,
            { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
          ]}
        >
          <MaterialIcon name="info" size={20} color={colors.primary} />
          <Text style={[styles.noticeText, { color: colors.onSurfaceVariant }]}>
            MAPTRIX does not send SMS automatically. Tapping below opens your device Messages
            composer with this text pre-filled so you can confirm sending.
          </Text>
        </View>

        {/* Send Action */}
        <Pressable
          onPress={handleSendSos}
          style={({ pressed }) => [
            styles.sendBtn,
            { backgroundColor: colors.primaryContainer, opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <MaterialIcon name="sms" size={20} color={colors.onPrimaryContainer} />
          <Text style={[styles.sendBtnText, { color: colors.onPrimaryContainer }]}>
            Open SMS to Send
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
    paddingHorizontal: 16,
    gap: 16,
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
  headerTitleWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  headerSub: {
    fontSize: 13,
  },
  recipientCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  recipientLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  recipientName: {
    fontSize: 16,
    fontWeight: '700',
  },
  recipientPhone: {
    fontSize: 11,
  },
  draftPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  draftPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  smsCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  smsHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  smsTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  smsTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  copyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  copyText: {
    fontSize: 11,
    fontWeight: '600',
  },
  smsBody: {
    gap: 6,
  },
  smsLine: {
    fontSize: 12,
    lineHeight: 18,
  },
  urlLine: {
    textDecorationLine: 'underline',
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  input: {
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  noticeBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
  sendBtn: {
    minHeight: 52,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sendBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
