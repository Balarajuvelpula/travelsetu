/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { AdminStats, Flight, Train, Bus, Hotel } from '../types';
import { Database, TrendingUp, Users, Ticket, PlusCircle, Trash, Terminal, Sparkles, Loader2, RefreshCw } from 'lucide-react';

export function AdminDashboardView() {
  const [metrics, setMetrics] = useState<AdminStats | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Forms states
  const [itemType, setItemType] = useState<'flight' | 'train' | 'bus' | 'hotel'>('flight');
  
  // Flights Form
  const [flightAirline, setFlightAirline] = useState('');
  const [flightNo, setFlightNo] = useState('');
  const [flightFrom, setFlightFrom] = useState('Delhi');
  const [flightTo, setFlightTo] = useState('Mumbai');
  const [flightDepart, setFlightDepart] = useState('12:00');
  const [flightArrive, setFlightArrive] = useState('14:15');
  const [flightDuration, setFlightDuration] = useState('2h 15m');
  const [flightPrice, setFlightPrice] = useState(4500);

  // Hotels Form
  const [hotelName, setHotelName] = useState('');
  const [hotelCity, setHotelCity] = useState('Hyderabad');
  const [hotelAddr, setHotelAddr] = useState('');
  const [hotelPrice, setHotelPrice] = useState(5500);
  const [hotelRooms, setHotelRooms] = useState(12);

  const consoleEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchMetrics();
    // Poll logs every 5 seconds for visual transaction fidelity
    const interval = setInterval(fetchMetrics, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Scroll terminal console down upon incoming SQL events
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  const fetchMetrics = async () => {
    try {
      const response = await fetch('/api/admin/metrics');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to sync administrative stats');
      
      setMetrics(data.stats);
      setLogs(data.sqlLogs || []);
    } catch (err: any) {
      setError(err.message || 'Stats sync error');
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    let itemPayload: any = {};
    if (itemType === 'flight') {
      itemPayload = {
        airline: flightAirline,
        flightNumber: flightNo,
        fromCity: flightFrom,
        toCity: flightTo,
        departureTime: flightDepart,
        arrivalTime: flightArrive,
        duration: flightDuration,
        price: flightPrice,
        availableSeats: 60,
        classType: 'Economy',
        stops: 0
      };
    } else if (itemType === 'hotel') {
      itemPayload = {
        name: hotelName,
        city: hotelCity,
        address: hotelAddr,
        pricePerNight: hotelPrice,
        rating: 4.5,
        availableRooms: hotelRooms,
        amenities: ["WiFi", "Breakfast", "A/C", "Elevator"],
        description: "Freshly commissioned luxury resort managed via administrative terminals.",
        image: "hyd_radisson"
      };
    } else if (itemType === 'train') {
      itemPayload = {
        trainName: "Shatabdi Express",
        trainNumber: "12002",
        fromCity: "Delhi",
        toCity: "Jaipur",
        departureTime: "06:10",
        arrivalTime: "10:40",
        duration: "4h 30m",
        price: 900,
        availableSeats: 70,
        classType: 'SL',
        frequency: 'Daily'
      };
    } else if (itemType === 'bus') {
      itemPayload = {
        operatorName: "Setu Travels",
        busType: "AC Sleeper",
        fromCity: "Mumbai",
        toCity: "Pune",
        departureTime: "08:30",
        arrivalTime: "11:45",
        duration: "3h 15m",
        price: 500,
        availableSeats: 30,
        rating: 4.5
      };
    }

    try {
      const response = await fetch('/api/admin/inventory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ type: itemType, item: itemPayload })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to append catalog rows');

      // Clear forms
      setFlightAirline('');
      setFlightNo('');
      setHotelName('');
      setHotelAddr('');

      fetchMetrics();
      alert("New catalog row added successfully! Transacted on simulated MySQL engine.");
    } catch (err: any) {
      setError(err.message || 'Creation catalog transaction error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteItem = async (type: string, id: string) => {
    if (!window.confirm(`Are you sure you want to delete this ${type} record row? This performs a relational CASCADE SQL execution.`)) {
      return;
    }

    try {
      const response = await fetch('/api/admin/inventory', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ type, id })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Row deletion failed');

      fetchMetrics();
    } catch (err: any) {
      setError(err.message || 'Row delete error');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title block */}
      <div className="flex flex-wrap justify-between items-center border-b border-slate-100 pb-3 gap-2">
        <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Database className="w-5 h-5 text-sky-600" />
          Setu Central Database Administration
        </h3>
        <span className="text-[10px] bg-sky-200 border border-sky-300 text-sky-800 font-extrabold px-3 py-1 rounded-full uppercase tracking-wider font-mono flex items-center gap-1.5 shadow-sm">
          <RefreshCw className="w-3 h-3 text-sky-600 animate-spin" />
          Live MySQL Synchronized
        </span>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-105 rounded-xl p-4 text-xs font-semibold text-red-650">
          {error}
        </div>
      )}

      {/* Metric dashboard widgets */}
      {metrics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-150 shadow-sm space-y-1">
            <span className="text-[10px] text-slate-400 font-extrabold tracking-wider block">GROSS SYSTEM REVENUE</span>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span className="text-xl font-black text-slate-800 font-mono">₹{metrics.totalRevenue}</span>
            </div>
            <p className="text-[9px] text-slate-400 font-bold">Aggregated transaction volumes</p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-150 shadow-sm space-y-1">
            <span className="text-[10px] text-slate-400 font-extrabold tracking-wider block">TOTAL BOOKINGS SECURED</span>
            <div className="flex items-center gap-1.5">
              <Ticket className="w-4 h-4 text-sky-600" />
              <span className="text-xl font-black text-slate-800 font-mono">{metrics.totalBookings} PNRs</span>
            </div>
            <p className="text-[9px] text-slate-400 font-bold">Secured customer ledger states</p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-150 shadow-sm space-y-1">
            <span className="text-[10px] text-slate-400 font-extrabold tracking-wider block">ACTIVE PLATFORM ACCOUNTS</span>
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-sky-600" />
              <span className="text-xl font-black text-slate-800 font-mono">{metrics.activeUsersCount} accounts</span>
            </div>
            <p className="text-[9px] text-slate-400 font-bold">Direct SQL User relationships</p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-150 shadow-sm space-y-1">
            <span className="text-[10px] text-slate-400 font-extrabold tracking-wider block">CATALOG INVENTORY SIZE</span>
            <div className="flex items-center gap-1 font-semibold text-xs text-slate-600 font-mono">
              <span>F: {metrics.inventoryCount.flights}</span> • 
              <span>T: {metrics.inventoryCount.trains}</span> • 
              <span>B: {metrics.inventoryCount.buses}</span> • 
              <span>H: {metrics.inventoryCount.hotels}</span>
            </div>
            <p className="text-[9px] text-slate-400 font-bold">Simulated database sizes</p>
          </div>
        </div>
      )}

      {/* Row Split: Left Create form, Right MySQL terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Create inventory form */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
          <h4 className="font-extrabold text-sm text-slate-800 uppercase tracking-wide border-b border-slate-100 pb-2.5 flex items-center gap-2">
            <PlusCircle className="w-4.5 h-4.5 text-sky-600" />
            Append SQL Catalog Record
          </h4>

          {/* Catalog items selectors */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setItemType('flight')}
              className={`py-1.5 border rounded-lg text-xs font-bold transition-all cursor-pointer ${
                itemType === 'flight'
                  ? 'border-sky-600 bg-sky-50 text-sky-700 shadow-sm'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-500'
              }`}
            >
              Add Flight Row
            </button>
            <button
              onClick={() => setItemType('hotel')}
              className={`py-1.5 border rounded-lg text-xs font-bold transition-all cursor-pointer ${
                itemType === 'hotel'
                  ? 'border-sky-600 bg-sky-50 text-sky-700 shadow-sm'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-500'
              }`}
            >
              Add Hotel Row
            </button>
          </div>

          <form onSubmit={handleAddItem} className="space-y-3 pt-2">
            {itemType === 'flight' ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Airline</label>
                    <input
                      type="text"
                      required
                      placeholder="Air India"
                      value={flightAirline}
                      onChange={(e) => setFlightAirline(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-sky-500 bg-slate-50/20"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Flight Number</label>
                    <input
                      type="text"
                      required
                      placeholder="AI-902"
                      value={flightNo}
                      onChange={(e) => setFlightNo(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-sky-500 bg-slate-50/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">From City</label>
                    <select
                      value={flightFrom}
                      onChange={(e) => setFlightFrom(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-sky-500 bg-slate-50/20 appearance-none cursor-pointer"
                    >
                      <option value="Delhi">Delhi</option>
                      <option value="Mumbai">Mumbai</option>
                      <option value="Bengaluru">Bengaluru</option>
                      <option value="Hyderabad">Hyderabad</option>
                      <option value="Goa">Goa</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">To City</label>
                    <select
                      value={flightTo}
                      onChange={(e) => setFlightTo(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-sky-500 bg-slate-50/20 appearance-none cursor-pointer"
                    >
                      <option value="Mumbai">Mumbai</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Bengaluru">Bengaluru</option>
                      <option value="Hyderabad">Hyderabad</option>
                      <option value="Goa">Goa</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">DepartTime</label>
                    <input
                      type="text"
                      required
                      value={flightDepart}
                      onChange={(e) => setFlightDepart(e.target.value)}
                      className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-sky-500 bg-slate-50/20"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">ArriveTime</label>
                    <input
                      type="text"
                      required
                      value={flightArrive}
                      onChange={(e) => setFlightArrive(e.target.value)}
                      className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-sky-500 bg-slate-50/20"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">TicketPrice</label>
                    <input
                      type="number"
                      required
                      value={flightPrice}
                      onChange={(e) => setFlightPrice(parseInt(e.target.value) || 3000)}
                      className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-sky-500 bg-slate-50/20 font-mono"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Hotel Resort Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Grand Hyatt Orchid"
                    value={hotelName}
                    onChange={(e) => setHotelName(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-sky-500 bg-slate-50/20"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">City Location</label>
                  <select
                    value={hotelCity}
                    onChange={(e) => setHotelCity(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-sky-500 bg-slate-50/20 appearance-none cursor-pointer"
                  >
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Goa">Goa</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Resort Physical Address</label>
                  <input
                    type="text"
                    required
                    placeholder="Gachibowli High Road, Cyber City"
                    value={hotelAddr}
                    onChange={(e) => setHotelAddr(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-sky-500 bg-slate-50/20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Price / Night</label>
                    <input
                      type="number"
                      required
                      value={hotelPrice}
                      onChange={(e) => setHotelPrice(parseInt(e.target.value) || 2000)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:border-sky-500 bg-slate-50/20"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Rooms Capacity</label>
                    <input
                      type="number"
                      required
                      value={hotelRooms}
                      onChange={(e) => setHotelRooms(parseInt(e.target.value) || 10)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:border-sky-500 bg-slate-50/20"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-sky-600 hover:bg-sky-700 text-white py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-sky-100 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Transacting SQL...
                </>
              ) : (
                "INSERT INTO travel_catalog"
              )}
            </button>
          </form>
        </div>

        {/* Live SQL terminal wrapper console */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-950 text-emerald-400 font-mono rounded-3xl p-5 shadow-2xl relative">
          <div className="absolute top-4 right-4 bg-slate-800 text-[9px] font-extrabold px-2.5 py-1 rounded border border-slate-700 font-mono flex items-center gap-1">
            <Terminal className="w-3 h-3 text-emerald-500 animate-pulse" />
            CONSOLE OUT (0.0.0.0:3306)
          </div>

          <h4 className="text-white font-extrabold text-sm uppercase tracking-wide border-b border-slate-800 pb-2.5 flex items-center gap-1.5">
            Simulated MySQL Binary Audit Log
          </h4>

          <div className="h-[250px] overflow-y-auto mt-4 text-[10px] leading-relaxed space-y-1.5 pr-2 font-mono scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
            {logs.length === 0 ? (
              <p className="text-slate-500 italic">No incoming transaction triggers observed yet. Secure bookings or add inventory items to stream catalog operations.</p>
            ) : (
              logs.map((log, index) => (
                <div key={index} className="border-b border-slate-850/30 pb-1.5 font-mono">
                  <span className="text-slate-550 text-slate-500 mr-2">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                  <span className="text-sky-400 font-semibold font-mono">Simulated-MySQL-Local: </span>
                  <span className="text-emerald-350 text-white font-mono">{log.query}</span>
                  <span className="text-amber-500 ml-2 font-mono">({log.durationMs} ms)</span>
                </div>
              ))
            )}
            <div ref={consoleEndRef} />
          </div>
        </div>

      </div>

      {/* Catalog items list table with clickable cancel actions */}
      {metrics && metrics.recentBookings && (
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-3">
          <h4 className="font-extrabold text-sm text-slate-800 uppercase tracking-wide border-b border-slate-105 pb-3">
            Recent Securities Ledger Transactions (Confirmed PNRs)
          </h4>

          <div className="overflow-x-auto rounded-xl border border-slate-150">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-150 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-2.5 px-4 font-bold">PNR ID</th>
                  <th className="py-2.5 px-4 font-bold">Customer Email</th>
                  <th className="py-2.5 px-4 font-bold">Resource / Details</th>
                  <th className="py-2.5 px-4 font-bold col-span-2">Base Cost</th>
                  <th className="py-2.5 px-4 font-bold">Status</th>
                  <th className="py-2.5 px-4 font-bold text-right">Ledger Options</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                {metrics.recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-bold text-slate-800 font-mono">{b.id}</td>
                    <td className="py-3 px-4 leading-tight">{b.userEmail}</td>
                    <td className="py-3 px-4 leading-normal">{b.itemDetails.title} • {b.startDate}</td>
                    <td className="py-3 px-4 font-bold text-slate-800 font-mono">₹{b.totalAmount}</td>
                    <td className="py-3 px-4">
                      {b.status === 'confirmed' ? (
                        <span className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-[9px] px-1.5 py-0.5 rounded uppercase font-bold">Live</span>
                      ) : (
                        <span className="bg-slate-100 border border-slate-200 text-slate-400 text-[9px] px-1.5 py-0.5 rounded uppercase font-bold">Void</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {b.status === 'confirmed' ? (
                        <button
                          onClick={() => handleDeleteItem('booking_ledger_row', b.id)}
                          className="text-[10px] font-bold text-red-650 hover:text-red-700 cursor-pointer hover:underline flex items-center gap-0.5 justify-end"
                        >
                          <Trash className="w-3 h-3 text-red-500" />
                          Mark Cancelled
                        </button>
                      ) : (
                        <span className="text-[10px] italic text-slate-400 font-semibold uppercase leading-snug">Archived</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
