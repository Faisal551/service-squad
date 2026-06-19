import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useForm, Controller } from 'react-hook-form';
import { AuthStackParamList } from '../types/navigation.types';
import { authApi } from '../services/api/auth.api';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { ErrorMessage } from '../components/ErrorMessage';
import {
  AuthFooter,
  AuthHeading,
  AuthScreenLayout,
} from '../components/AuthScreenLayout';
import { SegmentTabs } from '../components/SegmentTabs';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import { isValidPakistaniPhone, PAKISTANI_PHONE_ERROR } from '../utils/phone';
import { getErrorMessage } from '../utils/error';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;
type SignupMethod = 'email' | 'phone';

interface RegisterFormValues {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

const SIGNUP_TABS = [
  { value: 'phone' as const, label: 'Phone', icon: 'call-outline' as const },
  { value: 'email' as const, label: 'Email', icon: 'mail-outline' as const },
];

export function RegisterScreen({ navigation }: Props) {
  const [signupMethod, setSignupMethod] = useState<SignupMethod>('phone');
  const [error, setError] = useState<string | null>(null);
  const [wantToOfferServices, setWantToOfferServices] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  const {
    control,
    getValues,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const switchMethod = (method: SignupMethod) => {
    setSignupMethod(method);
    setError(null);
  };

  const validateForm = (): boolean => {
    const values = getValues();

    if (!values.name.trim() || values.name.trim().length < 2) {
      setError('Name must be at least 2 characters');
      return false;
    }

    if (signupMethod === 'email') {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!values.email.trim() || !emailPattern.test(values.email.trim())) {
        setError('Please enter a valid email');
        return false;
      }
    } else {
      if (!values.phone.trim() || !isValidPakistaniPhone(values.phone.trim())) {
        setError(PAKISTANI_PHONE_ERROR);
        return false;
      }
    }

    if (!values.password || values.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }

    if (values.password !== values.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }

    return true;
  };

  const onEmailSubmit = async () => {
    if (!validateForm()) return;

    const values = getValues();
    setError(null);
    setIsSendingOtp(true);
    try {
      await authApi.sendOtp({ email: values.email.trim() });
      navigation.navigate('OtpVerify', {
        signupMethod: 'email',
        name: values.name.trim(),
        password: values.password,
        email: values.email.trim(),
        becomeProvider: wantToOfferServices,
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not continue signup'));
    } finally {
      setIsSendingOtp(false);
    }
  };

  const onPhoneSubmit = async () => {
    if (!validateForm()) return;

    const values = getValues();
    setError(null);
    setIsSendingOtp(true);
    try {
      await authApi.sendOtp({ phone: values.phone.trim() });
      navigation.navigate('OtpVerify', {
        signupMethod: 'phone',
        name: values.name.trim(),
        password: values.password,
        phone: values.phone.trim(),
        becomeProvider: wantToOfferServices,
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not continue signup'));
    } finally {
      setIsSendingOtp(false);
    }
  };

  const onSubmit = signupMethod === 'email' ? onEmailSubmit : onPhoneSubmit;

  return (
    <AuthScreenLayout
      logoSize="md"
      footer={
        <AuthFooter
          text="Already have an account?"
          linkText="Sign In"
          onPress={() => navigation.navigate('Login')}
        />
      }
    >
      <AuthHeading
        title="Create account"
        subtitle="Join Service Squad — find or offer local services"
      />

      <SegmentTabs
        value={signupMethod}
        options={SIGNUP_TABS}
        onChange={switchMethod}
      />

      <ErrorMessage message={error ?? ''} />

      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Full Name"
            placeholder="John Doe"
            autoCapitalize="words"
            icon="person-outline"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value ?? ''}
            error={errors.name?.message}
          />
        )}
      />

      {signupMethod === 'email' ? (
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Email"
              placeholder="john@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              icon="mail-outline"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value ?? ''}
              error={errors.email?.message}
            />
          )}
        />
      ) : (
        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Phone Number"
              placeholder="03001234567"
              keyboardType="phone-pad"
              autoComplete="tel"
              icon="call-outline"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value ?? ''}
              error={errors.phone?.message}
            />
          )}
        />
      )}

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Password"
            placeholder="At least 6 characters"
            secureTextEntry
            icon="lock-closed-outline"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value ?? ''}
            error={errors.password?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Confirm Password"
            placeholder="Repeat your password"
            secureTextEntry
            icon="shield-checkmark-outline"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value ?? ''}
            error={errors.confirmPassword?.message}
          />
        )}
      />

      <Pressable
        style={[styles.toggleRow, wantToOfferServices && styles.toggleRowActive]}
        onPress={() => setWantToOfferServices((v) => !v)}
      >
        <View style={[styles.checkbox, wantToOfferServices && styles.checkboxChecked]}>
          {wantToOfferServices ? (
            <Ionicons name="checkmark" size={14} color="#fff" />
          ) : null}
        </View>
        <View style={styles.toggleTextWrap}>
          <Text style={styles.toggleText}>I want to offer services</Text>
          <Text style={styles.toggleHint}>Set up your provider profile after signup</Text>
        </View>
        <View style={styles.toggleIcon}>
          <Ionicons name="briefcase-outline" size={20} color={COLORS.primary} />
        </View>
      </Pressable>

      <Button
        title="Continue"
        loading={isSendingOtp}
        icon="arrow-forward-outline"
        onPress={() => void onSubmit()}
      />

      <Text style={styles.phoneHint}>You will verify on the next screen</Text>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  phoneHint: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  toggleRowActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: '#BFDBFE',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
  },
  toggleTextWrap: {
    flex: 1,
  },
  toggleText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  toggleHint: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  toggleIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
