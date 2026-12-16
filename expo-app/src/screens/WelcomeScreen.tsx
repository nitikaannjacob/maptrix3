import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { MaterialIcon } from '../components/MaterialIcon';
import { ThemeToggleButton } from '../components/ThemeToggleButton';

export const WelcomeScreen: React.FC = () => {
  const { role, setRole, navigate, colors } = useMaptrix();
  const insets = useSafeAreaInsets();

  const handleContinue = () => {
    navigate(role === 'driver' ? 'driver-dashboard' : 'receiver-dashboard', {
      direction: 'forward',
    });
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.surface }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(24, insets.top + 12),
            paddingBottom: Math.max(24, insets.bottom + 16),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Brand Header */}
        <View style={styles.header}>
          <View style={styles.themeBtnWrap}>
            <ThemeToggleButton />
          </View>
          <View
            style={[
              styles.logoBox,
              {
                backgroundColor: colors.surfaceContainer,
                borderColor: colors.primary,
              },
            ]}
          >
            <Svg width={48} height={48} viewBox="0 0 48 48">
              <Circle
                cx="24"
                cy="24"
                r="20"
                stroke={colors.primaryContainer}
                strokeWidth={2}
                strokeDasharray={[4, 3]}
                fill="none"
              />
              <Path
                d="M24 8L35 34L24 28L13 34L24 8Z"
                fill={colors.primaryContainer}
                fillOpacity={0.2}
                stroke={colors.primary}
                strokeWidth={2}
                strokeLinejoin="round"
              />
              <Circle cx="24" cy="22" r="3" fill={colors.gps} />
            </Svg>
          </View>
          <View style={styles.titleBlock}>
            <Text style={[styles.brandTitle, { color: colors.onSurface }]}>MAPTRIX</Text>
            <Text style={[styles.brandSubtitle, { color: colors.primary }]}>
              Navigate Beyond Signal.
            </Text>
          </View>
          <Text style={[styles.description, { color: colors.onSurfaceVariant }]}>
            AI-powered GNSS-denied navigation and emergency location sharing. Seamless dead
            reckoning in tunnels paired with instant SMS breakdown assistance.
          </Text>
        </View>

        {/* Role Selection Cards */}
        <View style={styles.roleSection}>
          <View style={styles.roleHeaderRow}>
            <Text style={[styles.sectionHeading, { color: colors.onSurfaceVariant }]}>
              Select your active role
            </Text>
            <Text style={[styles.versionTag, { color: colors.primary, fontFamily: MONO_FONT }]}>
              v2.4 GNSS-DR
            </Text>
          </View>

          {/* Driver Mode Card */}
          <Pressable
            onPress={() => setRole('driver')}
            style={[
              styles.roleCard,
              {
                backgroundColor:
                  role === 'driver' ? colors.surfaceContainerHigh : colors.surfaceContainer,
                borderColor: role === 'driver' ? colors.primary : colors.outlineVariant,
                borderWidth: role === 'driver' ? 2 : 1,
              },
            ]}
          >
            <View
              style={[styles.roleIconBox, { backgroundColor: colors.primaryContainer }]}
            >
              <MaterialIcon name="directions_car" size={28} color={colors.onPrimaryContainer} />
            </View>
            <View style={styles.roleBody}>
              <View style={styles.roleTitleRow}>
                <Text style={[styles.roleTitle, { color: colors.onSurface }]}>Driver Mode</Text>
                <MaterialIcon
                  name={role === 'driver' ? 'check_circle' : 'radio_button_unchecked'}
                  size={22}
                  color={role === 'driver' ? colors.primary : colors.outline}
                />
              </View>
              <Text style={[styles.roleDesc, { color: colors.onSurfaceVariant }]}>
                Live GPS tracking, inertial dead reckoning in tunnels, sensor fusion, and one-tap
                SOS dispatch.
              </Text>
              <View style={styles.tagsRow}>
                <Text style={[styles.tagText, { color: colors.gps }]}>GPS</Text>
                <Text style={{ color: colors.outline }}>•</Text>
                <Text style={[styles.tagText, { color: colors.deadReckoning }]}>
                  Dead Reckoning
                </Text>
                <Text style={{ color: colors.outline }}>•</Text>
                <Text style={[styles.tagText, { color: colors.error }]}>SOS</Text>
              </View>
            </View>
          </Pressable>

          {/* Emergency Contact Mode Card */}
          <Pressable
            onPress={() => setRole('receiver')}
            style={[
              styles.roleCard,
              {
                backgroundColor:
                  role === 'receiver' ? colors.surfaceContainerHigh : colors.surfaceContainer,
                borderColor: role === 'receiver' ? colors.primary : colors.outlineVariant,
                borderWidth: role === 'receiver' ? 2 : 1,
              },
            ]}
          >
            <View
              style={[styles.roleIconBox, { backgroundColor: colors.secondaryContainer }]}
            >
              <MaterialIcon name="shield_person" size={28} color={colors.onSecondaryContainer} />
            </View>
            <View style={styles.roleBody}>
              <View style={styles.roleTitleRow}>
                <Text style={[styles.roleTitle, { color: colors.onSurface }]}>
                  Emergency Contact Mode
                </Text>
                <MaterialIcon
                  name={role === 'receiver' ? 'check_circle' : 'radio_button_unchecked'}
                  size={22}
                  color={role === 'receiver' ? colors.primary : colors.outline}
                />
              </View>
              <Text style={[styles.roleDesc, { color: colors.onSurfaceVariant }]}>
                Receive breakdown alerts, inspect last GPS fixes, and view estimated driver position
                on map.
              </Text>
              <View style={styles.tagsRow}>
                <Text style={[styles.tagText, { color: colors.secondary }]}>SMS Receiver</Text>
                <Text style={{ color: colors.outline }}>•</Text>
                <Text style={[styles.tagText, { color: colors.primary }]}>Live Map</Text>
              </View>
            </View>
          </Pressable>
        </View>

        {/* Bottom CTA */}
        <View style={styles.footer}>
          <Pressable
            onPress={handleContinue}
            style={({ pressed }) => [
              styles.ctaButton,
              {
                backgroundColor: colors.primaryContainer,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <Text style={[styles.ctaText, { color: colors.onPrimaryContainer }]}>
              {role === 'driver' ? 'Get Started as Driver' : 'Open Emergency Monitor'}
            </Text>
            <MaterialIcon name="arrow_forward" size={20} color={colors.onPrimaryContainer} />
          </Pressable>
          <Text style={[styles.footerNote, { color: colors.outline }]}>
            Intelligent Navigation & Emergency Assistance System
          </Text>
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    gap: 24,
  },
  header: {
    position: 'relative',
    alignItems: 'center',
    gap: 14,
    paddingTop: 12,
  },
  themeBtnWrap: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  logoBox: {
    width: 80,
    height: 80,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    alignItems: 'center',
    gap: 4,
  },
  brandTitle: {
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  brandSubtitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  roleSection: {
    gap: 12,
  },
  roleHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '600',
  },
  versionTag: {
    fontSize: 11,
  },
  roleCard: {
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },
  roleIconBox: {
    width: 54,
    height: 54,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleBody: {
    flex: 1,
    gap: 4,
  },
  roleTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  roleTitle: {
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
  },
  roleDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 4,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  footer: {
    gap: 10,
  },
  ctaButton: {
    minHeight: 52,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: {
    fontSize: 15,
    fontWeight: '700',
  },
  footerNote: {
    fontSize: 11,
    textAlign: 'center',
  },
});
