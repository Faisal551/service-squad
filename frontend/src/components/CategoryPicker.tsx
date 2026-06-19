import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Category } from '../types/marketplace.types';
import {
  COLORS,
  RADIUS,
  SHADOWS,
  CATEGORY_COLORS,
  SPACING,
} from '../constants/theme';
import { CategoryIcon } from './CategoryIcon';

interface Props {
  categories: Category[];
  value: string;
  onChange: (categoryId: string) => void;
  label?: string;
}

export function CategoryPicker({ categories, value, onChange, label }: Props) {
  return (
    <View style={styles.wrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Text style={styles.hint}>Tap a service category that best matches your work</Text>
      <View style={styles.grid}>
        {categories.map((category) => {
          const selected = value === category._id;
          const palette = CATEGORY_COLORS[category.slug] ?? CATEGORY_COLORS.default;

          return (
            <Pressable
              key={category._id}
              style={({ pressed }) => [
                styles.tile,
                selected && styles.tileSelected,
                pressed && styles.tilePressed,
              ]}
              onPress={() => onChange(category._id)}
            >
              <View style={[styles.iconCircle, { backgroundColor: palette.bg }]}>
                <CategoryIcon
                  icon={category.icon}
                  slug={category.slug}
                  size={26}
                  color={palette.icon}
                />
              </View>
              <Text
                style={[styles.name, selected && styles.nameSelected]}
                numberOfLines={2}
              >
                {category.name}
              </Text>
              {selected ? (
                <View style={styles.checkBadge}>
                  <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  hint: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: SPACING.sm,
    lineHeight: 18,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  tile: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    padding: SPACING.md,
    minHeight: 118,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  tileSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
    ...SHADOWS.md,
  },
  tilePressed: {
    opacity: 0.94,
    transform: [{ scale: 0.98 }],
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    lineHeight: 17,
  },
  nameSelected: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  checkBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    width: 22,
    height: 22,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
