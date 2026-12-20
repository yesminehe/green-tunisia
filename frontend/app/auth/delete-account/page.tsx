'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import { Trash2, AlertTriangle, ArrowLeft, Lock } from 'lucide-react';

export default function DeleteAccountPage() {
  const router = useRouter();
  const { isAuthenticated, logout } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (confirmText !== 'DELETE') {
      setError('Veuillez taper DELETE pour confirmer la suppression.');
      return;
    }

    setLoading(true);
    try {
      await apiClient.deleteAccount(password || undefined);
      logout();
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user');
      }
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de supprimer le compte');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4faf4] text-[#1c3324] flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-[32px] shadow-xl border border-red-200 p-8 sm:p-10">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-red-100 text-red-600 mb-4">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black text-red-950 tracking-tight">Delete Account</h1>
            <p className="text-xs sm:text-sm text-red-700/80 mt-1">
              This action is permanent and will remove your volunteer profile, badges, and session data.
            </p>
          </div>

          {!isAuthenticated ? (
            <div className="text-center py-4">
              <p className="text-xs text-[#4a6953] mb-4">You need to be signed in to delete your account.</p>
              <Link
                href="/auth/signin"
                className="inline-block px-7 py-3 rounded-full bg-[#173a21] text-white text-xs font-bold"
              >
                Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleDelete} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-2xl text-xs">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your current password"
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Type <span className="font-mono text-red-600">DELETE</span> to confirm
                </label>
                <input
                  type="text"
                  required
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="DELETE"
                  className="w-full px-4 py-2.5 rounded-2xl bg-gray-50 border border-gray-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-red-400"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>{loading ? 'Deleting...' : 'Permanently Delete Account'}</span>
              </button>
            </form>
          )}

          <div className="mt-6 text-center">
            <Link href="/membre/dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
