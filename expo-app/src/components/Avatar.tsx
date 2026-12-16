import React, { useState } from 'react';
import { Image, StyleSheet, Text, View, type ImageStyle, type StyleProp } from 'react-native';
import { useMaptrix } from '../context/MaptrixContext';

interface AvatarProps {
  src?: string;
  name: string;
  size?: number;
  borderColor?: string;
  borderWidth?: number;
  style?: StyleProp<ImageStyle>;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  size = 44,
  borderColor,
  borderWidth = 1,
  style,
}) => {
  const { colors } = useMaptrix();
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const resolvedBorderColor = borderColor ?? colors.primary;

  if (!src || failed) {
    return (
      <View
        accessibilityLabel={name}
        style={[
          styles.fallback,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: colors.primaryContainer,
            borderColor: resolvedBorderColor,
            borderWidth,
          },
        ]}
      >
        <Text
          style={{
            color: colors.onPrimaryContainer,
            fontSize: Math.max(12, Math.round(size * 0.34)),
            fontWeight: '700',
          }}
        >
          {initials}
        </Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri: src }}
      accessibilityLabel={name}
      onError={() => setFailed(true)}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: resolvedBorderColor,
          borderWidth,
          backgroundColor: colors.surfaceContainerHigh,
        },
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
