import { useCallback, useState, type ChangeEvent, type FormEvent } from 'react';
import { Eye, EyeOff, Shield } from 'lucide-react';

import { DEMO_CREDENTIALS } from '../constants';

interface LoginViewProps {
  isLoading: boolean;
  errorMessage: string;
  onSubmit: (email: string, password: string) => Promise<void>;
  defaultEmail: string;
  defaultPassword: string;
  onSwitchToRegister: () => void;
}

export function LoginView({
  isLoading,
  errorMessage,
  onSubmit,
  defaultEmail,
  defaultPassword,
  onSwitchToRegister,
}: LoginViewProps) {
  const [credentials, setCredentials] = useState({
    email: defaultEmail,
    password: defaultPassword,
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = useCallback(
    (field: 'email' | 'password') =>
      (event: ChangeEvent<HTMLInputElement>) => {
        const { value } = event.target;
        setCredentials((prev) => ({ ...prev, [field]: value }));
      },
    []
  );

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      try {
        await onSubmit(credentials.email, credentials.password);
      } catch (error) {
        console.error('Login failed', error);
      }
    },
    [credentials.email, credentials.password, onSubmit]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-8 text-center">
          <Shield className="w-16 h-16 mx-auto mb-4" />
          <h1 className="text-2xl font-bold">WellCheck</h1>
          <p className="text-blue-100">Daily wellness monitoring</p>
        </div>

        <div className="p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Welcome Back</h2>

          {errorMessage && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
              {errorMessage}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={credentials.email}
                onChange={handleChange('email')}
                className="w-full p-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={credentials.password}
                  onChange={handleChange('password')}
                  className="w-full p-3 border border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-12"
                  placeholder="Enter your password"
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

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-4 px-6 rounded-lg text-lg font-bold text-white transition-all duration-200 ${
                isLoading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-lg hover:shadow-xl transform hover:-translate-y-1 active:translate-y-0'
              }`}
              style={{ minHeight: '56px' }}
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-700 mb-2">Demo Credentials:</h3>
            <div className="space-y-1">
              <p className="text-sm text-gray-600">
                <strong>User:</strong> {DEMO_CREDENTIALS.user.email} / {DEMO_CREDENTIALS.user.password}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Admin:</strong> {DEMO_CREDENTIALS.admin.email} / {DEMO_CREDENTIALS.admin.password}
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Create one now
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
