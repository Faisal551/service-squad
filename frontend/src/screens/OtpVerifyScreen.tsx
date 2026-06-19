import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { OtpInput, OtpInputRef } from 'react-native-otp-entry';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../types/navigation.types';
import { useAuth } from '../hooks/useAuth';
import { authApi } from '../services/api/auth.api';
import { Button } from '../components/Button';
import { ErrorMessage } from '../components/ErrorMessage';
import { AuthHeading, AuthScreenLayout } from '../components/AuthScreenLayout';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { formatPhoneDisplay } from '../utils/phone';
import { getErrorMessage } from '../utils/error';

type Props = NativeStackScreenProps<AuthStackParamList, 'OtpVerify'>;

function maskPhone(phone: string): string {
  const display = formatPhoneDisplay(phone);
  if (display.length < 6) return display;
  return `${display.slice(0, 4)}****${display.slice(-3)}`;
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  if (local.length <= 2) return `${local[0]}***@${domain}`;
  return `${local.slice(0, 2)}***@${domain}`;
}

export function OtpVerifyScreen({ navigation, route }: Props) {
  const { signupMethod, name, password, email, phone, becomeProvider } = route.params;
  const { register, isRegistering } = useAuth();
  const otpRef = useRef<OtpInputRef>(null);

  const [error, setError] = useState<string | null>(null);
  const [otpHint, setOtpHint] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);
  const [otp, setOtp] = useState('');

  const destination =
    signupMethod === 'email'
      ? maskEmail(email ?? '')
      : maskPhone(phone ?? '');

  const sendOtp = async () => {
    setError(null);
    setIsResending(true);
    try {
      const result = await authApi.sendOtp(
        signupMethod === 'email'
          ? { email: email?.trim() }
          : { phone: phone?.trim() },
      );
      setOtpHint(result.devMode ? null : result.message);
      otpRef.current?.clear();
      setOtp('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to send OTP'));
    } finally {
      setIsResending(false);
    }
  };

  const completeSignup = async (code: string) => {
    setError(null);
    try {
      if (signupMethod === 'email') {
        await register(
          { name, email: email!.trim(), otp: code, password },
          { becomeProvider },
        );
      } else {
        await register(
          { name, phone: phone!.trim(), otp: code, password },
          { becomeProvider },
        );
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Verification failed'));
      otpRef.current?.clear();
      setOtp('');
    }
  };

  const onVerify = () => {
    if (otp.length < 4) {
      setError('Enter the 4-digit code');
      return;
    }
    void completeSignup(otp);
  };

  return (
    <AuthScreenLayout logoSize="md">
      <AuthHeading
        title="Verify OTP"
        subtitle={`Enter the 4-digit code sent to ${destination}`}
      />

      <View style={styles.iconBadge}>
        <Ionicons
          name={signupMethod === 'email' ? 'mail-open-outline' : 'chatbubble-ellipses-outline'}
          size={28}
          color={COLORS.primary}
        />
      </View>

      <ErrorMessage message={error ?? ''} />

      <OtpInput
        ref={otpRef}
        numberOfDigits={4}
        type="numeric"
        autoFocus
        blurOnFilled
        focusColor={COLORS.primary}
        onTextChange={setOtp}
        onFilled={(code) => void completeSignup(code)}
        textInputProps={{
          accessibilityLabel: 'One-Time Password',
          autoComplete: 'one-time-code',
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
        title="Verify & Create Account"
        loading={isRegistering}
        icon="shield-checkmark-outline"
        onPress={onVerify}
      />

      <Pressable onPress={() => void sendOtp()} disabled={isResending} style={styles.resendRow}>
        <Text style={styles.resendText}>
          {isResending ? 'Sending...' : "Didn't get the code? Resend"}
        </Text>
      </Pressable>

      <Pressable onPress={() => navigation.goBack()} style={styles.backRow}>
        <Ionicons name="arrow-back-outline" size={16} color={COLORS.textSecondary} />
        <Text style={styles.backText}>
          {signupMethod === 'email' ? 'Change email address' : 'Change phone number'}
        </Text>
      </Pressable>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  iconBadge: {
    alignSelf: 'center',
    width: 56,
    height: 56,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  otpContainer: {
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  pinBox: {
    width: 58,
    height: 58,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  pinBoxFocused: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  pinBoxFilled: {
    borderColor: COLORS.primary,
  },
  pinText: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
  },
  otpHint: {
    fontSize: 13,
    color: COLORS.success,
    marginBottom: SPACING.lg,
    fontWeight: '600',
    textAlign: 'center',
  },
  resendRow: {
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  resendText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
    paddingVertical: SPACING.sm,
  },
  backText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },
});
