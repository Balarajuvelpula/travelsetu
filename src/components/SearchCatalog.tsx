/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { TravelItem, TravelType } from '../types';
import { Plane, Train, Bus, Hotel, Search, ArrowRightLeft, Calendar, Users, Briefcase, MapPin, Loader2, Star, Check } from 'lucide-react';

interface SearchCatalogProps {
  onSelectItem: (item: TravelItem, date: string, travelers: number) => void;
}

const POPULAR_CITIES = [
  "Delhi",
  "Mumbai",
  "Bengaluru",
  "Hyderabad",
  "Goa",
  "Jaipur",
  "Kolkata",
  "Agra",
  "Pune"
];

export function SearchCatalog({ onSelectItem }: SearchCatalogProps) {
  const [travelType, setTravelType] = useState<TravelType>('flight');
  const [fromCity, setFromCity] = useState('Delhi');
  const [toCity, setToCity] = useState('Mumbai');
  const [hotelCity, setHotelCity] = useState('Mumbai');
  const [travelDate, setTravelDate] = useState('2026-06-15');
  const [travelers, setTravelers] = useState(1);
  const [classType, setClassType] = useState('Economy');
  
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<TravelItem[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-run starting catalog query
  useEffect(() => {
    handleSearch();
  }, [travelType]);

  const swapCities = () => {
    const temp = fromCity;
    setFromCity(toCity);
    setToCity(temp);
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    setHasSearched(true);

    let queryParams = `type=${travelType}`;
    if (travelType === 'hotel') {
      queryParams += `&city=${hotelCity}`;
    } else {
      queryParams += `&from=${fromCity}&to=${toCity}`;
      if (classType) queryParams += `&classType=${classType}`;
    }

    try {
      const response = await fetch(`/api/search?${queryParams}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch catalog search results');
      setResults(data.results || []);
    } catch (err: any) {
      setError(err.message || 'Catalog search failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Travel Tabs Selection */}
      <div className="bg-white rounded-2xl p-2.5 shadow-sm border border-slate-100 flex flex-wrap gap-2">
        <button
          onClick={() => setTravelType('flight')}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
            travelType === 'flight'
              ? 'bg-sky-600 text-white shadow-md shadow-sky-100'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Plane className="w-5 h-5" />
          Flights
        </button>
        <button
          onClick={() => setTravelType('train')}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
            travelType === 'train'
              ? 'bg-sky-600 text-white shadow-md shadow-sky-100'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Train className="w-5 h-5" />
          Trains
        </button>
        <button
          onClick={() => setTravelType('bus')}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
            travelType === 'bus'
              ? 'bg-sky-600 text-white shadow-md shadow-sky-100'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Bus className="w-5 h-5" />
          Buses
        </button>
        <button
          onClick={() => setTravelType('hotel')}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
            travelType === 'hotel'
              ? 'bg-sky-600 text-white shadow-md shadow-sky-100'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Hotel className="w-5 h-5" />
          Hotels
        </button>
      </div>

      {/* Search Input Panels */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            
            {travelType !== 'hotel' ? (
              <>
                {/* From City Selection */}
                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">From</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <select
                      value={fromCity}
                      onChange={(e) => setFromCity(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-sky-500 appearance-none cursor-pointer"
                    >
                      {POPULAR_CITIES.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Swap arrow indicator */}
                <div className="md:col-span-1 flex justify-center pb-2">
                  <button
                    type="button"
                    onClick={swapCities}
                    className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-full transition-all text-slate-500 hover:text-sky-600 cursor-pointer"
                    title="Swap locations"
                  >
                    <ArrowRightLeft className="w-4 h-4" />
                  </button>
                </div>

                {/* Destination City Selection */}
                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">To</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <select
                      value={toCity}
                      onChange={(e) => setToCity(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-sky-500 appearance-none cursor-pointer"
                    >
                      {POPULAR_CITIES.filter(c => c !== fromCity).map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            ) : (
              /* Hoteliers destination selector */
              <div className="md:col-span-9">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Select Destination City</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <select
                    value={hotelCity}
                    onChange={(e) => setHotelCity(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-sky-500 appearance-none cursor-pointer"
                  >
                    {POPULAR_CITIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Travel Journey Date */}
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Depart On</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="date"
                  required
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-sky-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-1 items-end">
            {/* Passenger Count Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Travelers</label>
              <div className="relative">
                <Users className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <select
                  value={travelers}
                  onChange={(e) => setTravelers(parseInt(e.target.value))}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-sky-500 appearance-none cursor-pointer"
                >
                  {[1, 2, 3, 4, 5, 6].map(n => (
                    <option key={n} value={n}>{n} {n === 1 ? 'Traveler' : 'Travelers'}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Premium Classes */}
            {travelType === 'flight' && (
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Cabin Class</label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <select
                    value={classType}
                    onChange={(e) => setClassType(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-sky-500 appearance-none cursor-pointer"
                  >
                    <option value="Economy">Economy</option>
                    <option value="Business">Business</option>
                    <option value="First">First Class</option>
                  </select>
                </div>
              </div>
            )}

            {travelType === 'train' && (
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Coach Class</label>
                <div className="relative">
                  <Briefcase className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <select
                    value={classType}
                    onChange={(e) => setClassType(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:border-sky-500 appearance-none cursor-pointer"
                  >
                    <option value="SL">Sleeper Class (SL)</option>
                    <option value="3A">AC 3 Tier (3A)</option>
                    <option value="2A">AC 2 Tier (2A)</option>
                    <option value="1A">AC First Class (1A)</option>
                  </select>
                </div>
              </div>
            )}

            {/* Placeholders for hotel/bus to keep alignment */}
            {(travelType === 'bus' || travelType === 'hotel') && <div className="hidden md:block"></div>}
            <div className="hidden md:block"></div>

            {/* Action Trigger Button */}
            <div className="md:col-start-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-2.5 rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-md shadow-sky-100 hover:shadow-lg hover:shadow-sky-200 cursor-pointer disabled:bg-slate-300"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Querying Catalog...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Search Setu Deals
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Result Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <span>Search Results</span>
          {results.length > 0 && (
            <span className="bg-sky-100 text-sky-800 text-xs py-0.5 px-2 rounded-full font-semibold">
              {results.length} found
            </span>
          )}
        </h3>

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-xs font-semibold text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
            <Loader2 className="w-8 h-8 text-sky-600 animate-spin" />
            <p className="text-slate-500 text-sm font-medium">Scanning live routes and schedules...</p>
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-100 shadow-sm px-6">
            <p className="text-slate-400 text-base font-medium">
              {hasSearched
                ? `No direct schedules found for this route on ${travelDate}.`
                : "Enter search parameters above to display schedules immediately."}
            </p>
            <p className="text-slate-400 text-xs mt-1">
              Tip: Delhi to Mumbai (and vice-versa), Delhi to Jaipur, and Mumbai to Goa represent highly populated active catalogs in this version.
            </p>
          </div>
        ) : (
          /* Cards list display loop */
          <div className="grid grid-cols-1 gap-4">
            {results.map((item) => {
              if (item.type === 'flight') {
                return (
                  <div key={item.id} className="bg-white rounded-2xl p-5 border border-slate-150 hover:border-sky-300 shadow-sm hover:shadow transition-all grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-3">
                      <div className="text-xs text-slate-400 font-semibold tracking-wider font-mono">FLIGHT INFO</div>
                      <h4 className="font-bold text-slate-800 text-base mt-0.5">{item.airline}</h4>
                      <p className="text-slate-500 text-xs tracking-wide">{item.flightNumber} • {item.classType}</p>
                    </div>
                    <div className="md:col-span-5 grid grid-cols-3 items-center text-center">
                      <div>
                        <span className="text-sm font-bold text-slate-800">{item.departureTime}</span>
                        <p className="text-xs text-slate-500">{item.fromCity}</p>
                      </div>
                      <div className="flex flex-col items-center justify-center">
                        <span className="text-[10px] font-semibold text-slate-400">{item.duration}</span>
                        <div className="w-16 h-[1.5px] bg-slate-200 relative my-1">
                          <div className="absolute right-0 top-[-2px] w-1.5 h-1.5 bg-sky-500 rounded-full"></div>
                        </div>
                        <span className="text-[10px] text-sky-600 font-bold">
                          {item.stops === 0 ? 'Non-Stop' : `${item.stops} Stop`}
                        </span>
                      </div>
                      <div>
                        <span className="text-sm font-bold text-slate-800">{item.arrivalTime}</span>
                        <p className="text-xs text-slate-500">{item.toCity}</p>
                      </div>
                    </div>
                    <div className="md:col-span-2 text-center md:text-right border-t md:border-t-0 pt-3 md:pt-0">
                      <span className="text-slate-400 text-xs font-semibold block">Total Price</span>
                      <span className="text-sky-700 font-extrabold text-xl">₹{item.price * travelers}</span>
                      <p className="text-[10px] text-slate-400 font-medium">for {travelers} traveler{travelers > 1 ? 's' : ''}</p>
                    </div>
                    <div className="md:col-span-2">
                      <button
                        onClick={() => onSelectItem(item, travelDate, travelers)}
                        className="w-full bg-sky-500 hover:bg-sky-600 active:scale-[0.98] text-white py-2 rounded-xl text-xs font-extrabold tracking-wide shadow-sm hover:shadow cursor-pointer transition-all uppercase"
                      >
                        Book Flight
                      </button>
                      <span className="text-[10px] text-slate-400 block text-center mt-1 font-semibold">
                        {item.availableSeats} seats left
                      </span>
                    </div>
                  </div>
                );
              }

              if (item.type === 'train') {
                return (
                  <div key={item.id} className="bg-white rounded-2xl p-5 border border-slate-150 hover:border-sky-300 shadow-sm hover:shadow transition-all grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-3">
                      <div className="text-xs text-slate-400 font-semibold tracking-wider font-mono">TRAIN INFO</div>
                      <h4 className="font-bold text-slate-800 text-base mt-0.5">{item.trainName}</h4>
                      <p className="text-slate-500 text-xs tracking-wide">#{item.trainNumber} • {item.classType} Coach</p>
                    </div>
                    <div className="md:col-span-5 grid grid-cols-3 items-center text-center">
                      <div>
                        <span className="text-sm font-bold text-slate-800">{item.departureTime}</span>
                        <p className="text-xs text-slate-500">{item.fromCity}</p>
                      </div>
                      <div className="flex flex-col items-center justify-center">
                        <span className="text-[10px] font-semibold text-slate-400">{item.duration}</span>
                        <div className="w-16 h-[1.5px] bg-slate-200 relative my-1">
                          <div className="absolute right-0 top-[-1px] w-1 h-3 bg-slate-300"></div>
                        </div>
                        <span className="text-[10px] text-slate-500 font-semibold">Holds {item.frequency}</span>
                      </div>
                      <div>
                        <span className="text-sm font-bold text-slate-800">{item.arrivalTime}</span>
                        <p className="text-xs text-slate-500">{item.toCity}</p>
                      </div>
                    </div>
                    <div className="md:col-span-2 text-center md:text-right border-t md:border-t-0 pt-3 md:pt-0">
                      <span className="text-slate-400 text-xs font-semibold block">Total Price</span>
                      <span className="text-emerald-700 font-extrabold text-xl">₹{item.price * travelers}</span>
                      <p className="text-[10px] text-slate-400 font-medium">for {travelers} traveler{travelers > 1 ? 's' : ''}</p>
                    </div>
                    <div className="md:col-span-2">
                      <button
                        onClick={() => onSelectItem(item, travelDate, travelers)}
                        className="w-full bg-sky-500 hover:bg-sky-600 active:scale-[0.98] text-white py-2 rounded-xl text-xs font-extrabold tracking-wide shadow-sm hover:shadow cursor-pointer transition-all uppercase"
                      >
                        Reserve Seats
                      </button>
                      <span className="text-[10px] text-slate-400 block text-center mt-1 font-semibold">
                        {item.availableSeats} available
                      </span>
                    </div>
                  </div>
                );
              }

              if (item.type === 'bus') {
                return (
                  <div key={item.id} className="bg-white rounded-2xl p-5 border border-slate-150 hover:border-sky-300 shadow-sm hover:shadow transition-all grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-3">
                      <div className="text-xs text-slate-400 font-semibold tracking-wider font-mono">BUS LINE</div>
                      <h4 className="font-bold text-slate-800 text-base mt-0.5">{item.operatorName}</h4>
                      <p className="text-slate-500 text-xs tracking-wide">{item.busType}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                          {item.rating}
                        </span>
                      </div>
                    </div>
                    <div className="md:col-span-5 grid grid-cols-3 items-center text-center">
                      <div>
                        <span className="text-sm font-bold text-slate-800">{item.departureTime}</span>
                        <p className="text-xs text-slate-500">{item.fromCity}</p>
                      </div>
                      <div className="flex flex-col items-center justify-center">
                        <span className="text-[10px] font-semibold text-slate-400">{item.duration}</span>
                        <div className="w-16 h-[1.5px] bg-slate-200 relative my-1">
                          <div className="absolute right-0 top-[-2px] w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                        </div>
                      </div>
                      <div>
                        <span className="text-sm font-bold text-slate-800">{item.arrivalTime}</span>
                        <p className="text-xs text-slate-500">{item.toCity}</p>
                      </div>
                    </div>
                    <div className="md:col-span-2 text-center md:text-right border-t md:border-t-0 pt-3 md:pt-0">
                      <span className="text-slate-400 text-xs font-semibold block">Total Price</span>
                      <span className="text-teal-700 font-extrabold text-xl">₹{item.price * travelers}</span>
                      <p className="text-[10px] text-slate-400 font-medium">for {travelers} passenger{travelers > 1 ? 's' : ''}</p>
                    </div>
                    <div className="md:col-span-2">
                      <button
                        onClick={() => onSelectItem(item, travelDate, travelers)}
                        className="w-full bg-sky-500 hover:bg-sky-600 active:scale-[0.98] text-white py-2 rounded-xl text-xs font-extrabold tracking-wide shadow-sm hover:shadow cursor-pointer transition-all uppercase"
                      >
                        Reserve Seats
                      </button>
                      <span className="text-[10px] text-slate-400 block text-center mt-1 font-semibold">
                        {item.availableSeats} berths left
                      </span>
                    </div>
                  </div>
                );
              }

              if (item.type === 'hotel') {
                return (
                  <div key={item.id} className="bg-white rounded-2xl border border-slate-150 hover:border-sky-300 shadow-sm hover:shadow transition-all grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-4 overflow-hidden">
                    <div className="md:col-span-3 bg-slate-200 min-h-[140px] flex items-center justify-center text-slate-400 text-xs font-semibold relative">
                      <Hotel className="w-10 h-10 stroke-[1.5] text-slate-300" />
                      <div className="absolute top-2 left-2 bg-sky-600 text-white font-bold px-2 py-0.5 rounded text-[10px]">
                        {item.rating} ★ Rated
                      </div>
                    </div>
                    
                    <div className="md:col-span-5 p-5 md:pl-0 flex flex-col justify-between">
                      <div>
                        <span className="text-slate-400 text-[10px] tracking-wider font-extrabold block">HOTEL RESORT</span>
                        <h4 className="font-bold text-slate-800 text-base mt-0.5">{item.name}</h4>
                        <p className="text-slate-500 text-xs tracking-wide line-clamp-1 mt-0.5">{item.address}</p>
                        <p className="text-slate-500 mt-2 text-xs line-clamp-2">{item.description}</p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {item.amenities.slice(0, 4).map(a => (
                          <span key={a} className="bg-slate-50 border border-slate-200 text-slate-600 font-semibold px-2 py-0.5 rounded text-[10px] flex items-center gap-1">
                            <Check className="w-2.5 h-2.5 text-sky-600" />
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="md:col-span-2 p-5 flex flex-col justify-center items-center text-center border-t md:border-t-0 md:border-l border-slate-100">
                      <span className="text-slate-400 text-xs font-semibold block">Price / Night</span>
                      <span className="text-sky-800 font-extrabold text-xl">₹{item.pricePerNight}</span>
                      <p className="text-[10px] text-slate-400 mt-1 font-semibold">{item.availableRooms} rooms left</p>
                    </div>

                    <div className="md:col-span-2 p-5 flex flex-col justify-center">
                      <button
                        onClick={() => onSelectItem(item, travelDate, travelers)}
                        className="w-full bg-sky-500 hover:bg-sky-600 active:scale-[0.98] text-white py-2.5 rounded-xl text-xs font-extrabold tracking-wide shadow-sm hover:shadow cursor-pointer transition-all uppercase"
                      >
                        Reserve Room
                      </button>
                    </div>
                  </div>
                );
              }

              return null;
            })}
          </div>
        )}
      </div>
    </div>
  );
}
