/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Booking, User } from '../types';
import { Ticket, Calendar, ShieldX, CheckCircle2, ShoppingBag, Landmark, XCircle, Loader2 } from 'lucide-react';

interface BookingHistoryViewProps {
  currentUser: User;
}

export function BookingHistoryView({ currentUser }: BookingHistoryViewProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Selected booking state to show ticket mockup detail popup
  const [selectedBookingForPass, setSelectedBookingForPass] = useState<Booking | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    fetchBookings();
  }, [currentUser]);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/bookings?userId=${currentUser.id}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to retrieve booking list');
      setBookings(data.bookings || []);
    } catch (err: any) {
      setError(err.message || 'Error occurred retrieving bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!window.confirm("Are you sure you want to cancel this booking reservation? Seat allocations will be returned back to current inventory databases.")) {
      return;
    }

    setCancellingId(bookingId);
    setError(null);

    try {
      const response = await fetch('/api/bookings/cancel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ bookingId })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to cancel booking reservation');

      // Update local state to reflect cancellation action
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'cancelled' as const } : b));
      if (selectedBookingForPass?.id === bookingId) {
        setSelectedBookingForPass(prev => prev ? { ...prev, status: 'cancelled' as const } : null);
      }
    } catch (err: any) {
      setError(err.message || 'Cancellation error');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
        <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-sky-600" />
          My Booking History
        </h3>
        <button
          onClick={fetchBookings}
          className="text-xs font-bold text-sky-600 hover:text-sky-700 bg-sky-50 py-1.5 px-3 rounded-lg transition-all cursor-pointer"
        >
          Check Updates
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-xs font-semibold text-red-600">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
          <Loader2 className="w-8 h-8 text-sky-600 animate-spin" />
          <p className="text-slate-500 text-sm font-medium">Retrieving booking logs from db files...</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100 shadow-sm px-6">
          <Ticket className="w-12 h-12 stroke-[1.2] text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 text-base font-semibold">No travel tickets found on record</p>
          <p className="text-slate-400 text-xs mt-1">
            Once you perform Flight, Train, Bus, or Hotel checkouts, they will list here instantly.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          
          {/* Timeline List */}
          <div className="md:col-span-7 space-y-4">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                onClick={() => setSelectedBookingForPass(booking)}
                className={`p-5 bg-white rounded-2xl border transition-all cursor-pointer shadow-sm relative ${
                  selectedBookingForPass?.id === booking.id
                    ? 'border-sky-500 ring-2 ring-sky-50'
                    : 'border-slate-150 hover:border-slate-300'
                }`}
              >
                {/* Cancelled watermark */}
                {booking.status === 'cancelled' && (
                  <div className="absolute top-4 right-4 bg-red-100 text-red-700 font-extrabold text-[10px] px-2 py-0.5 rounded uppercase tracking-wider">
                    Cancelled
                  </div>
                )}
                {booking.status === 'confirmed' && (
                  <div className="absolute top-4 right-4 bg-emerald-100 text-emerald-800 font-extrabold text-[10px] px-2 py-0.5 rounded uppercase tracking-wider">
                    Confirmed
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex gap-2 items-center">
                    <span className="text-[10px] bg-slate-100 text-slate-600 font-extrabold py-0.5 px-2 rounded uppercase tracking-widest font-mono">
                      {booking.itemType}
                    </span>
                    <span className="text-[11px] text-slate-400 font-semibold font-mono">ID: {booking.id}</span>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-slate-800 text-base tracking-tight leading-snug">
                      {booking.itemDetails.title}
                    </h4>
                    <p className="text-slate-500 text-xs font-semibold mt-0.5">
                      {booking.itemDetails.subtitle}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-500 pt-1">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Depart: {booking.startDate}</span>
                    </div>
                    {booking.endDate && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Return: {booking.endDate}</span>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-xs">
                    <div>
                      <span className="text-slate-400 font-semibold">Total Paid</span>
                      <p className="font-extrabold text-slate-800 text-sm">₹{booking.totalAmount}</p>
                    </div>
                    <span className="text-sky-600 font-bold hover:underline">
                      View Boarding Pass ➔
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Booking pass detail column */}
          <div className="md:col-span-5">
            {selectedBookingForPass ? (
              <div className="sticky top-6 bg-slate-100 rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
                
                {/* BOARDING PASS BOARD */}
                <div className="bg-white rounded-2xl border border-slate-300 relative overflow-hidden shadow-md">
                  {/* Tearoff circles */}
                  <div className="absolute top-[138px] left-[-12px] w-6 h-6 bg-slate-100 rounded-full border-r border-slate-200"></div>
                  <div className="absolute top-[138px] right-[-12px] w-6 h-6 bg-slate-100 rounded-full border-l border-slate-200"></div>

                  <div className="bg-sky-650 text-white px-5 py-4 text-center border-b border-sky-700/50 relative">
                    <span className="text-[10px] text-sky-200 tracking-widest font-extrabold uppercase font-mono">TRAVELSETU DEPARTURE SERVICE</span>
                    <h4 className="font-extrabold text-base tracking-wide mt-1">OFFICIAL BOARDING CONCESSION</h4>
                  </div>

                  <div className="p-5 space-y-4">
                    {/* From to airports */}
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold leading-tight">ORIGIN CITY</span>
                        <span className="text-slate-800 text-base font-extrabold tracking-wide uppercase">{selectedBookingForPass.itemDetails.from}</span>
                      </div>
                      <div className="text-sky-500 font-bold border border-sky-100 px-2 py-0.5 rounded text-xs tracking-widest bg-sky-50 font-mono">
                        SETU
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block font-bold leading-tight">DESTINATION</span>
                        <span className="text-slate-800 text-base font-extrabold tracking-wide uppercase">{selectedBookingForPass.itemDetails.to}</span>
                      </div>
                    </div>

                    {/* Meta numbers */}
                    <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-600 border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold">PNR NUMBER</span>
                        <span className="font-mono text-slate-800 font-bold text-sm tracking-wide">SETU{selectedBookingForPass.id.toUpperCase().slice(-5)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold">DEPARTURE ON</span>
                        <span className="text-slate-800">{selectedBookingForPass.startDate}</span>
                      </div>
                    </div>

                    {/* Passenger loop */}
                    <div className="text-xs">
                      <span className="text-[10px] text-slate-400 block font-bold mb-1.5">PASSENGER MANIFEST</span>
                      <div className="space-y-1.5">
                        {selectedBookingForPass.passengers.map((p, ix) => (
                          <div key={ix} className="flex justify-between items-center p-2 bg-slate-50 border border-slate-150 rounded-lg">
                            <div>
                              <p className="font-bold text-slate-800">{p.name}</p>
                              <p className="text-[10px] text-slate-400">{p.gender} • Age {p.age}</p>
                            </div>
                            <span className="font-mono bg-sky-100 text-sky-800 font-black px-1.5 py-0.5 rounded text-[9px]">
                              {selectedBookingForPass.itemType === 'hotel' ? `R${ix + 101}` : `Seat ${ix + 4}B`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Barcode representation */}
                    <div className="pt-4 flex flex-col items-center justify-center border-t border-slate-150 border-dashed mt-4 space-y-1">
                      <div className="w-full h-10 bg-slate-100/50 border border-slate-200 flex space-x-1.5 px-3 items-center justify-center rounded">
                        <span className="flex-1 bg-slate-800 h-8 self-center w-0.5"></span>
                        <span className="flex-[0.5] bg-slate-805 h-8 self-center w-0.5"></span>
                        <span className="flex-[2] bg-slate-800 h-8 self-center w-0.5"></span>
                        <span className="flex-1 bg-slate-800 h-8 self-center w-0.5"></span>
                        <span className="flex-[1.5] bg-slate-800 h-8 self-center w-0.5"></span>
                        <span className="flex-[0.5] bg-slate-800 h-8 self-center w-0.5"></span>
                        <span className="flex-[2] bg-slate-800 h-8 self-center w-0.5"></span>
                      </div>
                      <span className="font-mono text-[9px] text-slate-400 tracking-widest font-black uppercase">
                        TRANSACTION:{selectedBookingForPass.paymentDetails?.transactionId || 'MOCK'}
                      </span>
                    </div>

                  </div>
                </div>

                {/* Cancel trigger */}
                {selectedBookingForPass.status === 'confirmed' ? (
                  <button
                    onClick={() => handleCancelBooking(selectedBookingForPass.id)}
                    disabled={cancellingId !== null}
                    className="w-full bg-red-50 border border-red-200 text-red-650 hover:bg-red-100/50 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    type="button"
                  >
                    {cancellingId === selectedBookingForPass.id ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Refunding reservation...
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 shrink-0 text-red-500" />
                        Cancel Reservation &amp; Instant Refund
                      </>
                    )}
                  </button>
                ) : (
                  <div className="p-3 bg-slate-100 rounded-xl border border-slate-200 text-center text-xs font-semibold text-slate-500 flex items-center justify-center gap-1.5">
                    <ShieldX className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Refund transaction processed. Seats fully released back.</span>
                  </div>
                )}

              </div>
            ) : (
              <div className="bg-white rounded-3xl p-6 border border-slate-200 border-dashed text-center text-slate-400 font-semibold py-24">
                <Ticket className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <span>Select any ticket booking from the summary logs to display boarding passes immediately.</span>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
