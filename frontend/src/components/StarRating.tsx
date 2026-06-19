import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING } from '../constants/theme';

interface Props {
  rating: number;
  onChange: (rating: number) => void;
  size?: number;
}

export function StarRating({ rating, onChange, size = 36 }: Props) {
  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable key={star} onPress={() => onChange(star)} hitSlop={8}>
          <Ionicons
            name={star <= rating ? 'star' : 'star-outline'}
            size={size}
            color={COLORS.star}
          />
        </Pressable>
      ))}
    </View>
  );
}

interface DisplayProps {
  rating: number;
  size?: number;
  showValue?: boolean;
}

export function StarRatingDisplay({ rating, size = 14, showValue = true }: DisplayProps) {
  return (
    <View style={styles.displayRow}>
      <Ionicons name="star" size={size} color={COLORS.star} />
      {showValue ? (
        <Text style={[styles.display, { fontSize: size }]}>{rating.toFixed(1)}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  displayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  display: {
    color: COLORS.text,
    fontWeight: '700',
  },
});
