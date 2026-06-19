import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Logo } from './Logo';
import { COLORS, SPACING } from '../constants/theme';

export function LoadingScreen() {
  return (
    <View style={styles.container}>
      <Logo size="md" showText layout="vertical" />
      <ActivityIndicator size="large" color={COLORS.primary} style={styles.spinner} />
      <Text style={styles.text}>Loading...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
  },
  spinner: {
    marginTop: SPACING.xl,
  },
  text: {
    marginTop: SPACING.sm,
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },
});
