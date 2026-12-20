'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import Navbar from '@/components/Navbar';
import {
  Sprout,
  Droplets,
  Heart,
  Calendar,
  UserCheck,
  Building2,
  Mail,
  Lock,
  Phone,
  User,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';

const ASSOCIATIONS = [
  'Association Soli & Green',
  'WWF Tunisie',
  'ATPNE (Nature & Environment)',
  'Tounes Clean Movement',
  'Association Forêts et Nature',
  'ACDD (Sustainable Development)',
];

export default function VolunteerSignUpPage() {
  const router = useRouter();
  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [motDePasse, setMotDePasse] = useState('');

  const [affiliation, setAffiliation] = useState<'independent' | 'association'>('independent');
  const [associationName, setAssociationName] = useState(ASSOCIATIONS[0]);

  const [roles, setRoles] = useState({
    planter: true,
    arroser: false,
    donner: false,
    evenements: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requiresVerification, setRequiresVerification] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const activites: string[] = [];
    if (roles.planter) activites.push('PLANTER');
    if (roles.arroser) activites.push('WATERER');
    if (roles.donner) activites.push('MONEY_DONOR');

    try {
      const res = await apiClient.register({
        nom,
        prenom,
        email,
        motDePasse,
        telephone,
        affiliation,
        associationName: affiliation === 'association' ? associationName : '',
        preferencesParticipation: roles,
        activites,
      });

      if (res.requiresVerification) {
        setRequiresVerification(true);
      } else if (res.token && res.utilisateur) {
        apiClient.setToken(res.token);
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(res.utilisateur));
        }
        router.push('/membre/dashboard');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Échec de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4faf4] text-[#1c3324] flex flex-col">
      <Navbar />

      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="max-w-2xl w-full bg-white rounded-[36px] shadow-xl border border-emerald-900/10 p-7 sm:p-10">
          {requiresVerification ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-5">
                <Mail className="w-8 h-8" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#112918]">Check Your Email</h1>
              <p className="text-sm text-[#4a6953] mt-3 max-w-md mx-auto leading-relaxed">
                We&apos;ve sent a verification link to <strong>{email}</strong>. Click the link in your inbox to activate your multi-role volunteer account.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/auth/signin"
                  className="px-7 py-3 rounded-full bg-[#173a21] text-white text-xs font-bold hover:bg-[#122e1a] transition-all"
                >
                  Go to Sign In
                </Link>
                <button
                  type="button"
                  onClick={() => apiClient.resendVerification(email)}
                  className="px-6 py-3 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold hover:bg-emerald-200 transition-all cursor-pointer"
                >
                  Resend Verification Email
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center mb-7">
                <span className="inline-block text-[11px] font-mono font-bold tracking-widest text-emerald-700 uppercase mb-1">
                  MULTI-ROLE VOLUNTEER SIGNUP
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-[#112918] tracking-tight">
                  Join the Green Tunisia Corps
                </h1>
                <p className="text-[#4a6953] text-xs sm:text-sm mt-1">
                  Choose your affiliation and how you want to contribute
                </p>
              </div>

              {error && (
                <div className="mb-5 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-2xl text-xs sm:text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Personal Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#2f4f38] mb-1.5">First Name</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-emerald-800/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={prenom}
                        onChange={(e) => setPrenom(e.target.value)}
                        placeholder="Yassine"
                        className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#f4faf4] border border-emerald-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700/30"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#2f4f38] mb-1.5">Last Name</label>
                    <input
                      type="text"
                      required
                      value={nom}
                      onChange={(e) => setNom(e.target.value)}
                      placeholder="Ben Amor"
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#f4faf4] border border-emerald-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700/30"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#2f4f38] mb-1.5">Email</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-emerald-800/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="yassine@example.tn"
                        className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#f4faf4] border border-emerald-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700/30"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#2f4f38] mb-1.5">Phone</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-emerald-800/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={telephone}
                        onChange={(e) => setTelephone(e.target.value)}
                        placeholder="+216 98 000 000"
                        className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#f4faf4] border border-emerald-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700/30"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#2f4f38] mb-1.5">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-emerald-800/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={motDePasse}
                      onChange={(e) => setMotDePasse(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#f4faf4] border border-emerald-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700/30"
                    />
                  </div>
                </div>

                {/* Affiliation */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#2f4f38] mb-2">
                    Volunteer Affiliation
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setAffiliation('independent')}
                      className={`p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 transition-all cursor-pointer ${
                        affiliation === 'independent'
                          ? 'border-[#173a21] bg-emerald-50/70'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <UserCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-[#112918]">Free / Independent</div>
                        <div className="text-[11px] text-[#5b7863]">متطوع حر</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAffiliation('association')}
                      className={`p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 transition-all cursor-pointer ${
                        affiliation === 'association'
                          ? 'border-[#173a21] bg-emerald-50/70'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Building2 className="w-5 h-5 text-teal-700 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-[#112918]">Association Member</div>
                        <div className="text-[11px] text-[#5b7863]">عضو في جمعية</div>
                      </div>
                    </button>
                  </div>

                  {affiliation === 'association' && (
                    <select
                      value={associationName}
                      onChange={(e) => setAssociationName(e.target.value)}
                      className="mt-3 w-full px-4 py-2.5 rounded-2xl bg-[#f4faf4] border border-emerald-900/15 text-xs font-semibold text-[#112918]"
                    >
                      {ASSOCIATIONS.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Multi-Roles */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#2f4f38] mb-2">
                    Your Volunteer Roles (Select all that apply)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      { key: 'planter', label: 'Planter', icon: Sprout, color: 'text-emerald-700' },
                      { key: 'arroser', label: 'Waterer', icon: Droplets, color: 'text-teal-700' },
                      { key: 'donner', label: 'Donor', icon: Heart, color: 'text-amber-600' },
                      { key: 'evenements', label: 'Events', icon: Calendar, color: 'text-green-700' },
                    ].map((item) => {
                      const Icon = item.icon;
                      const active = roles[item.key as keyof typeof roles];
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() =>
                            setRoles((prev) => ({ ...prev, [item.key]: !prev[item.key as keyof typeof roles] }))
                          }
                          className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                            active
                              ? 'border-emerald-600 bg-emerald-50/80 shadow-sm'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <Icon className={`w-5 h-5 ${item.color}`} />
                          <span className="text-xs font-bold text-[#112918]">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-6 rounded-full bg-[#173a21] hover:bg-[#122e1a] text-white font-bold text-sm shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{loading ? 'Creating account...' : 'Create Volunteer Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-emerald-900/10 text-center text-xs text-[#4a6953]">
                Already have an account?{' '}
                <Link href="/auth/signin" className="font-bold text-emerald-700 hover:underline">
                  Sign In
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
