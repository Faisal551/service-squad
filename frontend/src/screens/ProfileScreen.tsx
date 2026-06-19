import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ProfileStackParamList } from '../types/navigation.types';
import {
  ChangePasswordFormData,
  UpdateProfileFormData,
  changePasswordSchema,
  updateProfileSchema,
} from '../utils/validation';
import { useAuth } from '../hooks/useAuth';
import { useProfile, useUpdateProfile, useChangePassword } from '../hooks/useProfile';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingScreen } from '../components/LoadingScreen';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../constants/theme';
import { getErrorMessage } from '../utils/error';

import { useMyProvider } from '../hooks/useProviders';

type Props = NativeStackScreenProps<ProfileStackParamList, 'Profile'>;

export function ProfileScreen({ navigation }: Props) {
  const { user, logout, isLoggingOut } = useAuth();
  const { isLoading } = useProfile();
  const { data: myProvider, isLoading: isProviderLoading, refetch: refetchProvider } =
    useMyProvider(!!user);

  useFocusEffect(
    useCallback(() => {
      if (user) {
        void refetchProvider();
      }
    }, [user, refetchProvider]),
  );

  const isCheckingProvider = isProviderLoading && myProvider === undefined;
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const profileForm = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user?.name ?? '',
      avatar: user?.avatar ?? '',
    },
    values: {
      name: user?.name ?? '',
      avatar: user?.avatar ?? '',
    },
  });

  const passwordForm = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  if (isLoading && !user) {
    return <LoadingScreen />;
  }

  const onUpdateProfile = async (data: UpdateProfileFormData) => {
    setError(null);
    setSuccess(null);
    try {
      await updateProfile.mutateAsync({
        name: data.name,
        avatar: data.avatar || undefined,
      });
      setSuccess('Profile updated successfully');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update profile'));
    }
  };

  const onChangePassword = async (data: ChangePasswordFormData) => {
    setError(null);
    setSuccess(null);
    try {
      const result = await changePassword.mutateAsync({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      passwordForm.reset();
      setSuccess(result.message);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to change password'));
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => void logout(),
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.email}>{user?.email}</Text>

        <ErrorMessage message={error ?? ''} />
        {success ? (
          <View style={styles.successBox}>
            <Text style={styles.successText}>{success}</Text>
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Service Provider</Text>
          {isCheckingProvider ? (
            <View style={styles.providerLoading}>
              <ActivityIndicator color={COLORS.primary} />
            </View>
          ) : myProvider ? (
            <>
              <Text style={styles.providerHint}>
                Manage your business listing and reviews.
              </Text>
              <Button
                title="My Provider Dashboard"
                icon="briefcase-outline"
                onPress={() => navigation.navigate('ProviderDashboard')}
              />
            </>
          ) : (
            <>
              <Text style={styles.providerHint}>
                List your services and get discovered by local customers.
              </Text>
              <Button
                title="Become a Service Provider"
                variant="secondary"
                icon="briefcase-outline"
                onPress={() => navigation.navigate('ProviderOnboarding')}
              />
            </>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Edit Profile</Text>

          <Controller
            control={profileForm.control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Name"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={profileForm.formState.errors.name?.message}
              />
            )}
          />

          <Controller
            control={profileForm.control}
            name="avatar"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Avatar URL (optional)"
                placeholder="https://example.com/avatar.png"
                autoCapitalize="none"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={profileForm.formState.errors.avatar?.message}
              />
            )}
          />

          <Button
            title="Save Profile"
            loading={updateProfile.isPending}
            onPress={profileForm.handleSubmit(onUpdateProfile)}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Change Password</Text>

          <Controller
            control={passwordForm.control}
            name="currentPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Current Password"
                secureTextEntry
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={passwordForm.formState.errors.currentPassword?.message}
              />
            )}
          />

          <Controller
            control={passwordForm.control}
            name="newPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="New Password"
                secureTextEntry
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={passwordForm.formState.errors.newPassword?.message}
              />
            )}
          />

          <Controller
            control={passwordForm.control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Confirm New Password"
                secureTextEntry
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={passwordForm.formState.errors.confirmPassword?.message}
              />
            )}
          />

          <Button
            title="Change Password"
            loading={changePassword.isPending}
            onPress={passwordForm.handleSubmit(onChangePassword)}
          />
        </View>

        <Button
          title="Logout"
          variant="danger"
          loading={isLoggingOut}
          onPress={handleLogout}
          style={styles.logoutButton}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  email: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
    marginTop: SPACING.xs,
  },
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: SPACING.lg,
    ...SHADOWS.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  successBox: {
    backgroundColor: COLORS.successSoft,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  successText: {
    color: COLORS.success,
    fontSize: 14,
  },
  logoutButton: {
    marginTop: SPACING.sm,
  },
  providerHint: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  providerLoading: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
});
