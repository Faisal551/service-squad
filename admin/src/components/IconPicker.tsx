import { CATEGORY_ICON_OPTIONS } from '../constants/categoryIcons';

interface IconPickerProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}

export function IconPicker({ value, onChange, label = 'Select icon' }: IconPickerProps) {
  return (
    <div className="icon-picker-wrap">
      <p className="icon-picker-label">{label}</p>
      <div className="icon-picker-grid" role="listbox" aria-label={label}>
        {CATEGORY_ICON_OPTIONS.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={selected}
              title={option.label}
              className={`icon-picker-item${selected ? ' selected' : ''}`}
              onClick={() => onChange(option.value)}
            >
              <span className="icon-picker-emoji" aria-hidden>
                {option.value}
              </span>
              <span className="icon-picker-name">{option.label}</span>
            </button>
          );
        })}
      </div>
      {value ? (
        <p className="icon-picker-selected">
          Selected: <strong>{value}</strong>{' '}
          <span className="muted">({CATEGORY_ICON_OPTIONS.find((o) => o.value === value)?.label})</span>
        </p>
      ) : (
        <p className="icon-picker-hint">Pick an icon for this service category</p>
      )}
    </div>
  );
}
