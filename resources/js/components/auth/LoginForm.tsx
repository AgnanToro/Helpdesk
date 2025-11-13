import React, { useState, useEffect } from 'react';
import { User as UserIcon, Lock, LogIn, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { User } from '../../types';

interface LoginFormProps {
  onLogin: (user: User) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onLogin }) => {
  const [nrp, setNrp] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [databaseUsers, setDatabaseUsers] = useState<Array<{
    role: string;
    nrp: string;
    name: string;
    unit: string;
    team_color?: string;
  }>>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  // Fetch real users from database
  useEffect(() => {
    const fetchDatabaseUsers = async () => {
      try {
        const response = await fetch('/api/v1/database-users');
        if (response.ok) {
          const data = await response.json();
          setDatabaseUsers(data.data || []);
        }
      } catch (error) {
        console.error('Error fetching database users:', error);
        setDatabaseUsers([]); // Empty array if failed
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchDatabaseUsers();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          nrp: nrp,
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store token in localStorage
        localStorage.setItem('auth_token', data.token);
        
        // Convert API response to User type expected by the app
        const user: User = {
          id: data.user.id.toString(),
          name: data.user.name,
          nrp: data.user.nrp,
          unit: data.user.unit || 'Unknown',
          email: data.user.email || `${data.user.nrp}@polda.com`, // Use provided email or generate from NRP
          role: data.user.role === 'pelapor' ? 'user' : data.user.role, // Map 'pelapor' to 'user'
        };
        
        onLogin(user);
      } else {
        // Handle different error messages in Indonesian
        if (data.errors && data.errors.nrp) {
          setError('NRP atau password salah!');
        } else {
          setError(data.message ? data.message.replace('The provided credentials are incorrect.', 'NRP atau password salah!') : 'NRP atau password salah!');
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Terjadi kesalahan saat login. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 relative">
      
      <div className="max-w-md w-full relative z-10">
          {/* Animated Floating Bubbles */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Large Bubbles */}
        <div className="absolute top-20 left-16 w-16 h-16 bg-blue-200/30 rounded-full animate-float-slow"></div>
        <div className="absolute top-32 right-24 w-12 h-12 bg-indigo-200/25 rounded-full animate-float-medium"></div>
        <div className="absolute bottom-32 left-24 w-20 h-20 bg-cyan-200/20 rounded-full animate-float-slow"></div>
        <div className="absolute bottom-16 right-16 w-14 h-14 bg-sky-200/30 rounded-full animate-float-fast"></div>
        
        {/* Medium Bubbles */}
        
        <div className="absolute bottom-48 right-1/3 w-8 h-8 bg-indigo-300/30 rounded-full animate-float-slow"></div>
        <div className="absolute top-24 right-1/3 w-12 h-12 bg-cyan-300/20 rounded-full animate-float-fast"></div>
        <div className="absolute bottom-24 left-1/3 w-6 h-6 bg-sky-300/35 rounded-full animate-float-medium"></div>
        
        {/* Small Bubbles */}
        <div className="absolute top-8 left-1/3 w-4 h-4 bg-blue-400/40 rounded-full animate-float-fast"></div>
        <div className="absolute bottom-8 left-16 w-6 h-6 bg-indigo-400/30 rounded-full animate-float-slow"></div>
        <div className="absolute top-64 right-16 w-8 h-8 bg-cyan-400/25 rounded-full animate-float-medium"></div>
       
        
        {/* Extra Small Bubbles */}
        <div className="absolute top-40 left-8 w-3 h-3 bg-blue-500/45 rounded-full animate-float-medium"></div>
        <div className="absolute bottom-40 right-8 w-5 h-5 bg-indigo-500/35 rounded-full animate-float-slow"></div>
        <div className="absolute top-56 right-8 w-4 h-4 bg-cyan-500/40 rounded-full animate-float-fast"></div>
        <div className="absolute bottom-56 left-8 w-7 h-7 bg-sky-500/25 rounded-full animate-float-medium"></div>
        
        {/* Additional floating bubbles for fullness */}
        <div className="absolute top-12 right-12 w-9 h-9 bg-blue-100/30 rounded-full animate-float-slow"></div>
        <div className="absolute bottom-12 left-12 w-11 h-11 bg-indigo-100/25 rounded-full animate-float-fast"></div>
        <div className="absolute top-36 left-36 w-5 h-5 bg-cyan-100/35 rounded-full animate-float-medium"></div>
        <div className="absolute bottom-36 right-36 w-6 h-6 bg-sky-100/20 rounded-full animate-float-slow"></div>
      </div>
      
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto h-20 w-20 mb-4 flex items-center justify-center">
            <img src="/foto/polda.png" alt="Logo POLDA" className="h-20 w-20 object-contain" />
          </div>
          <h1 className="text-3xl font-bold text-blue-900 mb-2">
            Helpdesk TIK Polda Jateng
          </h1>
          <p className="text-blue-700">
            Masuk ke sistem helpdesk
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-blue-100">
          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {/* Form Fields */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-blue-900 mb-2">
                NRP
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-blue-400" />
                <input
                  type="text"
                  value={nrp}
                  onChange={(e) => setNrp(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-blue-50/30"
                  placeholder="Masukkan NRP Anda"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-900 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-blue-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-blue-50/30"
                  placeholder="Masukkan Password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-400 hover:text-blue-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="flex space-x-4">
              <Link
                to="/"
                className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-xl hover:bg-gray-200 focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition-all duration-300 flex items-center justify-center space-x-2 font-bold"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>Kembali</span>
              </Link>
              
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-gradient-to-r from-blue-900 to-blue-800 text-white py-3 px-4 rounded-xl hover:from-blue-800 hover:to-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-300 flex items-center justify-center space-x-2 font-bold shadow-xl hover:shadow-blue-500/25 transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Memverifikasi...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-5 w-5" />
                    <span>Masuk</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};