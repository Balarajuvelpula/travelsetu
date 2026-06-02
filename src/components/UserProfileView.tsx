/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User } from '../types';
import { UserCheck, Phone, MapPin, Mail, Sparkles, Loader2 } from 'lucide-react';

interface UserProfileViewProps {
  currentUser: User;
  onUpdateUser: (user: User) => void;
}

export function UserProfileView({ currentUser, onUpdateUser }: UserProfileViewProps) {
  const [name, setName] = useState(currentUser.name);
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [city, setCity] = useState(currentUser.city || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: currentUser.id,
          name,
          phone,
          city
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update user profile information');

      onUpdateUser(data.user);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Error occurred saving updates');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
      
      {/* Visual profile badge */}
      <div className="md:col-span-4 bg-gradient-to-b from-sky-600 to-sky-800 p-6 flex flex-col justify-between text-white relative">
        <div className="space-y-4 pt-4">
          <div className="w-16 h-16 bg-white/10 border border-white/20 rounded-2xl flex items-center justify-center font-extrabold text-3xl">
            {name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h4 className="font-extrabold text-lg leading-tight tracking-tight">{name}</h4>
            <span className="inline-block mt-1 uppercase font-mono tracking-widest text-[9px] bg-sky-502 bg-white/20 px-2 py-0.5 rounded-full">
              {currentUser.role} Account
            </span>
          </div>
        </div>

        <div className="text-[10px] text-sky-205 text-white/50 pt-8 font-mono border-t border-white/10 mt-6 md:mt-0">
          Created: {new Date(currentUser.createdAt).toLocaleDateString()}
        </div>
      </div>

      {/* Inputs Form */}
      <div className="md:col-span-8 p-6 sm:p-8">
        <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-3 mb-5">
          <UserCheck className="w-4 h-4 text-sky-600" />
          Update Personal Particulars
        </h3>

        {error && (
          <div className="bg-red-50 border border-red-105 rounded-lg p-3 text-xs text-red-600 font-semibold mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-lg p-3 text-xs font-semibold mb-4 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Profile details updated securely in local relation tables.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 bg-slate-50/25"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Registered Email (Read-Only)</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
              <input
                type="email"
                readOnly
                value={currentUser.email}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-mono text-slate-400 bg-slate-100/50 cursor-not-allowed outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="+91 99999 88888"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 bg-slate-50/25"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">City of Residence</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Jaipur"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 bg-slate-50/25"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sky-600 hover:bg-sky-700 text-white py-2 rounded-xl text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Executing Profile Modify Query...
              </>
            ) : (
              "Save Particular Changes"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
