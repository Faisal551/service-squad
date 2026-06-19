import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../types/navigation.types';
import { useCreateReview } from '../hooks/useReviews';
import { StarRating } from '../components/StarRating';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { ErrorMessage } from '../components/ErrorMessage';
import { COLORS, SPACING } from '../constants/theme';
import { getErrorMessage } from '../utils/error';

type Props = NativeStackScreenProps<HomeStackParamList, 'WriteReview'>;

export function WriteReviewScreen({ navigation, route }: Props) {
  const { providerId, businessName } = route.params;
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { mutateAsync, isPending } = useCreateReview(providerId);

  const onSubmit = async () => {
    setError(null);
    try {
      await mutateAsync({ rating, comment: comment || undefined });
      navigation.goBack();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to submit review'));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Review {businessName}</Text>
      <ErrorMessage message={error ?? ''} />
      <Text style={styles.label}>Your rating</Text>
      <StarRating rating={rating} onChange={setRating} />
      <Input
        label="Comment (optional)"
        placeholder="Share your experience..."
        value={comment}
        onChangeText={setComment}
        multiline
      />
      <Button title="Submit review" onPress={onSubmit} loading={isPending} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
});
