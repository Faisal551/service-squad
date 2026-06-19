import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Provider } from '../types/marketplace.types';
import {
  getCategoryName,
  getCategoryPalette,
  getCategorySlug,
  getCategoryIconValue,
} from '../utils/marketplace';
import { CategoryIcon } from './CategoryIcon';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';

interface Props {
  provider: Provider;
  onPress: () => void;
}

export function ProviderCard({ provider, onPress }: Props) {
  const categoryName = getCategoryName(provider.categoryId);
  const slug = getCategorySlug(provider.categoryId);
  const categoryIcon = getCategoryIconValue(provider.categoryId);
  const palette = getCategoryPalette(slug);
  const isTopRated = provider.avgRating >= 4.5 && provider.reviewCount >= 3;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
    >
      <View style={[styles.accent, { backgroundColor: palette.icon }]} />

      <View style={[styles.avatar, { backgroundColor: palette.bg }]}>
        <CategoryIcon icon={categoryIcon} slug={slug} size={26} color={palette.icon} />
      </View>

      <View style={styles.body}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>
            {provider.businessName}
          </Text>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={12} color={COLORS.star} />
            <Text style={styles.rating}>{provider.avgRating.toFixed(1)}</Text>
          </View>
        </View>

        <View style={styles.categoryRow}>
          <Text style={[styles.category, { color: palette.icon }]}>{categoryName}</Text>
          {provider.status === 'approved' ? (
            <View style={styles.verifiedChip}>
              <Ionicons name="shield-checkmark" size={11} color={COLORS.success} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          ) : null}
          {isTopRated ? (
            <View style={styles.topChip}>
              <Ionicons name="flame" size={11} color={COLORS.accent} />
              <Text style={styles.topText}>Top rated</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <View style={styles.metaIcon}>
              <Ionicons name="location" size={12} color={COLORS.primary} />
            </View>
            <Text style={styles.meta}>{provider.city}</Text>
          </View>
          <View style={styles.metaItem}>
            <View style={styles.metaIcon}>
              <Ionicons name="briefcase" size={12} color={COLORS.primary} />
            </View>
            <Text style={styles.meta}>{provider.experienceYears} yrs exp</Text>
          </View>
          <View style={styles.metaItem}>
            <View style={styles.metaIcon}>
              <Ionicons name="chatbubbles" size={12} color={COLORS.primary} />
            </View>
            <Text style={styles.meta}>{provider.reviewCount} reviews</Text>
          </View>
        </View>
      </View>

      <View style={styles.chevronWrap}>
        <Ionicons name="chevron-forward" size={16} color={COLORS.primary} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    overflow: 'hidden',
    ...SHADOWS.md,
    gap: SPACING.md,
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.985 }],
  },
  accent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  body: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  name: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
    flex: 1,
    letterSpacing: -0.2,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  rating: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  category: {
    fontSize: 13,
    fontWeight: '700',
  },
  verifiedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.success,
  },
  topChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  topText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.warning,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaIcon: {
    width: 22,
    height: 22,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chevronWrap: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
