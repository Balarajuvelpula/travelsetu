/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TravelItem, User } from '../types';
import { CreditCard, ArrowLeft, Loader2, ShieldCheck, Landmark, Check } from 'lucide-react';

interface BookingCheckoutProps {
  currentUser: User;
  selectedItem: TravelItem;
  travelDate: string;
  travelersCount: number;
  onBack: () => void;
  onBookingSuccess: () => void;
}

export function BookingCheckout({ currentUser, selectedItem, travelDate, travelersCount, onBack, onBookingSuccess }: BookingCheckoutProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Passenger info states
  const [passengers, setPassengers] = useState(
    Array.from({ length: travelersCount }, () => ({ name: '', age: 25, gender: 'Male' }))
  );

  // Payment gateways states
  const [paymentMethod, setPaymentMethod] = useState<'Credit Card' | 'UPI' | 'NetBanking'>('Credit Card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  const checkInNights = 3; // Hardcoded default duration for hotel simulations

  const handlePassengerChange = (index: number, field: string, value: any) => {
    const updated = [...passengers];
    updated[index] = { ...updated[index], [field]: value };
    setPassengers(updated);
  };

  const calculateAmounts = () => {
    let basePrice = 0;
    if (selectedItem.type === 'hotel') {
      basePrice = selectedItem.pricePerNight * checkInNights * travelersCount;
    } else {
      basePrice = selectedItem.price * travelersCount;
    }
    const tax = Math.round(basePrice * 0.18); // 18% GST typical Indian travel tax
    const serviceFee = 150 * travelersCount;
    const total = basePrice + tax + serviceFee;

    return { basePrice, tax, serviceFee, total };
  };

  const { basePrice, tax, serviceFee, total } = calculateAmounts();

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Form validation
    const emptyPassenger = passengers.some(p => !p.name.trim());
    if (emptyPassenger) {
      setError("Please fill in the names of all passengers / guests.");
      setLoading(false);
      return;
    }

    // Prepare reservation payload details representation
    let itemTitle = "";
    let itemSubtitle = "";
    let departureTime = "";
    let arrivalTime = "";
    let duration = "";
    let additionalInfo = "";

    if (selectedItem.type === 'flight') {
      itemTitle = `${selectedItem.airline} (${selectedItem.flightNumber})`;
      itemSubtitle = `${selectedItem.fromCity} to ${selectedItem.toCity} | Class: ${selectedItem.classType}`;
      departureTime = selectedItem.departureTime;
      arrivalTime = selectedItem.arrivalTime;
      duration = selectedItem.duration;
      additionalInfo = selectedItem.stops === 0 ? "Non-stop Flight" : `${selectedItem.stops} Stop Flight`;
    } else if (selectedItem.type === 'train') {
      itemTitle = `${selectedItem.trainName} (#${selectedItem.trainNumber})`;
      itemSubtitle = `${selectedItem.fromCity} to ${selectedItem.toCity} | Class: ${selectedItem.classType}`;
      departureTime = selectedItem.departureTime;
      arrivalTime = selectedItem.arrivalTime;
      duration = selectedItem.duration;
      additionalInfo = `${selectedItem.frequency} timetable schedule`;
    } else if (selectedItem.type === 'bus') {
      itemTitle = selectedItem.operatorName;
      itemSubtitle = `${selectedItem.fromCity} to ${selectedItem.toCity} | Type: ${selectedItem.busType}`;
      departureTime = selectedItem.departureTime;
      arrivalTime = selectedItem.arrivalTime;
      duration = selectedItem.duration;
      additionalInfo = `Rated ${selectedItem.rating} ⭐ by commuters`;
    } else if (selectedItem.type === 'hotel') {
      itemTitle = selectedItem.name;
      itemSubtitle = `${selectedItem.city} | ${selectedItem.address}`;
      departureTime = "14:00 (Check-in)";
      arrivalTime = "12:00 (Check-out)";
      additionalInfo = `Amenities: ${selectedItem.amenities.slice(0, 3).join(', ')}`;
    }

    const payload = {
      userId: currentUser.id,
      userEmail: currentUser.email,
      userName: currentUser.name,
      itemType: selectedItem.type,
      itemId: selectedItem.id,
      itemDetails: {
        title: itemTitle,
        subtitle: itemSubtitle,
        from: selectedItem.type === 'hotel' ? selectedItem.city : (selectedItem as any).fromCity,
        to: selectedItem.type === 'hotel' ? selectedItem.city : (selectedItem as any).toCity,
        departureTime,
        arrivalTime,
        duration,
        additionalInfo
      },
      passengers,
      startDate: travelDate,
      endDate: selectedItem.type === 'hotel' ? new Date(new Date(travelDate).getTime() + (checkInNights * 24 * 60 * 60 * 1000)).toISOString().slice(0, 10) : undefined,
      totalAmount: total,
      paymentMethod,
      cardDetails: paymentMethod === 'Credit Card' ? {
        cardBrand: cardNumber.startsWith('5') ? 'Mastercard' : 'Visa',
        cardNumber,
        cardHolder
      } : paymentMethod === 'NetBanking' ? {
        selectedBank
      } : {
        upiId
      }
    };

    try {
      const response = await fetch('/api/bookings/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to process checkout transaction');

      onBookingSuccess();
    } catch (err: any) {
      setError(err.message || 'Payment processing error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Back button link */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 hover:text-sky-600 transition-all font-semibold text-sm cursor-pointer"
        type="button"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Search Results
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left column: Passenger form & Payment */}
        <div className="lg:col-span-8 space-y-6">
          <form onSubmit={handleCheckoutSubmit} className="space-y-6">
            
            {/* Passenger Info Card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
              <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
                <span className="bg-sky-600 text-white w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold">1</span>
                Traveler details ({travelersCount} Passenger{travelersCount > 1 ? 's' : ''})
              </h3>

              {error && (
                <div className="bg-red-50 border border-red-100 rounded-lg p-3 text-xs text-red-600 font-semibold mb-2">
                  {error}
                </div>
              )}

              {passengers.map((passenger, index) => (
                <div key={index} className="p-4 bg-slate-50/50 rounded-xl border border-slate-150 space-y-3">
                  <h4 className="text-xs font-bold text-sky-700 uppercase tracking-widest font-mono">
                    Passenger #{index + 1}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-6">
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="John Doe"
                        value={passenger.name}
                        onChange={(e) => handlePassengerChange(index, 'name', e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:border-sky-500 bg-white"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">Age</label>
                      <input
                        type="number"
                        required
                        min="1"
                        max="120"
                        value={passenger.age}
                        onChange={(e) => handlePassengerChange(index, 'age', parseInt(e.target.value) || 25)}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:border-sky-500 bg-white"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">Gender</label>
                      <select
                        value={passenger.gender}
                        onChange={(e) => handlePassengerChange(index, 'gender', e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:border-sky-500 bg-white appearance-none cursor-pointer"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Simulated Payment Gateway Selection */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
              <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
                <span className="bg-sky-600 text-white w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold">2</span>
                Secure payment checkout
              </h3>

              {/* Method choice pills */}
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Credit Card')}
                  className={`py-3 px-4 border rounded-xl font-bold text-xs flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                    paymentMethod === 'Credit Card'
                      ? 'border-sky-600 bg-sky-50/25 text-sky-700 shadow-sm'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  <CreditCard className="w-5 h-5 text-sky-600" />
                  Credit/Debit Card
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('UPI')}
                  className={`py-3 px-4 border rounded-xl font-bold text-xs flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                    paymentMethod === 'UPI'
                      ? 'border-sky-600 bg-sky-50/25 text-sky-700 shadow-sm'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  <span className="text-[10px] bg-slate-100 text-slate-700 font-extrabold px-1.5 py-0.5 rounded font-mono">BHIM</span>
                  UPI / GPay / PhonePe
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('NetBanking')}
                  className={`py-3 px-4 border rounded-xl font-bold text-xs flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                    paymentMethod === 'NetBanking'
                      ? 'border-sky-600 bg-sky-50/25 text-sky-700 shadow-sm'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  <Landmark className="w-5 h-5 text-sky-650" />
                  Net Banking
                </button>
              </div>

              {/* Form details blocks based on select */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-150 mt-4">
                {paymentMethod === 'Credit Card' && (
                  <div className="space-y-3">
                    <p className="text-[11px] font-semibold text-slate-400 italic mb-2">Simulated Secure credit transaction fields. (No real charges will incur)</p>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Card Holder Name</label>
                      <input
                        type="text"
                        required={paymentMethod === 'Credit Card'}
                        placeholder="Balaraju Velpula"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-sky-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Card Number</label>
                      <input
                        type="text"
                        required={paymentMethod === 'Credit Card'}
                        placeholder="4111 2222 3333 4444"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value.replace(/\s?/g, ''))}
                        maxLength={16}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:border-sky-500 bg-white"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Expiry Date</label>
                        <input
                          type="text"
                          required={paymentMethod === 'Credit Card'}
                          placeholder="MM/YY"
                          value={expiry}
                          onChange={(e) => setExpiry(e.target.value)}
                          maxLength={5}
                          className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-sky-500 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">CVV / CVC</label>
                        <input
                          type="password"
                          required={paymentMethod === 'Credit Card'}
                          placeholder="•••"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                          maxLength={3}
                          className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:border-sky-500 bg-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'UPI' && (
                  <div className="space-y-3">
                    <p className="text-[11px] font-semibold text-slate-400 italic mb-2">Simulated UPI integration protocol. Confirm address details below.</p>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Virtual Payment Address (VPA) / UPI ID</label>
                      <input
                        type="text"
                        required={paymentMethod === 'UPI'}
                        placeholder="balaraju@upi"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-sky-500 bg-white font-semibold font-mono"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'NetBanking' && (
                  <div className="space-y-3">
                    <p className="text-[11px] font-semibold text-slate-400 italic mb-2">Select from partnered direct NetBanking list.</p>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Select Bank</label>
                      <select
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-sky-500 bg-white font-semibold appearance-none cursor-pointer"
                      >
                        <option value="SBI Network">State Bank of India</option>
                        <option value="HDFC Bank">HDFC Bank Limited</option>
                        <option value="ICICI Netgate">ICICI Bank</option>
                        <option value="Axis direct">Axis Bank</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Secure banner */}
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-[11px] font-bold text-emerald-800">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Your connection is encrypted with industry standard AES keying. TravelSetu supports direct mock payments cleanly.</span>
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-sky-600 hover:bg-sky-700 text-white font-extrabold py-3 rounded-xl text-sm transition-all shadow-md shadow-sky-150 hover:shadow-lg hover:shadow-sky-200 flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing Payment against gateway...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  Confirm and Pay ₹{total}
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right column: Invoice Summary */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
            <h4 className="text-slate-800 font-extrabold text-sm uppercase tracking-wide border-b border-slate-100 pb-2">
              Reservation Summary
            </h4>

            {/* Selected item spec summary */}
            <div className="space-y-1">
              <span className="text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-widest bg-sky-50 text-sky-700 border border-sky-100">
                {selectedItem.type}
              </span>
              <h5 className="font-extrabold text-slate-800 text-sm mt-1">
                {selectedItem.type === 'hotel' ? selectedItem.name : (selectedItem as any).airline || (selectedItem as any).trainName || (selectedItem as any).operatorName}
              </h5>
              <p className="text-xs text-slate-500 font-semibold italic">
                {selectedItem.type === 'hotel' ? selectedItem.address : `From: ${(selectedItem as any).fromCity} ➔ To: ${(selectedItem as any).toCity}`}
              </p>
            </div>

            {/* Detail schedule */}
            <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-150 text-xs text-slate-600 font-semibold space-y-2">
              <div className="flex justify-between">
                <span>Date:</span>
                <span className="text-slate-800">{travelDate}</span>
              </div>
              {selectedItem.type === 'hotel' ? (
                <>
                  <div className="flex justify-between">
                    <span>Nights:</span>
                    <span className="text-slate-800">{checkInNights} Nights</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Rooms:</span>
                    <span className="text-slate-800">{travelersCount} Room{travelersCount > 1 ? 's' : ''}</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span>Class Type:</span>
                    <span className="text-slate-800">{(selectedItem as any).classType || 'Standard'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Passengers:</span>
                    <span className="text-slate-800">{travelersCount} seat{travelersCount > 1 ? 's' : ''}</span>
                  </div>
                </>
              )}
            </div>

            {/* Pricing math breakdown */}
            <h4 className="text-slate-800 font-extrabold text-sm uppercase tracking-wide border-b border-slate-100 pt-2 pb-2">
              Price Breakdown
            </h4>
            
            <div className="text-xs text-slate-600 font-semibold space-y-2">
              <div className="flex justify-between">
                <span>Base Fare:</span>
                <span className="font-mono text-slate-800">₹{basePrice}</span>
              </div>
              <div className="flex justify-between">
                <span>Service Fee:</span>
                <span className="font-mono text-slate-800">₹{serviceFee}</span>
              </div>
              <div className="flex justify-between">
                <span>GST Tax (18%):</span>
                <span className="font-mono text-slate-800">₹{tax}</span>
              </div>
              <hr className="border-slate-100" />
              <div className="flex justify-between text-sm font-extrabold text-slate-800 pt-1">
                <span>Grand Total:</span>
                <span className="font-mono text-sky-850">₹{total}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
