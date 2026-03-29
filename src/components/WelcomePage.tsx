import { useState } from 'react';
import { Play, AlertCircle, CheckCircle, Loader2, X } from 'lucide-react';
import { useLicense } from '../hooks/useLicense';

interface WelcomePageProps {
  onLoginSuccess: (email: string) => void;
}

export function WelcomePage({ onLoginSuccess }: WelcomePageProps) {
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const { hasAccess, loading, license, error, verifyAccess } = useLicense();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log('=== ENVIRONMENT CHECK ===');
    console.log('VITE_SUPABASE_URL:', import.meta.env.VITE_SUPABASE_URL);
    console.log('VITE_SUPABASE_ANON_KEY exists:', !!import.meta.env.VITE_SUPABASE_ANON_KEY);
    console.log('Full URL would be:', `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-access`);

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();
    if (trimmedEmail && trimmedPassword) {
      setSubmitted(true);
      const result = await verifyAccess(trimmedEmail, trimmedPassword);
      if (result) {
        onLoginSuccess(trimmedEmail);
      }
    }
  };

  if (hasAccess && email) {
    onLoginSuccess(email.trim().toLowerCase());
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] via-white to-[#E9F1FA]">
      <nav className="bg-[#1A3B5C] shadow-lg">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <img
            src="/WayNueng Small 350X150.png"
            alt="WayNueng Media"
            className="h-12"
          />
          {!showLoginForm && (
            <button
              onClick={() => setShowLoginForm(true)}
              className="bg-white text-[#1A3B5C] px-6 py-2 rounded-lg font-semibold hover:bg-[#00ABE4] hover:text-white transition-all duration-300 shadow-md hover:shadow-xl hover:scale-105"
            >
              Login
            </button>
          )}
        </div>
      </nav>

      <div className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl md:text-6xl font-bold text-[#1A3B5C] mb-8 tracking-tight">
            Welcome to <span className="whitespace-nowrap">Mini Course Magic</span>
          </h2>

          <p className="text-xl md:text-2xl text-gray-700 mb-16 max-w-3xl mx-auto leading-relaxed">
            Transform your knowledge into engaging mini-courses that captivate and educate your audience
          </p>

          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-[#00ABE4]/20 hover:shadow-3xl transition-shadow duration-300">
            <div className="aspect-video bg-gradient-to-br from-[#1A3B5C] to-[#00ABE4] flex flex-col items-center justify-center">
              <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-4 border-2 border-white/40 hover:scale-110 transition-transform duration-300">
                <Play className="w-12 h-12 text-white ml-1" />
              </div>
              <p className="text-white text-lg font-medium">Welcome Video Coming Soon</p>
              <p className="text-white/80 text-sm mt-2">Check back for an introduction to the course</p>
            </div>
          </div>

          {showLoginForm && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl shadow-2xl p-8 border border-[#00ABE4]/20 max-w-md w-full relative">
                <button
                  onClick={() => setShowLoginForm(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
                >
                  <X className="w-6 h-6" />
                </button>

                <h3 className="text-2xl font-bold text-[#1A3B5C] mb-6 text-center">
                  Login to Continue
                </h3>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-[#1A3B5C] mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 border border-[#00ABE4]/30 rounded-lg focus:ring-2 focus:ring-[#00ABE4] focus:border-[#00ABE4] outline-none transition bg-white hover:border-[#00ABE4]/50"
                    required
                    disabled={loading}
                  />
                  <p className="mt-2 text-xs text-gray-600">
                    Enter the email you used to purchase the course
                  </p>
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-[#1A3B5C] mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-4 py-3 border border-[#00ABE4]/30 rounded-lg focus:ring-2 focus:ring-[#00ABE4] focus:border-[#00ABE4] outline-none transition bg-white hover:border-[#00ABE4]/50"
                    required
                    disabled={loading}
                  />
                  <p className="mt-2 text-xs text-gray-600">
                    Enter your systeme.io account password
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#00ABE4] hover:bg-[#1A3B5C] text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Verifying...
                    </span>
                  ) : (
                    'Verify Access'
                  )}
                </button>
                </form>

                {submitted && !hasAccess && !loading && (
                <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-amber-900 mb-1">
                        No Active License Found
                      </p>
                      <p className="text-sm text-amber-700 mb-3">
                        {error || 'We couldn\'t find an active license for this email. Please check your email or purchase access to continue.'}
                      </p>
                      <a
                        href="https://www.waynuengmedia.com/mcm-checkout"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-[#00ABE4] hover:bg-[#1A3B5C] text-white font-semibold py-2 px-6 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg text-sm"
                      >
                        Purchase Course
                      </a>
                    </div>
                    </div>
                  </div>
                )}

                {license && hasAccess && (
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-green-900">
                        Access Verified
                      </p>
                      <p className="text-sm text-green-700">
                        Loading your content...
                      </p>
                    </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
