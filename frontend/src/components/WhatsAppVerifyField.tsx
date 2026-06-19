import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { OtpInput, OtpInputRef } from 'react-native-otp-entry';
import { User } from '../types/auth.types';
import { Input } from './Input';
import { Button } from './Button';
import { authApi } from '../services/api/auth.api';
import { usersApi } from '../services/api/users.api';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { formatPhoneDisplay, isValidPakistaniPhone, PAKISTANI_PHONE_ERROR } from '../utils/phone';
import { getErrorMessage } from '../utils/error';

interface Props {
  user: User | null;
  onUserUpdated: (user: User) => void;
  onVerifiedChange?: (verified: boolean) => void;
}

export function WhatsAppVerifyField({ user, onUserUpdated, onVerifiedChange }: Props) {
  const otpRef = useRef<OtpInputRef>(null);
  const isVerified = !!(user?.phone && user?.phoneVerified);

  const [whatsapp, setWhatsapp] = useState(user?.phone ? formatPhoneDisplay(user.phone) : '');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [otpHint, setOtpHint] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    onVerifiedChange?.(isVerified);
  }, [isVerified, onVerifiedChange]);

  const onPhoneChange = (value: string) => {
    setWhatsapp(value);
    setOtpSent(false);
    setOtp('');
    setOtpHint(null);
    setError(null);
    onVerifiedChange?.(false);
  };

  const onSendOtp = async () => {
    setError(null);
    setOtpHint(null);

    if (!whatsapp.trim() || !isValidPakistaniPhone(whatsapp.trim())) {
      setError(PAKISTANI_PHONE_ERROR);
      return;
    }

    setIsSending(true);
    try {
      const result = await authApi.sendOtp({ phone: whatsapp.trim() });
      setOtpSent(true);
      setOtpHint(result.devMode ? null : result.message);
      otpRef.current?.clear();
      setOtp('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to send OTP'));
    } finally {
      setIsSending(false);
    }
  };

  const onVerifyOtp = async (code?: string) => {
    const otpCode = code ?? otp;
    setError(null);

    if (!whatsapp.trim() || !isValidPakistaniPhone(whatsapp.trim())) {
      setError(PAKISTANI_PHONE_ERROR);
      return;
    }

    if (otpCode.length < 4) {
      setError('Enter the 4-digit OTP');
      return;
    }

    setIsVerifying(true);
    try {
      const updatedUser = await usersApi.verifyPhone({
        phone: whatsapp.trim(),
        otp: otpCode,
      });
      onUserUpdated(updatedUser);
      onVerifiedChange?.(true);
    } catch (err) {
      setError(getErrorMessage(err, 'Verification failed'));
      otpRef.current?.clear();
      setOtp('');
      onVerifiedChange?.(false);
    } finally {
      setIsVerifying(false);
    }
  };

  if (isVerified) {
    return (
      <View style={styles.block}>
        <View style={styles.labelRow}>
          <Text style={styles.label}>WhatsApp number</Text>
          <View style={[styles.badge, styles.badgeVerified]}>
            <Ionicons name="checkmark-circle" size={14} color={COLORS.success} />
            <Text style={styles.badgeVerifiedText}>Verified</Text>
          </View>
        </View>
        <Input
          label=""
          value={formatPhoneDisplay(user?.phone)}
          editable={false}
          icon="logo-whatsapp"
        />
        <Text style={styles.hint}>Customers will contact you on this WhatsApp number</Text>
      </View>
    );
  }

  return (
    <View style={styles.block}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>WhatsApp number *</Text>
        <View style={[styles.badge, styles.badgePending]}>
          <Ionicons name="shield-outline" size={14} color={COLORS.warning} />
          <Text style={styles.badgePendingText}>Verify required</Text>
        </View>
      </View>

      <Input
        label=""
        value={whatsapp}
        onChangeText={onPhoneChange}
        placeholder="03001234567"
        keyboardType="phone-pad"
        icon="logo-whatsapp"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button
        title="Send OTP"
        variant="secondary"
        loading={isSending}
        onPress={() => void onSendOtp()}
        style={styles.sendBtn}
      />

      {otpSent ? (
        <View style={styles.otpSection}>
          <Text style={styles.otpTitle}>Enter verification code</Text>
          <OtpInput
            ref={otpRef}
            numberOfDigits={4}
            type="numeric"
            autoFocus
            blurOnFilled
            focusColor={COLORS.primary}
            onTextChange={setOtp}
            onFilled={(code) => void onVerifyOtp(code)}
            textInputProps={{
              accessibilityLabel: 'WhatsApp verification code',
              autoComplete: 'sms-otp',
              textContentType: 'oneTimeCode',
            }}
            theme={{
              containerStyle: styles.otpContainer,
              pinCodeContainerStyle: styles.pinBox,
              pinCodeTextStyle: styles.pinText,
              focusedPinCodeContainerStyle: styles.pinBoxFocused,
              filledPinCodeContainerStyle: styles.pinBoxFilled,
            }}
          />
          {otpHint ? <Text style={styles.otpHint}>{otpHint}</Text> : null}
          <Button
            title="Verify Number"
            icon="checkmark-circle-outline"
            loading={isVerifying}
            onPress={() => void onVerifyOtp()}
          />
          <Pressable onPress={() => void onSendOtp()} disabled={isSending} style={styles.resendRow}>
            <Text style={styles.resendText}>Resend OTP</Text>
          </Pressable>
        </View>
      ) : (
        <Text style={styles.hint}>Verify your WhatsApp number before submitting</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    marginBottom: SPACING.md,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  badgeVerified: {
    backgroundColor: COLORS.successSoft,
  },
  badgeVerifiedText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.success,
  },
  badgePending: {
    backgroundColor: COLORS.warningSoft,
  },
  badgePendingText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.warning,
  },
  hint: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: -SPACING.sm,
  },
  error: {
    color: COLORS.error,
    fontSize: 12,
    marginBottom: SPACING.sm,
    fontWeight: '500',
  },
  sendBtn: {
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  otpSection: {
    marginTop: SPACING.sm,
    padding: SPACING.md,
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  otpTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  otpContainer: {
    marginBottom: SPACING.sm,
  },
  pinBox: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  pinBoxFocused: {
    borderColor: COLORS.primary,
  },
  pinBoxFilled: {
    borderColor: COLORS.primary,
  },
  pinText: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  otpHint: {
    fontSize: 13,
    color: COLORS.success,
    textAlign: 'center',
    marginBottom: SPACING.md,
    fontWeight: '600',
  },
  resendRow: {
    alignItems: 'center',
    marginTop: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  resendText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 14,
  },
});
