/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User } from '../types';
import { LogIn, UserPlus, Shield, User as UserIcon, Loader2, Sparkles } from 'lucide-react';

interface AuthModalProps {
  onAuthSuccess: (user: User) => void;
}

export function AuthModal({ onAuthSuccess }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDemoSignIn = (role: 'user' | 'admin') => {
    if (role === 'admin') {
      setEmail('admin@travelsetu.com');
      setPassword('admin123');
    } else {
      setEmail('user@travelsetu.com');
      setPassword('user123');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    const body = isLogin 
      ? { email, password }
      : { name, email, password, phone, city };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      onAuthSuccess(data.user);
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        {/* Banner */}
        <div className="bg-gradient-to-r from-sky-600 to-sky-800 px-6 py-8 text-white text-center relative">
          <div className="absolute top-3 right-3 bg-white/10 px-2.5 py-1 rounded-full text-xs font-mono tracking-wider flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-sky-200 animate-pulse" />
            version 3.1
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight">TravelSetu</h2>
          <p className="text-sky-100 mt-2 text-sm max-w-xs mx-auto">
            Your single connected gateway for secure, real-time Flights, Trains, Buses, and Hotels.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {/* Tabs */}
          <div className="flex border-b border-slate-100 mb-6">
            <button
              onClick={() => { setIsLogin(true); setError(null); }}
              className={`flex-1 pb-3 text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-all ${
                isLogin 
                  ? 'border-sky-600 text-sky-600' 
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(null); }}
              className={`flex-1 pb-3 text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-all ${
                !isLogin 
                  ? 'border-sky-600 text-sky-600' 
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              Register Account
            </button>
          </div>

          {/* Error notice */}
          {error && (
            <div className="mb-4 bg-red-50 border border-red-100 text-red-600 rounded-lg p-3 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5Packed">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Balaraju Velpula"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-sky-500 bg-slate-50/50"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Email Address</label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-sky-500 bg-slate-50/50"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-sky-500 bg-slate-50/50"
              />
            </div>

            {!isLogin && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">Phone (Optional)</label>
                  <input
                    type="tel"
                    placeholder="+91 9999988888"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-sky-500 bg-slate-50/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5">City (Optional)</label>
                  <input
                    type="text"
                    placeholder="Hyderabad"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-sky-500 bg-slate-50/50"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-sky-600 hover:bg-sky-700 text-white py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-sm shadow-sky-200 hover:shadow-md disabled:bg-sky-400 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating credentials...
                </>
              ) : isLogin ? (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Register Now
                </>
              )}
            </button>
          </form>

          {/* Quick-fill section */}
          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-center text-xs text-slate-400 font-medium mb-3">
              DEMO ACCESS &amp; EVALUATION ROLES (ONE-CLICK PREFILL)
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleDemoSignIn('user')}
                className="flex items-center justify-center gap-1.5 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <UserIcon className="w-3.5 h-3.5 text-sky-500" />
                Prefill Customer
              </button>
              <button
                type="button"
                onClick={() => handleDemoSignIn('admin')}
                className="flex items-center justify-center gap-1.5 py-2 border-sky-200 border rounded-lg text-xs font-bold text-sky-700 bg-sky-50/30 hover:bg-sky-50 cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5 text-sky-600" />
                Prefill Root Admin
              </button>
            </div>
            {isLogin && (
              <div className="mt-4 text-center">
                <span className="text-[11px] text-slate-400 italic">
                  Tip: Root Admin has access to the simulated DB dashboard, logs, and catalogs.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
