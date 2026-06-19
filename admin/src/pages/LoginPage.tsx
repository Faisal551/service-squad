import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api';
import { AlertBanner } from '../components/AlertBanner';
import { InputField } from '../components/FormField';
import { ButtonSpinner } from '../components/Loader';
import { getApiErrorMessage } from '../utils/errors';
import { FieldErrors, validateEmail, validatePassword } from '../utils/validation';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@servicesquad.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const errors: FieldErrors = {};
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    if (emailError) errors.email = emailError;
    if (passwordError) errors.password = passwordError;
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate('/');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Login failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form className="card login-card" onSubmit={onSubmit} noValidate>
        <h2>Admin Login</h2>
        <p className="page-subtitle">Sign in to manage Service Squad</p>

        <AlertBanner type="error" message={error} onClose={() => setError('')} />

        <InputField
          label="Email"
          type="email"
          placeholder="admin@servicesquad.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
          }}
          error={fieldErrors.email}
          autoComplete="email"
        />

        <InputField
          label="Password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
          }}
          error={fieldErrors.password}
          autoComplete="current-password"
        />

        <button type="submit" disabled={loading}>
          {loading ? (
            <>
              <ButtonSpinner />
              Signing in...
            </>
          ) : (
            'Sign in'
          )}
        </button>
      </form>
    </div>
  );
}
