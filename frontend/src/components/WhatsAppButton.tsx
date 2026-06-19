import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from './Button';
import { openWhatsApp } from '../utils/marketplace';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';

interface Props {
  whatsapp: string;
  businessName: string;
  categoryName?: string;
}

export function WhatsAppButton({ whatsapp, businessName, categoryName }: Props) {
  const handlePress = () => {
    const message = `Hi ${businessName}, I found you on Service Squad and need help${categoryName ? ` with ${categoryName}` : ''}.`;
    openWhatsApp(whatsapp, message);
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <Ionicons name="logo-whatsapp" size={28} color={COLORS.whatsapp} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>Ready to hire?</Text>
          <Text style={styles.subtitle}>Message {businessName} directly on WhatsApp</Text>
        </View>
      </View>
      <Button
        title="Contact on WhatsApp"
        variant="whatsapp"
        icon="logo-whatsapp"
        onPress={handlePress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: SPACING.md,
    marginTop: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    ...SHADOWS.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.lg,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
});
