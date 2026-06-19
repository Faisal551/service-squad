import React, { useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { HomeStackParamList } from '../types/navigation.types';
import { useCategories } from '../hooks/useCategories';
import { CategoryCard } from '../components/CategoryCard';
import { CityPicker } from '../components/CityPicker';
import { LoadingScreen } from '../components/LoadingScreen';
import { ErrorMessage } from '../components/ErrorMessage';
import { HeroHeader } from '../components/HeroHeader';
import { Logo } from '../components/Logo';
import { COLORS, RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { getErrorMessage } from '../utils/error';

type Props = NativeStackScreenProps<HomeStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const { data: categories, isLoading, error, refetch, isRefetching } = useCategories();
  const [city, setCity] = useState('');

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={COLORS.primary} />
      }
      showsVerticalScrollIndicator={false}
    >
      <HeroHeader>
        <View style={styles.heroLogo}>
          <Logo size="md" variant="light" layout="vertical" />
        </View>
        <Text style={styles.heroTitle}>Find trusted pros near you</Text>
        <Text style={styles.heroSubtitle}>
          Electricians, plumbers, mechanics & more — one tap away
        </Text>
      </HeroHeader>

      <ErrorMessage message={error ? getErrorMessage(error) : ''} />

      <View style={styles.searchCard}>
        <CityPicker
          label="Your city"
          placeholder="Select your city"
          value={city}
          onChange={setCity}
          allowEmpty
          emptyLabel="All cities"
        />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Browse by category</Text>
        <View style={styles.badge}>
          <Ionicons name="grid-outline" size={14} color={COLORS.primary} />
          <Text style={styles.badgeText}>{categories?.length ?? 0}</Text>
        </View>
      </View>

      <FlatList
        data={categories ?? []}
        keyExtractor={(item) => item._id}
        numColumns={2}
        scrollEnabled={false}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <CategoryCard
            category={item}
            onPress={() =>
              navigation.navigate('ProviderList', {
                categoryId: item._id,
                categoryName: item.name,
                city: city || undefined,
              })
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="folder-open-outline" size={40} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No categories available</Text>
          </View>
        }
      />
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  heroTitle: {
    ...TYPOGRAPHY.title,
    color: '#FFFFFF',
    marginTop: SPACING.lg,
  },
  heroLogo: {
    alignItems: 'center',
    width: '100%',
  },
  heroSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    marginTop: SPACING.xs,
    lineHeight: 20,
  },
  searchCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    marginTop: -SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  row: {
    justifyContent: 'space-between',
  },
  empty: {
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  emptyText: {
    color: COLORS.textSecondary,
  },
});
