import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useMaptrix } from '../context/MaptrixContext';
import { MaterialIcon } from './MaterialIcon';

export const ThemeToggleButton: React.FC = () => {
  const { theme, colors, toggleTheme } = useMaptrix();
  const isDark = theme === 'dark';

  return (
    <Pressable
      onPress={toggleTheme}
      accessibilityRole="button"
      accessibilityLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: colors.surfaceContainerHigh,
          borderColor: colors.outlineVariant,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <MaterialIcon
        name={isDark ? 'light_mode' : 'dark_mode'}
        size={20}
        color={isDark ? colors.tertiary : colors.primary}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
