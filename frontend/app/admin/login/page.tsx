'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { ShieldCheck, Lock, Mail, ArrowLeft, AlertCircle } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await apiClient.login(email, motDePasse);
      if (response.utilisateur.role !== 'admin') {
        setError('Accès réservé aux administrateurs. Utilisez la connexion bénévole.');
        setLoading(false);
        return;
      }
      apiClient.setToken(response.token);
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(response.utilisateur));
      }
      router.push('/admin/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de la connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#07170c] via-[#0c2614] to-[#06140a] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Ambient Emerald Orbs */}
      <div className="absolute top-1/4 left-1/4 w-[420px] h-[420px] bg-emerald-500/15 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[380px] h-[380px] bg-[#d7ee6b]/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="relative z-10 max-w-md w-full bg-[#0f2917]/90 backdrop-blur-xl rounded-[32px] border border-emerald-500/25 shadow-2xl p-8 sm:p-10 text-white">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 mb-4">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <span className="block text-[11px] font-mono font-bold tracking-widest text-emerald-400 uppercase mb-1">
            ADMINISTRATION PORTAL
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Green Tunisia Admin
          </h1>
          <p className="text-emerald-200/70 text-xs sm:text-sm mt-1">
            Connectez-vous pour gérer les campagnes, zones et bénévoles
          </p>
        </div>

        {error && (
          <div className="mb-5 bg-red-950/60 border border-red-500/40 text-red-200 px-4 py-3 rounded-2xl text-xs sm:text-sm flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-emerald-200/80 mb-2">
              Email Administrateur
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-emerald-400/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-black/30 border border-emerald-500/25 text-sm text-white placeholder:text-emerald-200/30 focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
                placeholder="admin@ghars.tn"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="motDePasse" className="block text-xs font-bold uppercase tracking-wider text-emerald-200/80">
                Mot de passe
              </label>
              <Link href="/auth/forgot-password" className="text-xs text-emerald-300 hover:text-[#d7ee6b] transition-colors">
                Mot de passe oublié ?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-emerald-400/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="motDePasse"
                type="password"
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-black/30 border border-emerald-500/25 text-sm text-white placeholder:text-emerald-200/30 focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#d7ee6b] to-emerald-400 hover:from-[#e2f974] hover:to-emerald-300 text-[#0c2310] font-bold text-sm tracking-wide shadow-lg transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Connexion en cours...' : 'Accéder au Dashboard Admin'}
          </button>
        </form>

        <div className="mt-7 pt-5 border-t border-emerald-500/15 flex items-center justify-between text-xs text-emerald-200/70">
          <Link href="/" className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Accueil</span>
          </Link>
          <Link href="/auth/signin" className="text-emerald-300 hover:text-[#d7ee6b] font-semibold transition-colors">
            Espace Bénévole →
          </Link>
        </div>
      </div>
    </div>
  );
}
