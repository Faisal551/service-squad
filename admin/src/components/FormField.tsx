import { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface BaseProps {
  label: string;
  error?: string;
  hint?: string;
  children?: ReactNode;
}

export function FormField({ label, error, hint, children }: BaseProps) {
  return (
    <div className={`form-field${error ? ' has-error' : ''}`}>
      <label className="form-label">{label}</label>
      {children}
      {error ? <p className="field-error">{error}</p> : null}
      {!error && hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );
}

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export function InputField({ label, error, hint, className = '', ...props }: InputFieldProps) {
  return (
    <FormField label={label} error={error} hint={hint}>
      <input className={`form-input${error ? ' invalid' : ''} ${className}`.trim()} {...props} />
    </FormField>
  );
}

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
}

export function TextAreaField({ label, error, hint, className = '', ...props }: TextAreaFieldProps) {
  return (
    <FormField label={label} error={error} hint={hint}>
      <textarea className={`form-input form-textarea${error ? ' invalid' : ''} ${className}`.trim()} {...props} />
    </FormField>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  hint?: string;
}

export function SelectField({ label, error, hint, className = '', children, ...props }: SelectFieldProps) {
  return (
    <FormField label={label} error={error} hint={hint}>
      <select className={`form-input form-select${error ? ' invalid' : ''} ${className}`.trim()} {...props}>
        {children}
      </select>
    </FormField>
  );
}
