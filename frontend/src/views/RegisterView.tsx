import { useCallback, useState, type ChangeEvent, type FormEvent } from 'react';
import { Eye, EyeOff, Shield } from 'lucide-react';

interface RegisterViewProps {
  isLoading: boolean;
  errorMessage: string;
  onSubmit: (payload: { name: string; email: string; password: string; location?: string }) => Promise<void>;
  onSwitchToLogin: () => void;
}

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  location: '',
};

export function RegisterView({ isLoading, errorMessage, onSubmit, onSwitchToLogin }: RegisterViewProps) {
  const [formValues, setFormValues] = useState(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleChange = useCallback((field: keyof typeof INITIAL_FORM) => {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const { value } = event.target;
      setFormValues((prev) => ({ ...prev, [field]: value }));
      setLocalError('');
    };
  }, []);

  const resetErrors = useCallback(() => {
    setLocalError('');
  }, []);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      resetErrors();

      if (formValues.password !== formValues.confirmPassword) {
        setLocalError('Passwords do not match.');
        return;
      }

      if (formValues.password.length < 8) {
        setLocalError('Password must be at least 8 characters.');
        return;
      }

      try {
        await onSubmit({
          name: formValues.name.trim(),
          email: formValues.email.trim().toLowerCase(),
          password: formValues.password,
          location: formValues.location.trim() || undefined,
        });
        setFormValues(INITIAL_FORM);
      } catch (error) {
        console.error('Registration failed', error);
      }
    },
    [formValues, onSubmit, resetErrors]
  );

  const combinedError = localError || errorMessage;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-8 text-center">
          <Shield className="w-16 h-16 mx-auto mb-4" />
          <h1 className="text-2xl font-bold">Create Your WellCheck Account</h1>
          <p className="text-blue-100">Stay connected and supported every day</p>
        </div>

        <div className="p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Get Started</h2>

          {combinedError && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
              {combinedError}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={formValues.name}
                onChange={handleChange('name')}
                className="w-full p-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Margaret Smith"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={formValues.email}
                onChange={handleChange('email')}
                className="w-full p-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location (optional)</label>
              <input
                type="text"
                value={formValues.location}
                onChange={handleChange('location')}
                className="w-full p-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Springfield, IL"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formValues.password}
                  onChange={handleChange('password')}
                  className="w-full p-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-12"
                  placeholder="At least 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={formValues.confirmPassword}
                onChange={handleChange('confirmPassword')}
                className="w-full p-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Repeat your password"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-4 px-6 rounded-lg text-lg font-bold text-white transition-all duration-200 ${
                isLoading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 shadow-lg hover:shadow-xl transform hover:-translate-y-1 active:translate-y-0'
              }`}
              style={{ minHeight: '56px' }}
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
