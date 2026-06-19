import React, { useLayoutEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../types/navigation.types';
import { useProvider } from '../hooks/useProviders';
import { useReviews } from '../hooks/useReviews';
import { useAuthContext } from '../context/AuthContext';
import { LoadingScreen } from '../components/LoadingScreen';
import { ErrorMessage } from '../components/ErrorMessage';
import { StarRatingDisplay } from '../components/StarRating';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { ReviewCard } from '../components/ReviewCard';
import { Button } from '../components/Button';
import {
  getCategoryName,
  getCategoryPalette,
  getCategorySlug,
  getCategoryIconValue,
} from '../utils/marketplace';
import { CategoryIcon } from '../components/CategoryIcon';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { getErrorMessage } from '../utils/error';

type Props = NativeStackScreenProps<HomeStackParamList, 'ProviderDetail'>;

function StatChip({
  icon,
  value,
  label,
  accent,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
  label: string;
  accent?: string;
}) {
  return (
    <View style={styles.statChip}>
      <View style={[styles.statIcon, accent ? { backgroundColor: accent + '22' } : null]}>
        <Ionicons name={icon} size={18} color={accent ?? COLORS.primary} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function InfoTile({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.infoTile}>
      <View style={styles.infoTileIcon}>
        <Ionicons name={icon} size={18} color={COLORS.primary} />
      </View>
      <View style={styles.infoTileBody}>
        <Text style={styles.infoTileLabel}>{label}</Text>
        <Text style={styles.infoTileValue}>{value}</Text>
      </View>
    </View>
  );
}

export function ProviderDetailScreen({ navigation, route }: Props) {
  const { providerId } = route.params;
  const { isAuthenticated } = useAuthContext();
  const { data: provider, isLoading, error } = useProvider(providerId);
  const { data: reviews } = useReviews(providerId);

  useLayoutEffect(() => {
    if (provider?.businessName) {
      navigation.setOptions({ title: provider.businessName });
    }
  }, [navigation, provider?.businessName]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (error || !provider) {
    return (
      <View style={styles.center}>
        <ErrorMessage message={getErrorMessage(error, 'Provider not found')} />
      </View>
    );
  }

  const categoryName = getCategoryName(provider.categoryId);
  const slug = getCategorySlug(provider.categoryId);
  const categoryIcon = getCategoryIconValue(provider.categoryId);
  const palette = getCategoryPalette(slug);
  const reviewList = reviews ?? [];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={[COLORS.gradientStart, COLORS.gradientEnd, '#3B82F6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View style={styles.heroCircle1} />
        <View style={styles.heroCircle2} />

        <View style={[styles.heroAvatar, { backgroundColor: palette.bg }]}>
          <CategoryIcon icon={categoryIcon} slug={slug} size={36} color={palette.icon} />
        </View>

        <Text style={styles.heroName}>{provider.businessName}</Text>
        <Text style={styles.heroCategory}>{categoryName}</Text>

        <View style={styles.heroRatingRow}>
          <StarRatingDisplay rating={provider.avgRating} size={18} />
          <Text style={styles.heroReviewCount}>
            {provider.avgRating.toFixed(1)} · {provider.reviewCount} reviews
          </Text>
        </View>

        {provider.status === 'approved' ? (
          <View style={styles.verifiedBadge}>
            <Ionicons name="shield-checkmark" size={14} color={COLORS.success} />
            <Text style={styles.verified}>Verified professional</Text>
          </View>
        ) : null}
      </LinearGradient>

      <View style={styles.statsCard}>
        <StatChip
          icon="star"
          value={provider.avgRating.toFixed(1)}
          label="Rating"
          accent={COLORS.star}
        />
        <View style={styles.statDivider} />
        <StatChip
          icon="briefcase"
          value={`${provider.experienceYears}+`}
          label="Years"
          accent={palette.icon}
        />
        <View style={styles.statDivider} />
        <StatChip
          icon="chatbubbles"
          value={String(provider.reviewCount)}
          label="Reviews"
          accent={COLORS.primary}
        />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionAccent} />
          <Text style={styles.sectionTitle}>Details</Text>
        </View>
        <View style={styles.infoGrid}>
          <InfoTile icon="location" label="City" value={provider.city} />
          <InfoTile
            icon="map"
            label="Service areas"
            value={provider.serviceAreas.join(', ')}
          />
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionAccent} />
          <Text style={styles.sectionTitle}>About</Text>
        </View>
        <View style={styles.aboutCard}>
          <Text style={styles.bio}>{provider.bio}</Text>
        </View>
      </View>

      <WhatsAppButton
        whatsapp={provider.whatsapp}
        businessName={provider.businessName}
        categoryName={categoryName}
      />

      <View style={styles.reviewsSection}>
        <View style={styles.reviewHeader}>
          <View style={[styles.sectionHeader, styles.sectionHeaderInRow]}>
            <View style={styles.sectionAccent} />
            <Text style={styles.sectionTitle}>Reviews</Text>
          </View>
          {reviewList.length > 0 ? (
            <Pressable
              style={({ pressed }) => [styles.seeAllBtn, pressed && styles.seeAllBtnPressed]}
              onPress={() =>
                navigation.navigate('Reviews', {
                  providerId,
                  businessName: provider.businessName,
                })
              }
            >
              <Text style={styles.seeAllText}>See all</Text>
              <Ionicons name="chevron-forward" size={14} color={COLORS.primary} />
            </Pressable>
          ) : null}
        </View>

        {reviewList.length === 0 ? (
          <View style={styles.noReviews}>
            <Ionicons name="chatbubble-ellipses-outline" size={28} color={COLORS.textMuted} />
            <Text style={styles.noReviewsText}>No reviews yet. Be the first!</Text>
          </View>
        ) : (
          reviewList.slice(0, 2).map((review) => <ReviewCard key={review._id} review={review} />)
        )}

        {isAuthenticated ? (
          <Button
            title="Write a review"
            variant="secondary"
            icon="create-outline"
            onPress={() =>
              navigation.navigate('WriteReview', {
                providerId,
                businessName: provider.businessName,
              })
            }
          />
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingBottom: SPACING.xl,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING.md,
  },
  hero: {
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxl + SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    overflow: 'hidden',
  },
  heroCircle1: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -50,
    right: -30,
  },
  heroCircle2: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.06)',
    bottom: 40,
    left: -20,
  },
  heroAvatar: {
    width: 88,
    height: 88,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.35)',
    ...SHADOWS.lg,
  },
  heroName: {
    ...TYPOGRAPHY.hero,
    fontSize: 26,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  heroCategory: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '700',
    marginTop: SPACING.xs,
  },
  heroRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.md,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
  },
  heroReviewCount: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: SPACING.md,
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
  },
  verified: {
    fontSize: 13,
    color: COLORS.success,
    fontWeight: '700',
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.md,
    marginTop: -SPACING.xl,
    borderRadius: RADIUS.xl,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.lg,
  },
  statChip: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  statDivider: {
    width: 1,
    height: 48,
    backgroundColor: COLORS.border,
  },
  section: {
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  sectionAccent: {
    width: 4,
    height: 20,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  infoGrid: {
    gap: SPACING.sm,
  },
  infoTile: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.sm,
  },
  infoTileIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTileBody: {
    flex: 1,
  },
  infoTileLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  infoTileValue: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    lineHeight: 22,
  },
  aboutCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.sm,
  },
  bio: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  reviewsSection: {
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.lg,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  sectionHeaderInRow: {
    flex: 1,
    marginBottom: 0,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primarySoft,
    flexShrink: 0,
  },
  seeAllBtnPressed: {
    opacity: 0.75,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  noReviews: {
    alignItems: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  noReviewsText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
