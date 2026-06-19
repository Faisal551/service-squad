import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AuthStackParamList } from '../types/navigation.types';
import { LoginFormData, loginSchema } from '../utils/validation';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { ErrorMessage } from '../components/ErrorMessage';
import {
  AuthFooter,
  AuthHeading,
  AuthScreenLayout,
} from '../components/AuthScreenLayout';
import { COLORS, SPACING } from '../constants/theme';
import { getErrorMessage } from '../utils/error';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { login, isLoggingIn } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '' },
  });

  const onSubmit = async (data: LoginFormData) => {
    setError(null);
    try {
      await login(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Login failed'));
    }
  };

  return (
    <AuthScreenLayout
      footer={
        <AuthFooter
          text="Don't have an account?"
          linkText="Sign Up"
          onPress={() => navigation.navigate('Register')}
        />
      }
    >
      <AuthHeading
        title="Welcome back"
        subtitle="Sign in to find trusted local professionals"
      />

      <ErrorMessage message={error ?? ''} />

      <Controller
        control={control}
        name="identifier"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Email or Phone"
            placeholder="john@example.com or 03001234567"
            keyboardType="default"
            autoCapitalize="none"
            autoComplete="username"
            icon="person-outline"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            error={errors.identifier?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Password"
            placeholder="Enter your password"
            secureTextEntry
            autoComplete="password"
            icon="lock-closed-outline"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            error={errors.password?.message}
          />
        )}
      />

      <Button
        title="Sign In"
        loading={isLoggingIn}
        icon="log-in-outline"
        onPress={handleSubmit(onSubmit)}
      />

      <Text style={styles.hint}>Secure login with email or Pakistani phone number</Text>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  hint: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.md,
    lineHeight: 18,
  },
});
