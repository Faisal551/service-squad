import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../types/navigation.types';
import { HomeScreen } from '../screens/HomeScreen';
import { ProviderListScreen } from '../screens/ProviderListScreen';
import { ProviderDetailScreen } from '../screens/ProviderDetailScreen';
import { ReviewsScreen } from '../screens/ReviewsScreen';
import { WriteReviewScreen } from '../screens/WriteReviewScreen';
import { COLORS, RADIUS } from '../constants/theme';

const Stack = createNativeStackNavigator<HomeStackParamList>();

const screenOptions = {
  headerStyle: { backgroundColor: COLORS.surface },
  headerTintColor: COLORS.primary,
  headerTitleStyle: { fontWeight: '700' as const, color: COLORS.text },
  headerShadowVisible: false,
  headerBackTitleVisible: false,
  headerLargeTitle: false,
  contentStyle: { backgroundColor: COLORS.background },
};

export function HomeStackNavigator() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ProviderList" component={ProviderListScreen} options={{ title: 'Providers' }} />
      <Stack.Screen name="ProviderDetail" component={ProviderDetailScreen} options={{ title: 'Provider' }} />
      <Stack.Screen name="Reviews" component={ReviewsScreen} options={{ title: 'Reviews' }} />
      <Stack.Screen name="WriteReview" component={WriteReviewScreen} options={{ title: 'Write Review' }} />
    </Stack.Navigator>
  );
}

export function BrowseStackNavigator() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="ProviderList"
        component={ProviderListScreen}
        options={{ title: 'Browse' }}
        initialParams={{}}
      />
      <Stack.Screen name="ProviderDetail" component={ProviderDetailScreen} options={{ title: 'Provider' }} />
      <Stack.Screen name="Reviews" component={ReviewsScreen} options={{ title: 'Reviews' }} />
      <Stack.Screen name="WriteReview" component={WriteReviewScreen} options={{ title: 'Write Review' }} />
    </Stack.Navigator>
  );
}
