import React, { useEffect, useRef } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProfileStackParamList } from '../types/navigation.types';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ProviderOnboardingScreen } from '../screens/ProviderOnboardingScreen';
import { ProviderDashboardScreen } from '../screens/ProviderDashboardScreen';
import { ProviderEditScreen } from '../screens/ProviderEditScreen';
import { ProviderDetailScreen } from '../screens/ProviderDetailScreen';
import { ReviewsScreen } from '../screens/ReviewsScreen';
import { WriteReviewScreen } from '../screens/WriteReviewScreen';
import { useAuthContext } from '../context/AuthContext';
import { COLORS } from '../constants/theme';

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export function ProfileStackNavigator() {
  const { postRegisterIntent, clearPostRegisterIntent } = useAuthContext();
  const navigationRef = useRef<{ navigate: (name: keyof ProfileStackParamList) => void } | null>(null);

  useEffect(() => {
    if (postRegisterIntent === 'provider-onboarding' && navigationRef.current) {
      navigationRef.current.navigate('ProviderOnboarding');
      clearPostRegisterIntent();
    }
  }, [postRegisterIntent, clearPostRegisterIntent]);

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.surface },
        headerTintColor: COLORS.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen name="Profile" options={{ title: 'Profile' }}>
        {(props) => {
          navigationRef.current = props.navigation;
          return <ProfileScreen {...props} />;
        }}
      </Stack.Screen>
      <Stack.Screen name="ProviderOnboarding" component={ProviderOnboardingScreen} options={{ title: 'Become a Service Provider' }} />
      <Stack.Screen name="ProviderDashboard" component={ProviderDashboardScreen} options={{ title: 'My Business' }} />
      <Stack.Screen name="ProviderEdit" component={ProviderEditScreen} options={{ title: 'Edit Profile' }} />
      <Stack.Screen
        name="ProviderReviews"
        component={ReviewsScreen as React.ComponentType<object>}
        options={{ title: 'My Reviews' }}
      />
      <Stack.Screen name="ProviderDetail" component={ProviderDetailScreen} options={{ title: 'Public Profile' }} />
      <Stack.Screen name="WriteReview" component={WriteReviewScreen} options={{ title: 'Write Review' }} />
    </Stack.Navigator>
  );
}
