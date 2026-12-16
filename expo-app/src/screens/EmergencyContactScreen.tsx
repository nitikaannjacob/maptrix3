import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMaptrix } from '../context/MaptrixContext';
import { MONO_FONT } from '../theme/colors';
import { MaterialIcon } from '../components/MaterialIcon';
import { ToggleSwitch } from '../components/ToggleSwitch';

export const EmergencyContactScreen: React.FC = () => {
  const { emergencyContact, updateEmergencyContact, goBack, showToast, colors } = useMaptrix();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState(emergencyContact.name);
  const [phone, setPhone] = useState(emergencyContact.phone);
  const [relationship, setRelationship] = useState(emergencyContact.relationship);
  const [includeUncertaintyRadius, setIncludeUncertaintyRadius] = useState(
    emergencyContact.includeUncertaintyRadius
  );

  const handleSave = () => {
    if (!name.trim() || !phone.trim()) {
      showToast('Please enter both contact name and mobile number');
      return;
    }
    updateEmergencyContact({
      ...emergencyContact,
      name: name.trim(),
      phone: phone.trim(),
      relationship: relationship.trim() || 'Primary Contact',
      includeUncertaintyRadius,
    });
    goBack('profile');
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
        keyboardShouldPersistTaps="handled"
      >
        {/* Contextual Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => goBack('profile')}
            accessibilityLabel="Go back"
            style={[
              styles.backBtn,
              { backgroundColor: colors.surfaceContainerHigh, borderColor: colors.outlineVariant },
            ]}
          >
            <MaterialIcon name="arrow_back" size={22} color={colors.onSurface} />
          </Pressable>
          <View>
            <Text style={[styles.headerTitle, { color: colors.onSurface }]}>Emergency Contact</Text>
            <Text style={[styles.headerSub, { color: colors.onSurfaceVariant }]}>
              Register SMS SOS recipient
            </Text>
          </View>
        </View>

        {/* Form Fields */}
        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.onSurface }]}>Contact Full Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Contact Full Name"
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

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.onSurface }]}>Mobile Number (SMS)</Text>
            <View
              style={[
                styles.phoneBox,
                {
                  backgroundColor: colors.surfaceContainerLow,
                  borderColor: colors.outlineVariant,
                },
              ]}
            >
              <MaterialIcon name="call" size={20} color={colors.onSurfaceVariant} />
              <TextInput
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="+91 98450 11223"
                placeholderTextColor={colors.outline}
                style={[styles.phoneInput, { color: colors.onSurface, fontFamily: MONO_FONT }]}
              />
            </View>
            <Text style={[styles.hint, { color: colors.onSurfaceVariant }]}>
              Used for offline-capable SMS SOS dispatch.
            </Text>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.onSurface }]}>Relationship</Text>
            <TextInput
              value={relationship}
              onChangeText={setRelationship}
              placeholder="Relationship"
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

          <ToggleSwitch
            checked={includeUncertaintyRadius}
            onChange={setIncludeUncertaintyRadius}
            label="Include Uncertainty Radius"
            description="Attach ±m error estimate in SOS SMS."
          />
        </View>

        {/* Save Button */}
        <Pressable
          onPress={handleSave}
          style={({ pressed }) => [
            styles.saveBtn,
            { backgroundColor: colors.primaryContainer, opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <MaterialIcon name="check" size={20} color={colors.onPrimaryContainer} />
          <Text style={[styles.saveBtnText, { color: colors.onPrimaryContainer }]}>
            Save Emergency Contact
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
  form: {
    flex: 1,
    gap: 16,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
  input: {
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  phoneBox: {
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  phoneInput: {
    flex: 1,
    fontSize: 15,
  },
  hint: {
    fontSize: 12,
  },
  saveBtn: {
    minHeight: 52,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 'auto',
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
