import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ProfileStackParamList } from '../types/navigation.types';
import { useMyProvider } from '../hooks/useProviders';
import { LoadingScreen } from '../components/LoadingScreen';
import { Button } from '../components/Button';
import { StarRatingDisplay } from '../components/StarRating';
import {
  getCategoryName,
  getProviderStatusColor,
  getProviderStatusLabel,
} from '../utils/marketplace';
import { COLORS, SPACING } from '../constants/theme';

type Props = NativeStackScreenProps<ProfileStackParamList, 'ProviderDashboard'>;

export function ProviderDashboardScreen({ navigation }: Props) {
  const { data: provider, isLoading, error, refetch, isFetching } = useMyProvider();

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );

  if (isLoading && !provider) {
    return <LoadingScreen />;
  }

  if (error || !provider) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>No provider profile found.</Text>
        <Button
          title="Create profile"
          onPress={() => navigation.navigate('ProviderOnboarding')}
        />
      </View>
    );
  }

  const statusColor = getProviderStatusColor(provider.status);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={[styles.banner, { backgroundColor: statusColor + '22' }]}>
        <Text style={[styles.bannerText, { color: statusColor }]}>
          {getProviderStatusLabel(provider.status)}
        </Text>
        {provider.status === 'rejected' && provider.rejectionReason ? (
          <Text style={styles.reason}>{provider.rejectionReason}</Text>
        ) : null}
        {provider.status === 'pending' ? (
          <Text style={styles.hint}>Your profile is not visible to customers yet.</Text>
        ) : null}
        {provider.status === 'approved' ? (
          <Text style={styles.hintApproved}>Your profile is live and visible to customers.</Text>
        ) : null}
      </View>

      {isFetching && provider ? (
        <Text style={styles.refreshing}>Updating status...</Text>
      ) : null}

      <Text style={styles.name}>{provider.businessName}</Text>
      <Text style={styles.category}>{getCategoryName(provider.categoryId)}</Text>
      <View style={styles.stats}>
        <StarRatingDisplay rating={provider.avgRating} size={18} />
        <Text style={styles.reviews}>{provider.reviewCount} reviews</Text>
      </View>

      <Button title="Edit profile" variant="secondary" onPress={() => navigation.navigate('ProviderEdit')} />
      <Button
        title="View public profile"
        variant="secondary"
        onPress={() => navigation.navigate('ProviderDetail', { providerId: provider._id })}
      />
      <Button
        title="My reviews"
        variant="secondary"
        onPress={() =>
          navigation.navigate('ProviderReviews', {
            providerId: provider._id,
            businessName: provider.businessName,
          })
        }
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.sm },
  center: { flex: 1, justifyContent: 'center', padding: SPACING.md, gap: SPACING.md },
  empty: { textAlign: 'center', color: COLORS.textSecondary },
  banner: { borderRadius: 12, padding: SPACING.md, marginBottom: SPACING.md },
  bannerText: { fontSize: 16, fontWeight: '700' },
  reason: { marginTop: SPACING.xs, color: COLORS.error, fontSize: 14 },
  hint: { marginTop: SPACING.xs, color: COLORS.textSecondary, fontSize: 13 },
  hintApproved: { marginTop: SPACING.xs, color: COLORS.success, fontSize: 13, fontWeight: '600' },
  refreshing: { fontSize: 12, color: COLORS.textMuted, marginBottom: SPACING.sm, textAlign: 'center' },
  name: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  category: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
  stats: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.md },
  reviews: { color: COLORS.textSecondary },
});
