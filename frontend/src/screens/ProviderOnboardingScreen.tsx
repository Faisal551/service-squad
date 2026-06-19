import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CategoryPicker } from '../components/CategoryPicker';
import { ProfileStackParamList } from '../types/navigation.types';
import { useCategories } from '../hooks/useCategories';
import { useCreateProvider } from '../hooks/useProviders';
import { useAuth } from '../hooks/useAuth';
import { Input } from '../components/Input';
import { CityPicker } from '../components/CityPicker';
import { Button } from '../components/Button';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingScreen } from '../components/LoadingScreen';
import { WhatsAppVerifyField } from '../components/WhatsAppVerifyField';
import { COLORS, SPACING } from '../constants/theme';
import { getErrorMessage } from '../utils/error';
import { isValidPakistaniPhone, PAKISTANI_PHONE_ERROR } from '../utils/phone';

type Props = NativeStackScreenProps<ProfileStackParamList, 'ProviderOnboarding'>;

export function ProviderOnboardingScreen({ navigation }: Props) {
  const { user, setUser } = useAuth();
  const { data: categories, isLoading } = useCategories();
  const { mutateAsync, isPending } = useCreateProvider();

  const [categoryId, setCategoryId] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [bio, setBio] = useState('');
  const [experienceYears, setExperienceYears] = useState('0');
  const [city, setCity] = useState('');
  const [serviceAreas, setServiceAreas] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [whatsappVerified, setWhatsappVerified] = useState(
    !!(user?.phone && user?.phoneVerified),
  );

  if (isLoading) {
    return <LoadingScreen />;
  }

  const onSubmit = async () => {
    setError(null);
    if (!categoryId) {
      setError('Please select a category');
      return;
    }
    if (!city) {
      setError('Please select a city');
      return;
    }
    if (!whatsappVerified) {
      setError('Please verify your WhatsApp number first');
      return;
    }
    if (phone.trim() && !isValidPakistaniPhone(phone.trim())) {
      setError(PAKISTANI_PHONE_ERROR);
      return;
    }
    try {
      await mutateAsync({
        categoryId,
        businessName,
        bio,
        experienceYears: Number(experienceYears) || 0,
        city,
        serviceAreas: serviceAreas.split(',').map((s) => s.trim()).filter(Boolean),
        phone: phone || undefined,
      });
      navigation.replace('ProviderDashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create profile'));
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Become a Service Provider</Text>
      <Text style={styles.subtitle}>Tell customers about your business</Text>
      <ErrorMessage message={error ?? ''} />

      <CategoryPicker
        label="Service Category"
        categories={categories ?? []}
        value={categoryId}
        onChange={setCategoryId}
      />

      <Input label="Business name" value={businessName} onChangeText={setBusinessName} />
      <Input label="Bio" value={bio} onChangeText={setBio} multiline placeholder="Describe your services..." />
      <Input label="Years of experience" value={experienceYears} onChangeText={setExperienceYears} keyboardType="numeric" />
      <CityPicker
        label="City"
        placeholder="Select your city"
        value={city}
        onChange={setCity}
      />
      <Input label="Service areas" value={serviceAreas} onChangeText={setServiceAreas} placeholder="Area 1, Area 2" />

      <WhatsAppVerifyField
        user={user}
        onUserUpdated={setUser}
        onVerifiedChange={setWhatsappVerified}
      />

      <Input label="Phone (optional)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

      <Button
        title="Submit"
        icon="paper-plane-outline"
        onPress={onSubmit}
        loading={isPending}
        disabled={!whatsappVerified}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, paddingBottom: SPACING.xl },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.lg },
});
