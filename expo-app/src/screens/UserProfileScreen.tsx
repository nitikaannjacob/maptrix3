import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { Avatar } from '../components/Avatar';
import { BottomNav } from '../components/BottomNav';
import { MaterialIcon } from '../components/MaterialIcon';
import { ThemeToggleButton } from '../components/ThemeToggleButton';

export const UserProfileScreen: React.FC = () => {
  const { role, driver, updateDriver, emergencyContact, navigate, showToast, colors } =
    useMaptrix();
  const insets = useSafeAreaInsets();

  const [editingVehicle, setEditingVehicle] = useState(false);
  const [vehicleModel, setVehicleModel] = useState(driver.vehicleModel);
  const [vehicleColor, setVehicleColor] = useState(driver.vehicleColor);
  const [plateNumber, setPlateNumber] = useState(driver.plateNumber);

  const isDriver = role === 'driver';
  const displayAvatar = isDriver ? driver.avatarUrl : emergencyContact.avatarUrl;
  const displayName = isDriver ? driver.name : emergencyContact.name;
  const displayPhone = isDriver ? driver.phone : emergencyContact.phone;

  const handleSaveVehicle = () => {
    if (!vehicleModel.trim() || !plateNumber.trim()) return;
    updateDriver({
      vehicleModel: vehicleModel.trim(),
      vehicleColor: vehicleColor.trim() || 'Midnight Navy',
      plateNumber: plateNumber.trim().toUpperCase(),
    });
    setEditingVehicle(false);
    showToast('Vehicle details updated');
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.surface }]}>
      {/* Top Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.surfaceContainerLow,
            borderBottomColor: colors.outlineVariant,
            paddingTop: Math.max(14, insets.top + 8),
          },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.onSurface }]}>Profile</Text>
        <View style={styles.headerActions}>
          <ThemeToggleButton />
          <Pressable
            onPress={() => navigate('settings', { direction: 'forward' })}
            accessibilityLabel="Open settings"
            style={[
              styles.iconBtn,
              { backgroundColor: colors.surfaceContainerHigh, borderColor: colors.outlineVariant },
            ]}
          >
            <MaterialIcon name="settings" size={20} color={colors.onSurface} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* User Identity Card */}
        <View
          style={[
            styles.identityCard,
            { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
          ]}
        >
          <Avatar
            src={displayAvatar}
            name={displayName}
            size={64}
            borderColor={colors.primary}
            borderWidth={2}
          />
          <View style={styles.identityBody}>
            <Text style={[styles.identityName, { color: colors.onSurface }]}>{displayName}</Text>
            <Text
              style={[
                styles.identityPhone,
                { color: colors.onSurfaceVariant, fontFamily: MONO_FONT },
              ]}
            >
              {displayPhone}
            </Text>
            <View style={[styles.modePill, { backgroundColor: colors.surfaceContainerHigh }]}>
              <Text style={[styles.modePillText, { color: colors.primary }]}>
                {isDriver ? 'Driver Mode Active' : 'Emergency Contact Mode Active'}
              </Text>
            </View>
          </View>
        </View>

        {/* Registered Vehicle */}
        <View
          style={[
            styles.vehicleCard,
            { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant },
          ]}
        >
          <View style={styles.vehicleHead}>
            <Text style={[styles.vehicleTitle, { color: colors.onSurface }]}>
              Registered Vehicle
            </Text>
            <Pressable onPress={() => setEditingVehicle((e) => !e)}>
              <Text style={[styles.editLink, { color: colors.primary }]}>
                {editingVehicle ? 'Cancel' : 'Edit'}
              </Text>
            </Pressable>
          </View>

          {editingVehicle ? (
            <View style={styles.editForm}>
              <TextInput
                value={vehicleModel}
                onChangeText={setVehicleModel}
                placeholder="Vehicle Model"
                placeholderTextColor={colors.outline}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surfaceContainer,
                    borderColor: colors.outlineVariant,
                    color: colors.onSurface,
                  },
                ]}
              />
              <View style={styles.twoColRow}>
                <TextInput
                  value={vehicleColor}
                  onChangeText={setVehicleColor}
                  placeholder="Color"
                  placeholderTextColor={colors.outline}
                  style={[
                    styles.input,
                    styles.halfInput,
                    {
                      backgroundColor: colors.surfaceContainer,
                      borderColor: colors.outlineVariant,
                      color: colors.onSurface,
                    },
                  ]}
                />
                <TextInput
                  value={plateNumber}
                  onChangeText={setPlateNumber}
                  placeholder="Plate No."
                  placeholderTextColor={colors.outline}
                  autoCapitalize="characters"
                  style={[
                    styles.input,
                    styles.halfInput,
                    {
                      backgroundColor: colors.surfaceContainer,
                      borderColor: colors.outlineVariant,
                      color: colors.onSurface,
                      fontFamily: MONO_FONT,
                    },
                  ]}
                />
              </View>
              <Pressable
                onPress={handleSaveVehicle}
                style={[styles.saveBtn, { backgroundColor: colors.primaryContainer }]}
              >
                <Text style={[styles.saveBtnText, { color: colors.onPrimaryContainer }]}>
                  Save Vehicle
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.vehicleRows}>
              <View style={styles.vehicleRow}>
                <Text style={[styles.vehicleLabel, { color: colors.onSurfaceVariant }]}>Model</Text>
                <Text style={[styles.vehicleVal, { color: colors.onSurface }]}>
                  {driver.vehicleModel} ({driver.vehicleColor})
                </Text>
              </View>
              <View style={styles.vehicleRow}>
                <Text style={[styles.vehicleLabel, { color: colors.onSurfaceVariant }]}>
                  Registration
                </Text>
                <Text style={[styles.plateVal, { color: colors.primary, fontFamily: MONO_FONT }]}>
                  {driver.plateNumber}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Quick Links */}
        <View style={styles.linksGroup}>
          <Pressable
            onPress={() => navigate('emergency-contact', { direction: 'forward' })}
            style={[
              styles.linkCard,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <MaterialIcon name="contact_emergency" size={22} color={colors.primary} />
            <View style={styles.linkBody}>
              <Text style={[styles.linkTitle, { color: colors.onSurface }]}>
                Emergency Contacts
              </Text>
              <Text style={[styles.linkSub, { color: colors.onSurfaceVariant }]}>
                {emergencyContact.name} ({emergencyContact.phone})
              </Text>
            </View>
            <MaterialIcon name="chevron_right" size={20} color={colors.onSurfaceVariant} />
          </Pressable>

          <Pressable
            onPress={() => navigate('permissions', { direction: 'forward' })}
            style={[
              styles.linkCard,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <MaterialIcon name="sensors" size={22} color={colors.gps} />
            <View style={styles.linkBody}>
              <Text style={[styles.linkTitle, { color: colors.onSurface }]}>
                Permissions & Sensor Status
              </Text>
              <Text style={[styles.linkSub, { color: colors.onSurfaceVariant }]}>
                GPS, IMU, SMS & Magnetometer
              </Text>
            </View>
            <MaterialIcon name="chevron_right" size={20} color={colors.onSurfaceVariant} />
          </Pressable>

          <Pressable
            onPress={() => navigate('welcome', { direction: 'back' })}
            style={[
              styles.linkCard,
              { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant },
            ]}
          >
            <MaterialIcon name="swap_horiz" size={22} color={colors.secondary} />
            <View style={styles.linkBody}>
              <Text style={[styles.linkTitle, { color: colors.onSurface }]}>Switch User Role</Text>
              <Text style={[styles.linkSub, { color: colors.onSurfaceVariant }]}>
                {isDriver ? 'Change to Emergency Contact Mode' : 'Change to Driver Mode'}
              </Text>
            </View>
            <MaterialIcon name="chevron_right" size={20} color={colors.onSurfaceVariant} />
          </Pressable>
        </View>
      </ScrollView>

      <BottomNav variant={role} active="profile" />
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
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  identityCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  identityBody: {
    flex: 1,
    gap: 3,
  },
  identityName: {
    fontSize: 18,
    fontWeight: '700',
  },
  identityPhone: {
    fontSize: 12,
  },
  modePill: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  modePillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  vehicleCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  vehicleHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  vehicleTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  editLink: {
    fontSize: 12,
    fontWeight: '600',
  },
  editForm: {
    gap: 8,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  halfInput: {
    flex: 1,
  },
  saveBtn: {
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  vehicleRows: {
    gap: 8,
  },
  vehicleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  vehicleLabel: {
    fontSize: 14,
  },
  vehicleVal: {
    fontSize: 14,
  },
  plateVal: {
    fontSize: 12,
  },
  linksGroup: {
    gap: 10,
  },
  linkCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  linkBody: {
    flex: 1,
    gap: 2,
  },
  linkTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  linkSub: {
    fontSize: 13,
  },
});
