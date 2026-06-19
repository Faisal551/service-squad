import React from 'react';
import { StyleSheet, Text, TextStyle, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCategoryIcon, CategoryIconName } from '../constants/icons';

interface CategoryIconProps {
  icon?: string | null;
  slug: string;
  size?: number;
  color?: string;
  style?: ViewStyle;
  emojiStyle?: TextStyle;
}

export function CategoryIcon({
  icon,
  slug,
  size = 26,
  color = '#1D4ED8',
  style,
  emojiStyle,
}: CategoryIconProps) {
  if (icon) {
    return (
      <Text style={[styles.emoji, { fontSize: size + 4 }, emojiStyle]} accessibilityLabel={slug}>
        {icon}
      </Text>
    );
  }

  return (
    <Ionicons
      name={getCategoryIcon(slug) as CategoryIconName}
      size={size}
      color={color}
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  emoji: {
    lineHeight: undefined,
    textAlign: 'center',
  },
});
