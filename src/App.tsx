/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, TravelItem } from './types';
import { AuthModal } from './components/AuthModal.js';
import { SearchCatalog } from './components/SearchCatalog.js';
import { BookingCheckout } from './components/BookingCheckout.js';
import { BookingHistoryView } from './components/BookingHistoryView.js';
import { UserProfileView } from './components/UserProfileView.js';
import { AiPlannerView } from './components/AiPlannerView.js';
import { AdminDashboardView } from './components/AdminDashboardView.js';
import { Plane, LogOut, Compass, Ticket, User as UserIcon, ShieldAlert, Sparkles } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'search' | 'bookings' | 'profile' | 'ai' | 'admin'>('search');
  
  // Checkout journey parameters state 
  const [selectedItem, setSelectedItem] = useState<TravelItem | null>(null);
  const [travelDate, setTravelDate] = useState('2026-06-15');
  const [travelersCount, setTravelersCount] = useState(1);
  const [paymentStep, setPaymentStep] = useState(false);

  // Check if session was already active in localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('travel_setu_user');
      if (stored) {
        const u = JSON.parse(stored);
        setCurrentUser(u);
      }
    } catch (err) {
      console.error("Local session recovery failed", err);
    }
  }, []);

  const handleAuthSuccess = (u: User) => {
    setCurrentUser(u);
    localStorage.setItem('travel_setu_user', JSON.stringify(u));
    // Reset tab view
    setActiveTab('search');
    setPaymentStep(false);
    setSelectedItem(null);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('travel_setu_user');
    setPaymentStep(false);
    setSelectedItem(null);
  };

  const handleSelectItem = (item: TravelItem, date: string, count: number) => {
    setSelectedItem(item);
    setTravelDate(date);
    setTravelersCount(count);
    setPaymentStep(true);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <AuthModal onAuthSuccess={handleAuthSuccess} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      
      {/* GLOBAL NAVBAR BAR */}
      <header className="bg-white border-b border-slate-100 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo brand */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => { setActiveTab('search'); setPaymentStep(false); setSelectedItem(null); }}>
            <div className="bg-sky-600 p-2.5 rounded-xl text-white shadow-md shadow-sky-100 flex items-center justify-center">
              <Plane className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-1">
                TravelSetu
                <span className="text-[10px] bg-sky-100 text-sky-850 font-bold py-0.5 px-2 rounded-full tracking-wider uppercase font-mono">Platform</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">Unified Travel Gateway</p>
            </div>
          </div>

          {/* Nav pills links */}
          <nav className="flex flex-wrap gap-1 bg-slate-100 p-1.5 rounded-2xl border border-slate-150">
            <button
              onClick={() => { setActiveTab('search'); setPaymentStep(false); setSelectedItem(null); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'search' && !paymentStep
                  ? 'bg-white text-sky-700 shadow-sm shadow-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <Plane className="w-3.5 h-3.5" />
              Book Travel
            </button>
            
            <button
              onClick={() => { setActiveTab('ai'); setPaymentStep(false); setSelectedItem(null); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'ai'
                  ? 'bg-white text-sky-700 shadow-sm shadow-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Setu AI Advisor
            </button>

            <button
              onClick={() => { setActiveTab('bookings'); setPaymentStep(false); setSelectedItem(null); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'bookings'
                  ? 'bg-white text-sky-700 shadow-sm shadow-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <Ticket className="w-3.5 h-3.5" />
              My Bookings
            </button>

            <button
              onClick={() => { setActiveTab('profile'); setPaymentStep(false); setSelectedItem(null); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-white text-sky-700 shadow-sm shadow-slate-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/40'
              }`}
            >
              <UserIcon className="w-3.5 h-3.5" />
              Profile
            </button>

            {currentUser.role === 'admin' && (
              <button
                onClick={() => { setActiveTab('admin'); setPaymentStep(false); setSelectedItem(null); }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-transparent cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-white border-sky-100 text-sky-700 shadow-sm shadow-slate-200'
                    : 'text-sky-750 bg-sky-50 text-sky-800 hover:bg-sky-100/50'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5 text-sky-600" />
                DB Terminal
              </button>
            )}
          </nav>

          {/* User badge and logout action */}
          <div className="flex items-center gap-3 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 w-full md:w-auto justify-between md:justify-end">
            <div className="text-right">
              <span className="text-xs font-bold text-slate-800 block">{currentUser.name}</span>
              <span className="text-[10px] text-slate-500 font-mono tracking-wide">{currentUser.email}</span>
            </div>

            <button
              onClick={handleLogout}
              className="p-2.5 border border-slate-100 hover:border-slate-300 rounded-xl transition-all hover:bg-slate-50 cursor-pointer text-slate-500 hover:text-red-650"
              title="Logout session"
              type="button"
            >
              <LogOut className="w-4 h-4 text-slate-500" />
            </button>
          </div>

        </div>
      </header>

      {/* RE-ROUTER BODY INJECTOR */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {paymentStep && selectedItem ? (
          <BookingCheckout
            currentUser={currentUser}
            selectedItem={selectedItem}
            travelDate={travelDate}
            travelersCount={travelersCount}
            onBack={() => setPaymentStep(false)}
            onBookingSuccess={() => {
              setPaymentStep(false);
              setSelectedItem(null);
              setActiveTab('bookings');
            }}
          />
        ) : (
          <>
            {activeTab === 'search' && <SearchCatalog onSelectItem={handleSelectItem} />}
            {activeTab === 'ai' && <AiPlannerView />}
            {activeTab === 'bookings' && <BookingHistoryView currentUser={currentUser} />}
            {activeTab === 'profile' && (
              <UserProfileView
                currentUser={currentUser}
                onUpdateUser={(updatedUser) => {
                  setCurrentUser(updatedUser);
                  localStorage.setItem('travel_setu_user', JSON.stringify(updatedUser));
                }}
              />
            )}
            {activeTab === 'admin' && currentUser.role === 'admin' && <AdminDashboardView />}
          </>
        )}
      </main>

      {/* FOOTER CLUTTER SAVER */}
      <footer className="bg-white border-t border-slate-100 py-6 text-center text-xs text-slate-400 font-medium">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 TravelSetu Unified Services. Secured Relational Platform with Google AI Integrations.</p>
        </div>
      </footer>

    </div>
  );
}
