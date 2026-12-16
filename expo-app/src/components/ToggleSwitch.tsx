import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useMaptrix } from '../context/MaptrixContext';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  label,
  description,
}) => {
  const { colors } = useMaptrix();

  return (
    <Pressable
      onPress={() => onChange(!checked)}
      accessibilityRole="switch"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.container,
        {
          backgroundColor: colors.surfaceContainer,
          borderColor: pressed ? colors.primary : colors.outlineVariant,
        },
      ]}
    >
      <View style={styles.textGroup}>
        <Text style={[styles.label, { color: colors.onSurface }]}>{label}</Text>
        {description ? (
          <Text style={[styles.description, { color: colors.onSurfaceVariant }]}>
            {description}
          </Text>
        ) : null}
      </View>

      <View
        style={[
          styles.track,
          {
            backgroundColor: checked ? colors.primaryContainer : colors.surfaceContainerHighest,
            borderColor: checked ? colors.primary : colors.outline,
          },
        ]}
      >
        <View
          style={[
            styles.thumb,
            {
              backgroundColor: checked ? colors.onPrimaryContainer : colors.outline,
              transform: [{ translateX: checked ? 20 : 0 }],
            },
          ]}
        />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  textGroup: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
  },
  track: {
    width: 48,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    padding: 3,
    justifyContent: 'center',
  },
  thumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
});
