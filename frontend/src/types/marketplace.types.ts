export type ProviderStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface Category {
  _id: string;
  name: string;
  slug: string;
  icon: string | null;
  isActive: boolean;
  sortOrder: number;
}

export interface ProviderUser {
  _id: string;
  name: string;
  email: string;
  avatar: string | null;
}

export interface ProviderCategory {
  _id: string;
  name: string;
  slug: string;
  icon: string | null;
}

export interface Provider {
  _id: string;
  userId: ProviderUser | string;
  categoryId: ProviderCategory | string;
  businessName: string;
  bio: string;
  experienceYears: number;
  city: string;
  serviceAreas: string[];
  whatsapp: string;
  phone: string | null;
  portfolioImages: string[];
  status: ProviderStatus;
  rejectionReason: string | null;
  avgRating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  _id: string;
  providerId: string;
  userId: {
    _id: string;
    name: string;
    avatar: string | null;
  };
  rating: number;
  comment: string;
  status: string;
  createdAt: string;
}

export interface CreateProviderRequest {
  categoryId: string;
  businessName: string;
  bio: string;
  experienceYears: number;
  city: string;
  serviceAreas: string[];
  whatsapp?: string;
  phone?: string;
  portfolioImages?: string[];
}

export interface QueryProvidersRequest {
  categoryId?: string;
  city?: string;
  search?: string;
}

export interface CreateReviewRequest {
  rating: number;
  comment?: string;
}
