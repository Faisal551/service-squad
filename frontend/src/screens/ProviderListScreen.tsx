import React, { useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../types/navigation.types';
import { useProviders } from '../hooks/useProviders';
import { ProviderCard } from '../components/ProviderCard';
import { Input } from '../components/Input';
import { CityPicker } from '../components/CityPicker';
import { LoadingScreen } from '../components/LoadingScreen';
import { ErrorMessage } from '../components/ErrorMessage';
import { HeroHeader } from '../components/HeroHeader';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { getErrorMessage } from '../utils/error';

type Props = NativeStackScreenProps<HomeStackParamList, 'ProviderList'>;

export function ProviderListScreen({ navigation, route }: Props) {
  const { categoryId, categoryName, city: initialCity } = route.params ?? {};
  const [city, setCity] = useState(initialCity ?? '');
  const [search, setSearch] = useState('');

  const { data: providers, isLoading, error, refetch, isRefetching } = useProviders({
    categoryId,
    city: city || undefined,
    search: search || undefined,
  });

  useEffect(() => {
    navigation.setOptions({
      title: categoryName ? categoryName : 'Providers',
    });
  }, [categoryName, navigation]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  const count = providers?.length ?? 0;
  const title = categoryName ? `${categoryName} pros` : 'All providers';

  return (
    <View style={styles.container}>
      <FlatList
        data={providers ?? []}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={COLORS.primary}
          />
        }
        ListHeaderComponent={
          <>
            <HeroHeader style={styles.hero}>
              <View style={styles.heroBadge}>
                <Ionicons name="people" size={14} color="#FFFFFF" />
                <Text style={styles.heroBadgeText}>Service Squad</Text>
              </View>
              <Text style={styles.heroTitle}>{title}</Text>
              <Text style={styles.heroSubtitle}>
                {city
                  ? `Showing professionals in ${city}`
                  : 'Browse verified professionals in your area'}
              </Text>
            </HeroHeader>

            <View style={styles.filterCard}>
              <CityPicker
                label="City"
                placeholder="Select city"
                value={city}
                onChange={setCity}
                allowEmpty
                emptyLabel="All cities"
              />
              <Input
                label="Search"
                placeholder="Name, skill, or keyword..."
                value={search}
                onChangeText={setSearch}
              />
              <View style={styles.resultsRow}>
                <View style={styles.countBadge}>
                  <Ionicons name="checkmark-circle" size={16} color={COLORS.primary} />
                  <Text style={styles.countText}>
                    {count} {count === 1 ? 'provider' : 'providers'} found
                  </Text>
                </View>
              </View>
            </View>

            <ErrorMessage message={error ? getErrorMessage(error) : ''} />
          </>
        }
        renderItem={({ item }) => (
          <ProviderCard
            provider={item}
            onPress={() =>
              navigation.navigate('ProviderDetail', { providerId: item._id })
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="search-outline" size={36} color={COLORS.primary} />
            </View>
            <Text style={styles.emptyTitle}>No providers found</Text>
            <Text style={styles.emptyText}>
              Try a different city or search term to discover more professionals.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  list: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  hero: {
    marginBottom: 0,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.sm,
  },
  heroBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  heroTitle: {
    ...TYPOGRAPHY.hero,
    fontSize: 26,
    color: '#FFFFFF',
  },
  heroSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.88)',
    marginTop: SPACING.xs,
    lineHeight: 20,
  },
  filterCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginTop: -SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.lg,
  },
  resultsRow: {
    marginTop: SPACING.xs,
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
  },
  countText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    lineHeight: 22,
    fontSize: 14,
  },
});
