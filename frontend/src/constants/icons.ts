import { Ionicons } from '@expo/vector-icons';

export type CategoryIconName = keyof typeof Ionicons.glyphMap;

const SLUG_ICON_MAP: Record<string, CategoryIconName> = {
  electrician: 'flash',
  plumber: 'water',
  mechanic: 'car-sport',
  'ac-technician': 'snow',
  carpenter: 'hammer-outline',
  painter: 'color-palette',
  cleaner: 'sparkles',
  gardener: 'leaf',
  tailor: 'shirt-outline',
  mason: 'layers-outline',
  welder: 'flame',
  'pest-control': 'bug-outline',
  'home-appliance': 'tv-outline',
  locksmith: 'key-outline',
  driver: 'car-outline',
  tutor: 'school-outline',
  photographer: 'camera-outline',
};

export function getCategoryIcon(slug: string): CategoryIconName {
  return SLUG_ICON_MAP[slug] ?? 'construct';
}

export const TAB_ICONS = {
  home: { active: 'home' as const, inactive: 'home-outline' as const },
  browse: { active: 'search' as const, inactive: 'search-outline' as const },
  profile: { active: 'person' as const, inactive: 'person-outline' as const },
};
