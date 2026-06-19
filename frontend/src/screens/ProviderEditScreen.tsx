import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ProfileStackParamList } from '../types/navigation.types';
import { useCategories } from '../hooks/useCategories';
import { useMyProvider, useUpdateProvider } from '../hooks/useProviders';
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

type Props = NativeStackScreenProps<ProfileStackParamList, 'ProviderEdit'>;

export function ProviderEditScreen({ navigation }: Props) {
  const { user, setUser } = useAuth();
  const { data: provider, isLoading } = useMyProvider();
  const { data: categories } = useCategories();
  const { mutateAsync, isPending } = useUpdateProvider();

  const [categoryId, setCategoryId] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [bio, setBio] = useState('');
  const [experienceYears, setExperienceYears] = useState('0');
  const [city, setCity] = useState('');
  const [serviceAreas, setServiceAreas] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (provider) {
      setCategoryId(typeof provider.categoryId === 'string' ? provider.categoryId : provider.categoryId._id);
      setBusinessName(provider.businessName);
      setBio(provider.bio);
      setExperienceYears(String(provider.experienceYears));
      setCity(provider.city);
      setServiceAreas(provider.serviceAreas.join(', '));
      setPhone(provider.phone ?? '');
    }
  }, [provider]);

  if (isLoading || !provider) {
    return <LoadingScreen />;
  }

  const onSubmit = async () => {
    setError(null);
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
      navigation.goBack();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update profile'));
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Edit Business Profile</Text>
      <ErrorMessage message={error ?? ''} />

      <Text style={styles.label}>Category</Text>
      <View style={styles.chips}>
        {(categories ?? []).map((cat) => (
          <Pressable
            key={cat._id}
            style={[styles.chip, categoryId === cat._id && styles.chipActive]}
            onPress={() => setCategoryId(cat._id)}
          >
            <Text style={[styles.chipText, categoryId === cat._id && styles.chipTextActive]}>
              {cat.name}
            </Text>
          </Pressable>
        ))}
      </View>

      <Input label="Business name" value={businessName} onChangeText={setBusinessName} />
      <Input label="Bio" value={bio} onChangeText={setBio} multiline />
      <Input label="Years of experience" value={experienceYears} onChangeText={setExperienceYears} keyboardType="numeric" />
      <CityPicker
        label="City"
        placeholder="Select your city"
        value={city}
        onChange={setCity}
      />
      <Input label="Service areas" value={serviceAreas} onChangeText={setServiceAreas} />
      <WhatsAppVerifyField user={user} onUserUpdated={setUser} />
      <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

      <Button title="Save changes" onPress={onSubmit} loading={isPending} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md },
  title: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: SPACING.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: SPACING.md, gap: SPACING.xs },
  chip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
  },
  chipActive: { borderColor: COLORS.primary, backgroundColor: '#EFF6FF' },
  chipText: { fontSize: 13, color: COLORS.text },
  chipTextActive: { color: COLORS.primary, fontWeight: '600' },
});
