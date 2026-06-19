import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Category } from '../types/marketplace.types';
import { COLORS, RADIUS, SHADOWS, CATEGORY_COLORS, SPACING } from '../constants/theme';
import { CategoryIcon } from './CategoryIcon';

interface Props {
  category: Category;
  onPress: () => void;
}

export function CategoryCard({ category, onPress }: Props) {
  const palette = CATEGORY_COLORS[category.slug] ?? CATEGORY_COLORS.default;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
    >
      <View style={[styles.iconCircle, { backgroundColor: palette.bg }]}>
        <CategoryIcon
          icon={category.icon}
          slug={category.slug}
          size={26}
          color={palette.icon}
        />
      </View>
      <Text style={styles.name} numberOfLines={2}>
        {category.name}
      </Text>
      <View style={styles.arrow}>
        <Ionicons name="chevron-forward" size={14} color={COLORS.textMuted} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    margin: SPACING.xs,
    minHeight: 122,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.md,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 18,
  },
  arrow: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
  },
});
