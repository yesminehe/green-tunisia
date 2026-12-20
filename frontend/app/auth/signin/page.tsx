'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import Navbar from '@/components/Navbar';
import { Sprout, Mail, Lock, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function VolunteerSignInPage() {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNeedsVerification(false);
    setResendMessage(null);
    setLoading(true);

    try {
      const response = await apiClient.login(email, motDePasse);
      apiClient.setToken(response.token);
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(response.utilisateur));
      }
      if (response.utilisateur.role === 'admin') {
        router.push('/admin/dashboard');
      } else {
        router.push('/membre/dashboard');
      }
    } catch (err: any) {
      const msg = err instanceof Error ? err.message : 'Échec de la connexion';
      setError(msg);
      if (msg.toLowerCase().includes('vérifier votre adresse email')) {
        setNeedsVerification(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      const res = await apiClient.resendVerification(email);
      setResendMessage(res.message);
    } catch (err: any) {
      setError(err instanceof Error ? err.message : 'Impossible de renvoyer le lien');
    }
  };

  return (
    <div className="min-h-screen bg-[#f4faf4] text-[#1c3324] flex flex-col">
      <Navbar />

      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="max-w-md w-full bg-white rounded-[32px] shadow-xl border border-emerald-900/10 p-8 sm:p-10">
          <div className="text-center mb-7">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 mb-4">
              <Sprout className="w-7 h-7" />
            </div>
            <span className="block text-[11px] font-mono font-bold tracking-widest text-emerald-700 uppercase mb-1">
              VOLUNTEER SESSION
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#112918] tracking-tight">
              Welcome Back, Guardian
            </h1>
            <p className="text-[#4a6953] text-xs sm:text-sm mt-1">
              Sign in to track your planted trees, watering missions & badges
            </p>
          </div>

          {error && (
            <div className="mb-5 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-2xl text-xs sm:text-sm flex flex-col gap-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              {needsVerification && email && (
                <button
                  type="button"
                  onClick={handleResend}
                  className="self-start text-xs font-bold text-emerald-700 underline hover:text-emerald-900 cursor-pointer"
                >
                  Renvoyer l&apos;email de vérification
                </button>
              )}
            </div>
          )}

          {resendMessage && (
            <div className="mb-5 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-2xl text-xs sm:text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{resendMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-[#2f4f38] mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-emerald-800/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#f4faf4] border border-emerald-900/15 text-sm text-[#112918] focus:outline-none focus:ring-2 focus:ring-emerald-700/30"
                  placeholder="yassine@greentunisia.tn"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="motDePasse" className="block text-xs font-bold uppercase tracking-wider text-[#2f4f38]">
                  Password
                </label>
                <Link href="/auth/forgot-password" className="text-xs font-semibold text-emerald-700 hover:text-emerald-900">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-emerald-800/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="motDePasse"
                  type="password"
                  value={motDePasse}
                  onChange={(e) => setMotDePasse(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-[#f4faf4] border border-emerald-900/15 text-sm text-[#112918] focus:outline-none focus:ring-2 focus:ring-emerald-700/30"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-full bg-[#173a21] hover:bg-[#122e1a] text-white font-bold text-sm shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-emerald-900/10 text-center space-y-2 text-xs text-[#4a6953]">
            <p>
              New to Green Tunisia?{' '}
              <Link href="/auth/signup" className="font-bold text-emerald-700 hover:underline">
                Create a Volunteer Account
              </Link>
            </p>
            <p>
              <Link href="/admin/login" className="text-[#62806a] hover:text-[#173a21]">
                Admin Login →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
