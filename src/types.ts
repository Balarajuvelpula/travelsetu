/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// TravelSetu Unified TypeScript Types

export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  city?: string;
  createdAt: string;
}

export type TravelType = 'flight' | 'train' | 'bus' | 'hotel';

export interface Flight {
  id: string;
  type: 'flight';
  airline: string;
  flightNumber: string;
  fromCity: string;
  toCity: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number;
  availableSeats: number;
  classType: 'Economy' | 'Business' | 'First';
  stops: number;
}

export interface Train {
  id: string;
  type: 'train';
  trainName: string;
  trainNumber: string;
  fromCity: string;
  toCity: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number;
  availableSeats: number;
  classType: 'SL' | '3A' | '2A' | '1A';
  frequency: string;
}

export interface Bus {
  id: string;
  type: 'bus';
  operatorName: string;
  busType: 'AC Seater' | 'AC Sleeper' | 'Non-AC' | 'Luxury Volvo';
  fromCity: string;
  toCity: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number;
  availableSeats: number;
  rating: number;
}

export interface Hotel {
  id: string;
  type: 'hotel';
  name: string;
  city: string;
  address: string;
  pricePerNight: number;
  rating: number;
  availableRooms: number;
  amenities: string[];
  description: string;
  image: string;
}

export type TravelItem = Flight | Train | Bus | Hotel;

export interface Booking {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  itemType: TravelType;
  itemId: string;
  itemDetails: {
    title: string;       // Airline name, train name, bus operator, hotel name etc.
    subtitle: string;    // Flight no, train no, bus type, hotel address
    from: string;
    to: string;
    departureTime: string;
    arrivalTime?: string;
    duration?: string;
    additionalInfo?: string;
  };
  passengers: {
    name: string;
    age: number;
    gender: string;
    seatOrRoomNo?: string;
  }[];
  startDate: string;
  endDate?: string;
  totalAmount: number;
  paymentMethod: string;
  paymentDetails?: {
    cardBrand: string;
    last4: string;
    transactionId: string;
  };
  status: 'confirmed' | 'cancelled';
  createdAt: string;
}

export interface AdminStats {
  totalRevenue: number;
  totalBookings: number;
  activeUsersCount: number;
  inventoryCount: {
    flights: number;
    trains: number;
    buses: number;
    hotels: number;
  };
  recentBookings: Booking[];
}

export interface SearchQuery {
  type: TravelType;
  fromCity: string;
  toCity: string;
  date: string;
  returnDate?: string;
  travelers: number;
  classType?: string;
}
