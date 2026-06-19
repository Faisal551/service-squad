import React from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../types/navigation.types';
import { useReviews } from '../hooks/useReviews';
import { ReviewCard } from '../components/ReviewCard';
import { LoadingScreen } from '../components/LoadingScreen';
import { COLORS, SPACING } from '../constants/theme';

type Props = NativeStackScreenProps<HomeStackParamList, 'Reviews'>;

export function ReviewsScreen({ route }: Props) {
  const { providerId } = route.params;
  const { data: reviews, isLoading } = useReviews(providerId);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={reviews ?? []}
      keyExtractor={(item) => item._id}
      renderItem={({ item }) => <ReviewCard review={item} />}
      ListEmptyComponent={
        <Text style={styles.empty}>No reviews yet. Be the first!</Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
  },
  empty: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    marginTop: SPACING.xl,
  },
});
