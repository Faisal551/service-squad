export interface CategoryIconOption {
  value: string;
  label: string;
}

export const CATEGORY_ICON_OPTIONS: CategoryIconOption[] = [
  { value: '⚡', label: 'Electrician' },
  { value: '🔧', label: 'Plumber' },
  { value: '🚗', label: 'Mechanic' },
  { value: '❄️', label: 'AC Technician' },
  { value: '🪚', label: 'Carpenter' },
  { value: '🎨', label: 'Painter' },
  { value: '🧹', label: 'Cleaner' },
  { value: '🔌', label: 'Appliance Repair' },
  { value: '🏠', label: 'Home Repair' },
  { value: '📦', label: 'Movers / Delivery' },
  { value: '🌿', label: 'Gardener' },
  { value: '🔒', label: 'Locksmith' },
  { value: '💻', label: 'IT / Computer' },
  { value: '📷', label: 'CCTV / Security' },
  { value: '🛠️', label: 'Handyman' },
  { value: '👷', label: 'Construction' },
  { value: '🧱', label: 'Mason' },
  { value: '🪟', label: 'Glass / Aluminum' },
  { value: '🛋️', label: 'Furniture' },
  { value: '🐛', label: 'Pest Control' },
  { value: '💇', label: 'Salon / Beauty' },
  { value: '👶', label: 'Babysitter' },
  { value: '📚', label: 'Tutor' },
  { value: '🍳', label: 'Cook / Chef' },
];

export function getCategoryIconLabel(value: string | null | undefined): string {
  if (!value) return 'No icon';
  return CATEGORY_ICON_OPTIONS.find((opt) => opt.value === value)?.label ?? value;
}
