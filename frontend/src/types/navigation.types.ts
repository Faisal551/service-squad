export type { User, UserRole } from './auth.types';
export type {
  Category,
  Provider,
  ProviderStatus,
  Review,
} from './marketplace.types';

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  OtpVerify: {
    signupMethod: 'email' | 'phone';
    name: string;
    password: string;
    email?: string;
    phone?: string;
    becomeProvider: boolean;
  };
};

export type MainTabParamList = {
  HomeTab: undefined;
  BrowseTab: { categoryId?: string; city?: string } | undefined;
  ProfileTab: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  ProviderList: { categoryId?: string; categoryName?: string; city?: string };
  ProviderDetail: { providerId: string };
  Reviews: { providerId: string; businessName?: string };
  WriteReview: { providerId: string; businessName?: string };
};

export type BrowseStackParamList = HomeStackParamList;

export type ProfileStackParamList = {
  Profile: undefined;
  ProviderOnboarding: undefined;
  ProviderDashboard: undefined;
  ProviderEdit: undefined;
  ProviderReviews: { providerId: string; businessName?: string };
  ProviderDetail: { providerId: string };
  WriteReview: { providerId: string; businessName?: string };
};
