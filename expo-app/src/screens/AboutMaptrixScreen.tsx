import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { MaterialIcon } from '../components/MaterialIcon';

export const AboutMaptrixScreen: React.FC = () => {
  const { goBack, colors } = useMaptrix();
  const insets = useSafeAreaInsets();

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
          <Text style={[styles.headerTitle, { color: colors.onSurface }]}>About MAPTRIX</Text>
        </View>

        {/* Brand Summary */}
        <View
          style={[
            styles.brandCard,
            { backgroundColor: colors.surfaceContainer, borderColor: colors.primary },
          ]}
        >
          <Svg width={44} height={44} viewBox="0 0 48 48">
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
          <Text style={[styles.brandName, { color: colors.onSurface }]}>MAPTRIX</Text>
          <Text style={[styles.tagline, { color: colors.primary }]}>Navigate Beyond Signal.</Text>
          <Text style={[styles.buildTag, { color: colors.onSurfaceVariant, fontFamily: MONO_FONT }]}>
            Build v2.4.0 • Expo React Native GNSS-DR
          </Text>
        </View>

        {/* System Architecture */}
        <View
          style={[
            styles.infoCard,
            { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.onSurface }]}>Core Capabilities</Text>
          <Text style={[styles.cardBody, { color: colors.onSurfaceVariant }]}>
            Designed for GNSS-denied environments such as highway tunnels, urban canyons, and
            mountain corridors. Combines GPS/NavIC fixes with 50 Hz accelerometer, gyroscope, and
            magnetometer telemetry using AI speed estimation and Kalman sensor fusion.
          </Text>
        </View>

        {/* Project Context */}
        <View
          style={[
            styles.infoCard,
            { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.onSurface }]}>
            Academic & Demonstration Scope
          </Text>
          <Text style={[styles.cardBody, { color: colors.onSurfaceVariant }]}>
            Developed as a third-year Computer Science & Engineering mini-project and ISRO
            navigation demonstration prototype. Coordinates and uncertainty metrics shown in
            preview mode are illustrative.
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
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  brandCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  brandName: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 4,
  },
  tagline: {
    fontSize: 13,
    fontWeight: '600',
  },
  buildTag: {
    fontSize: 11,
  },
  infoCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 20,
  },
});
