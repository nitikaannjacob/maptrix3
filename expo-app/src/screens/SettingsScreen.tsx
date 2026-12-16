import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMaptrix } from '../context/MaptrixContext';
import { MaterialIcon } from '../components/MaterialIcon';
import { ToggleSwitch } from '../components/ToggleSwitch';

export const SettingsScreen: React.FC = () => {
  const { settings, updateSettings, navigate, goBack, showToast, colors } = useMaptrix();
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
            onPress={() => goBack('driver-dashboard')}
            accessibilityLabel="Go back"
            style={[
              styles.backBtn,
              { backgroundColor: colors.surfaceContainerHigh, borderColor: colors.outlineVariant },
            ]}
          >
            <MaterialIcon name="arrow_back" size={22} color={colors.onSurface} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.onSurface }]}>Settings</Text>
        </View>

        {/* Appearance */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.onSurfaceVariant }]}>Appearance</Text>
          <View
            style={[
              styles.themeGroup,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <Pressable
              onPress={() => {
                if (settings.theme !== 'light') {
                  updateSettings({ theme: 'light' });
                  showToast('Light mode enabled');
                }
              }}
              style={[
                styles.themeBtn,
                {
                  backgroundColor:
                    settings.theme === 'light' ? colors.primaryContainer : 'transparent',
                },
              ]}
            >
              <MaterialIcon
                name="light_mode"
                size={18}
                color={
                  settings.theme === 'light' ? colors.onPrimaryContainer : colors.onSurfaceVariant
                }
              />
              <Text
                style={[
                  styles.themeBtnText,
                  {
                    color:
                      settings.theme === 'light'
                        ? colors.onPrimaryContainer
                        : colors.onSurfaceVariant,
                  },
                ]}
              >
                Light Mode
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                if (settings.theme !== 'dark') {
                  updateSettings({ theme: 'dark' });
                  showToast('Dark mode enabled');
                }
              }}
              style={[
                styles.themeBtn,
                {
                  backgroundColor:
                    settings.theme === 'dark' ? colors.primaryContainer : 'transparent',
                },
              ]}
            >
              <MaterialIcon
                name="dark_mode"
                size={18}
                color={
                  settings.theme === 'dark' ? colors.onPrimaryContainer : colors.onSurfaceVariant
                }
              />
              <Text
                style={[
                  styles.themeBtnText,
                  {
                    color:
                      settings.theme === 'dark'
                        ? colors.onPrimaryContainer
                        : colors.onSurfaceVariant,
                  },
                ]}
              >
                Dark Mode
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Navigation & Sensors */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.onSurfaceVariant }]}>
            Navigation & Sensors
          </Text>

          <Pressable
            onPress={() => navigate('nav-preferences', { direction: 'forward' })}
            style={[
              styles.navCard,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <MaterialIcon name="tune" size={22} color={colors.primary} />
            <View style={styles.navBody}>
              <Text style={[styles.navTitle, { color: colors.onSurface }]}>
                Navigation Preferences
              </Text>
              <Text style={[styles.navSub, { color: colors.onSurfaceVariant }]}>
                Dead reckoning & fusion thresholds
              </Text>
            </View>
            <MaterialIcon name="chevron_right" size={20} color={colors.onSurfaceVariant} />
          </Pressable>

          <Pressable
            onPress={() => navigate('permissions', { direction: 'forward' })}
            style={[
              styles.navCard,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <MaterialIcon name="verified_user" size={22} color={colors.gps} />
            <View style={styles.navBody}>
              <Text style={[styles.navTitle, { color: colors.onSurface }]}>
                Permissions & Sensor Status
              </Text>
              <Text style={[styles.navSub, { color: colors.onSurfaceVariant }]}>
                Location, IMU & SMS permissions
              </Text>
            </View>
            <MaterialIcon name="chevron_right" size={20} color={colors.onSurfaceVariant} />
          </Pressable>
        </View>

        {/* Alerts & Safety */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.onSurfaceVariant }]}>
            Alerts & Safety
          </Text>
          <ToggleSwitch
            checked={settings.voiceTunnelAlerts}
            onChange={(val) => {
              updateSettings({ voiceTunnelAlerts: val });
              showToast(`Voice Tunnel Alerts ${val ? 'enabled' : 'disabled'}`);
            }}
            label="Voice Tunnel Alerts"
          />
          <ToggleSwitch
            checked={settings.highContrastNightMap}
            onChange={(val) => {
              updateSettings({ highContrastNightMap: val });
              showToast(`High-Contrast Map ${val ? 'enabled' : 'disabled'}`);
            }}
            label="High-Contrast Map"
          />
        </View>

        {/* System */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.onSurfaceVariant }]}>System</Text>
          <Pressable
            onPress={() => navigate('about', { direction: 'forward' })}
            style={[
              styles.navCard,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <MaterialIcon name="info" size={22} color={colors.primary} />
            <View style={styles.navBody}>
              <Text style={[styles.navTitle, { color: colors.onSurface }]}>About MAPTRIX</Text>
              <Text style={[styles.navSub, { color: colors.onSurfaceVariant }]}>
                Architecture, ISRO demo & version
              </Text>
            </View>
            <MaterialIcon name="chevron_right" size={20} color={colors.onSurfaceVariant} />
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
  section: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  themeGroup: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 6,
    gap: 8,
  },
  themeBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  themeBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  navCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  navBody: {
    flex: 1,
    gap: 2,
  },
  navTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  navSub: {
    fontSize: 13,
  },
});
