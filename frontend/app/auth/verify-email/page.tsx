'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { apiClient } from '@/lib/api';
import Navbar from '@/components/Navbar';
import { CheckCircle2, AlertCircle, Mail, Loader2 } from 'lucide-react';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>(token ? 'loading' : 'idle');
  const [message, setMessage] = useState<string>('');
  const [resendEmail, setResendEmail] = useState('');

  useEffect(() => {
    if (!token) return;
    apiClient
      .verifyEmail(token)
      .then((res) => {
        setStatus('success');
        setMessage(res.message);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err instanceof Error ? err.message : 'Invalid or expired verification token.');
      });
  }, [token]);

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiClient.resendVerification(resendEmail);
      setMessage(res.message);
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Failed to resend verification email.');
    }
  };

  return (
    <div className="max-w-md w-full bg-white rounded-[32px] shadow-xl border border-emerald-900/10 p-8 sm:p-10 text-center">
      {status === 'loading' && (
        <div className="py-8">
          <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mx-auto mb-4" />
          <h1 className="text-xl font-black text-[#112918]">Verifying your email...</h1>
        </div>
      )}

      {status === 'success' && (
        <div className="py-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-[#112918]">Email Verified!</h1>
          <p className="text-sm text-[#4a6953] mt-2">{message}</p>
          <Link
            href="/auth/signin"
            className="mt-6 inline-block px-8 py-3 rounded-full bg-[#173a21] text-white text-xs font-bold hover:bg-[#122e1a] transition-all"
          >
            Sign In Now
          </Link>
        </div>
      )}

      {(status === 'error' || status === 'idle') && (
        <div className="py-2">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-4">
            {status === 'error' ? <AlertCircle className="w-7 h-7 text-red-600" /> : <Mail className="w-7 h-7" />}
          </div>
          <h1 className="text-2xl font-black text-[#112918]">
            {status === 'error' ? 'Verification Failed' : 'Verify Your Email'}
          </h1>
          {message && <p className="text-xs text-red-600 mt-2">{message}</p>}
          <p className="text-xs text-[#4a6953] mt-2 mb-5">
            Enter your email address below to receive a fresh verification link.
          </p>
          <form onSubmit={handleResend} className="space-y-3">
            <input
              type="email"
              required
              value={resendEmail}
              onChange={(e) => setResendEmail(e.target.value)}
              placeholder="your@email.tn"
              className="w-full px-4 py-3 rounded-2xl bg-[#f4faf4] border border-emerald-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700/30"
            />
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#173a21] text-white text-xs font-bold hover:bg-[#122e1a] transition-all cursor-pointer"
            >
              Resend Verification Link
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen bg-[#f4faf4] text-[#1c3324] flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense fallback={<div className="text-sm text-emerald-800">Loading...</div>}>
          <VerifyEmailContent />
        </Suspense>
      </div>
    </div>
  );
}
