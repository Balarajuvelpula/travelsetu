/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Compass, Sparkles, MapPin, Calendar, HelpCircle, Loader2 } from 'lucide-react';

export function AiPlannerView() {
  const [destination, setDestination] = useState('Goa');
  const [days, setDays] = useState(3);
  const [companion, setCompanion] = useState('Solo');
  const [budget, setBudget] = useState('Moderate');

  const [loading, setLoading] = useState(false);
  const [itinerary, setItinerary] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setItinerary(null);
    setInfo(null);

    try {
      const response = await fetch('/api/ai/itinerary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          destination,
          days,
          companion,
          budget
        })
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.isDemoFallback) {
          setItinerary(data.itinerary);
          setInfo("Tip: Using a high-fidelity local itinerary advisory mockup as GEMINI_API_KEY holds a mock value format currently.");
          return;
        }
        throw new Error(data.error || 'Advisory network timed out');
      }

      setItinerary(data.itinerary);
    } catch (err: any) {
      setError(err.message || 'Error occurred querying GenAI advisor');
    } finally {
      setLoading(false);
    }
  };

  // Helper to visually render the markdown simply in HTML without react-markdown size bloat
  const formatItinerary = (text: string) => {
    return text.split('\n').map((line, idx) => {
      // Bold patterns
      let formattedLine = line;
      const boldRegex = /\*\*(.*?)\*\*/g;
      
      const elements = [];
      let lastIndex = 0;
      let match;
      
      while ((match = boldRegex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          elements.push(line.substring(lastIndex, match.index));
        }
        elements.push(<strong key={match.index} className="font-extrabold text-slate-850">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      
      if (lastIndex < line.length) {
        elements.push(line.substring(lastIndex));
      }

      // Headers
      if (line.startsWith('### ')) {
        return <h4 key={idx} className="text-base font-extrabold text-sky-800 mt-4 mb-2 flex items-center gap-1.5">{elements.length > 0 ? elements : line.replace('### ', '')}</h4>;
      }
      if (line.startsWith('#### ')) {
        return <h5 key={idx} className="text-xs font-bold text-slate-700 leading-wider uppercase font-mono tracking-widest mt-3 mb-1">{elements.length > 0 ? elements : line.replace('#### ', '')}</h5>;
      }
      if (line.startsWith('*   ') || line.startsWith('-   ') || line.startsWith('* ') || line.startsWith('- ')) {
        const bulletText = line.replace(/^[\*\-]\s+/, '');
        return (
          <li key={idx} className="text-xs font-medium text-slate-600 ml-4 list-disc pl-2.5 my-1 leading-relaxed">
            {elements.length > 0 ? elements : bulletText}
          </li>
        );
      }
      if (line.trim() === '---') {
        return <hr key={idx} className="border-t border-slate-150 my-4" />;
      }

      return (
        <p key={idx} className="text-xs font-medium text-slate-600 leading-relaxed my-1.5">
          {elements.length > 0 ? elements : line}
        </p>
      );
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* Parameters Selection Form */}
      <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
        
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Sparkles className="w-5 h-5 text-sky-600 animate-pulse" />
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Setu IA Advisory Planner</h3>
        </div>

        <p className="text-slate-400 text-[11px] leading-relaxed">
          Provide your vacation dream parameters below. TravelSetu will build customized Day-by-Day travel boards instantly powered by the Google Gemini model.
        </p>

        <form onSubmit={handleGenerate} className="space-y-4 pt-1">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Select Destination</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-450 text-slate-400" />
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Goa, Paris, London"
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 bg-slate-5s bg-slate-50/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Nights Count</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
              <select
                value={days}
                onChange={(e) => setDays(parseInt(e.target.value))}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 bg-slate-50/50 appearance-none cursor-pointer"
              >
                {[2, 3, 4, 5, 7, 10].map(d => (
                  <option key={d} value={d}>{d} Days Tour</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Travel Companion</label>
            <div className="relative">
              <Compass className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
              <select
                value={companion}
                onChange={(e) => setCompanion(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 bg-slate-50/50 appearance-none cursor-pointer"
              >
                <option value="Solo">Solo Traveler</option>
                <option value="Partner">Traveling with Partner</option>
                <option value="Family">Traveling with Kids/Family</option>
                <option value="Group">Traveling with Social Group</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Budget Range</label>
            <div className="grid grid-cols-3 gap-2">
              {['Budget', 'Moderate', 'Luxury'].map(b => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBudget(b)}
                  className={`py-1.5 border rounded-lg text-[10px] font-extrabold cursor-pointer transition-all ${
                    budget === b
                      ? 'border-sky-600 bg-sky-50 text-sky-700'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sky-600 hover:bg-sky-700 text-white py-2 px-3 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-slate-350"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Querying Setu Advisor...
              </>
            ) : (
              <>
                <Compass className="w-3.5 h-3.5" />
                Build Custom Travel Itinerary
              </>
            )}
          </button>
          
        </form>
      </div>

      {/* Itinerary Display Panel */}
      <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm min-h-[400px] flex flex-col justify-between">
        
        {error && (
          <div className="bg-red-50 border border-red-105 p-4 rounded-xl text-xs font-semibold text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 my-auto space-y-4">
            <Loader2 className="w-10 h-10 text-sky-600 animate-spin" />
            <div className="text-center">
              <h4 className="font-extrabold text-sm text-slate-800">Setu AI Advisor is tailoring your schedule...</h4>
              <p className="text-[11px] text-slate-400 mt-1 max-w-sm font-medium">Selecting geographical points, daily transit maps, historical stops and authentic local culinary options.</p>
            </div>
          </div>
        ) : itinerary ? (
          <div className="space-y-4 flex-1">
            {info && (
              <div className="mb-4 bg-sky-50 border border-sky-100/50 rounded-xl p-3 text-[10px] font-bold text-sky-700 flex items-center gap-1">
                <HelpCircle className="w-4 h-4 shrink-0 text-sky-500" />
                <span>{info}</span>
              </div>
            )}
            
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-150 shadow-inner font-sans prose prose-sm max-w-none text-slate-700 space-y-2">
              {formatItinerary(itinerary)}
            </div>
          </div>
        ) : (
          <div className="text-center py-24 my-auto">
            <Compass className="w-14 h-14 stroke-[1.2] text-slate-300 mx-auto mb-3" />
            <h4 className="font-extrabold text-sm text-slate-700">No Advisory Board created yet</h4>
            <p className="text-slate-400 text-xs mt-1 max-w-xs mx-auto font-medium">Click buttons on the side parameter menu to summon Google Gemini models instantly.</p>
          </div>
        )}

      </div>

    </div>
  );
}
