import { useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { FcGoogle } from 'react-icons/fc';

export default function Login() {
  const { signIn, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (isAuthenticated && !loading) {
      navigate('/');
    }
  }, [isAuthenticated, loading, navigate]);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setError(null);
    
    try {
      await signIn();
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to sign in. Please try again.');
    } finally {
      setIsSigningIn(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-950">
        <div className="relative w-16 h-16">
           <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full" />
           <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg-secondary)] overflow-hidden">
      {/* Visual Canvas - Left Side */}
      <div className="hidden lg:flex lg:w-3/5 bg-surface-950 items-center justify-center p-20 relative overflow-hidden">
        {/* Abstract Architectural Shapes/Glows */}
        <div className="absolute top-[-10%] right-[-10%] w-[100%] h-[100%] bg-indigo-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[80%] h-[80%] bg-emerald-500/5 rounded-full blur-[100px]" />
        
        <div className="max-w-xl text-white relative z-10 space-y-12">
          <div className="space-y-6">
            <div className="w-20 h-20 rounded-[32px] bg-white/10 backdrop-blur-2xl border border-white/20 flex items-center justify-center text-4xl shadow-2xl animate-fade-in shadow-indigo-500/10">
              💰
            </div>
            <div className="space-y-2 animate-fade-in [animation-delay:200ms] opacity-0 animation-fill-mode-forwards">
               <h1 className="text-6xl font-black tracking-tighter leading-tight">Master your <br /><span className="text-indigo-400">capital flow.</span></h1>
               <p className="text-xl font-medium text-surface-400 max-w-md">The most sophisticated personal finance system designed for precision and clarity.</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-8 animate-fade-in [animation-delay:400ms] opacity-0 animation-fill-mode-forwards">
            <div className="space-y-3">
               <span className="text-3xl">💹</span>
               <h4 className="font-bold text-lg">Deep Insights</h4>
               <p className="text-sm text-surface-500 font-medium">Analyze every single transaction with advanced data visualization.</p>
            </div>
            <div className="space-y-3">
               <span className="text-3xl">🛡️</span>
               <h4 className="font-bold text-lg">Bank-Grade</h4>
               <p className="text-sm text-surface-500 font-medium">Enterprise security and encrypted data for your peace of mind.</p>
            </div>
          </div>
        </div>

        {/* Floating cards for decoration - only if browser renders well */}
        <div className="absolute bottom-10 right-10 w-64 h-80 bg-white/5 backdrop-blur-xl rounded-[40px] border border-white/10 rotate-6 translate-y-20 animate-pulse duration-[4000ms]" />
      </div>

      {/* Interface Side - Right Side */}
      <div className="w-full lg:w-2/5 flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-sm space-y-10">
          <div className="space-y-2 lg:text-left text-center">
            <h2 className="text-4xl font-black text-[var(--text-primary)] tracking-tight">Sign In</h2>
            <p className="text-[var(--text-muted)] font-bold uppercase tracking-widest text-[10px]">Sign in to your account</p>
          </div>

          <div className="space-y-6">
            <button
              onClick={handleGoogleSignIn}
              disabled={isSigningIn}
              className="w-full flex items-center justify-center gap-4 px-8 py-5 rounded-[24px] bg-[var(--bg-primary)] border-2 border-[var(--border-color)] hover:border-indigo-500/40 hover:bg-white transition-all duration-300 shadow-sm hover:shadow-2xl hover:-translate-y-1 disabled:opacity-50 group active:scale-[0.98]"
            >
              {isSigningIn ? (
                <div className="w-6 h-6 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <FcGoogle className="w-7 h-7" />
                  <span className="font-black text-[var(--text-primary)] group-hover:text-surface-900 transition-colors duration-300 tracking-tight text-lg">Continue with Google</span>
                </>
              )}
            </button>
            
            {error && (
              <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 px-6 py-4 rounded-2xl text-xs font-bold border border-rose-200 dark:border-rose-900/30 animate-in shake-in-from-left duration-300">
                ⚠️ {error}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-center text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-widest leading-relaxed">
              Track your income, expenses, and lending <br /> in one place.
            </p>
            <p className="text-center text-[10px] text-[var(--text-muted)] font-bold">
              Built by{' '}
              <a
                href="https://zihadhossion.me/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-[var(--text-primary)] transition-colors"
              >
                Zihad Hossion
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
