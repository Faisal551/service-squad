import { Linking } from 'react-native';
import { CATEGORY_COLORS } from '../constants/theme';

export function openWhatsApp(phone: string, message?: string): void {
  const normalized = phone.replace(/\D/g, '');
  const url = `https://wa.me/${normalized}${
    message ? `?text=${encodeURIComponent(message)}` : ''
  }`;
  void Linking.openURL(url);
}

export function getCategoryName(
  categoryId: { name: string } | string,
): string {
  return typeof categoryId === 'string' ? '' : categoryId.name;
}

export function getCategorySlug(
  categoryId: { slug: string } | string,
): string {
  return typeof categoryId === 'string' ? 'default' : categoryId.slug;
}

export function getCategoryIconValue(
  categoryId: { icon?: string | null } | string,
): string | null {
  return typeof categoryId === 'string' ? null : categoryId.icon ?? null;
}

export function getCategoryPalette(slug: string) {
  return CATEGORY_COLORS[slug] ?? CATEGORY_COLORS.default;
}

export function getProviderStatusLabel(status: string): string {
  const normalized = status?.toLowerCase?.() ?? status;
  const labels: Record<string, string> = {
    pending: 'Under Review',
    approved: 'Approved & Live',
    rejected: 'Rejected',
    suspended: 'Suspended',
  };
  return labels[normalized] ?? status;
}

export function getProviderStatusColor(status: string): string {
  const normalized = status?.toLowerCase?.() ?? status;
  const colors: Record<string, string> = {
    pending: '#CA8A04',
    approved: '#16A34A',
    rejected: '#DC2626',
    suspended: '#DC2626',
  };
  return colors[normalized] ?? '#64748B';
}
