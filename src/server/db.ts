/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { User, Flight, Train, Bus, Hotel, Booking, TravelType, SearchQuery, AdminStats } from '../types';

const DB_FILE = path.join(process.cwd(), 'database.json');

interface DatabaseSchema {
  users: User[];
  passwords: Record<string, string>; // userId -> password (stored plain for ease of preview, since no bcrypt is needed for this sandboxed offline demo)
  flights: Flight[];
  trains: Train[];
  buses: Bus[];
  hotels: Hotel[];
  bookings: Booking[];
  sqlLogs: { timestamp: string; query: string; durationMs: number }[];
}

const initialDatabase: DatabaseSchema = {
  users: [
    {
      id: "usr_1",
      name: "Balaraju",
      email: "balarajuvelpula3@gmail.com",
      role: "admin",
      phone: "+91 9876543210",
      city: "Hyderabad",
      createdAt: "2026-06-01T12:00:00Z"
    },
    {
      id: "usr_2",
      name: "Rohan Patel",
      email: "user@travelsetu.com",
      role: "user",
      phone: "+91 9999888877",
      city: "Mumbai",
      createdAt: "2026-06-02T10:00:00Z"
    }
  ],
  passwords: {
    "usr_1": "admin123",
    "usr_2": "user123"
  },
  flights: [
    { id: "fl_1", type: "flight", airline: "Air India", flightNumber: "AI-101", fromCity: "Delhi", toCity: "Mumbai", departureTime: "06:00", arrivalTime: "08:15", duration: "2h 15m", price: 5400, availableSeats: 45, classType: "Economy", stops: 0 },
    { id: "fl_2", type: "flight", airline: "IndiGo", flightNumber: "6E-512", fromCity: "Delhi", toCity: "Mumbai", departureTime: "08:45", arrivalTime: "11:00", duration: "2h 15m", price: 4200, availableSeats: 58, classType: "Economy", stops: 0 },
    { id: "fl_3", type: "flight", airline: "Vistara", flightNumber: "UK-985", fromCity: "Delhi", toCity: "Mumbai", departureTime: "17:30", arrivalTime: "19:50", duration: "2h 20m", price: 8900, availableSeats: 12, classType: "Business", stops: 0 },
    { id: "fl_4", type: "flight", airline: "SpicJet", flightNumber: "SG-234", fromCity: "Bengaluru", toCity: "Delhi", departureTime: "14:10", arrivalTime: "16:55", duration: "2h 45m", price: 5100, availableSeats: 32, classType: "Economy", stops: 1 },
    { id: "fl_5", type: "flight", airline: "IndiGo", flightNumber: "6E-881", fromCity: "Mumbai", toCity: "Goa", departureTime: "11:15", arrivalTime: "12:30", duration: "1h 15m", price: 3100, availableSeats: 8, classType: "Economy", stops: 0 },
    { id: "fl_6", type: "flight", airline: "Air India", flightNumber: "AI-404", fromCity: "Hyderabad", toCity: "Bengaluru", departureTime: "21:00", arrivalTime: "22:15", duration: "1h 15m", price: 3800, availableSeats: 24, classType: "Economy", stops: 0 }
  ],
  trains: [
    { id: "tr_1", type: "train", trainName: "Rajdhani Express", trainNumber: "12951", fromCity: "Mumbai", toCity: "Delhi", departureTime: "17:00", arrivalTime: "08:30", duration: "15h 30m", price: 2950, availableSeats: 120, classType: "3A", frequency: "Daily" },
    { id: "tr_2", type: "train", trainName: "Shatabdi Express", trainNumber: "12002", fromCity: "Delhi", toCity: "Jaipur", departureTime: "06:10", arrivalTime: "10:40", duration: "4h 30m", price: 1100, availableSeats: 84, classType: "SL", frequency: "Daily" },
    { id: "tr_3", type: "train", trainName: "Duronto Express", trainNumber: "12260", fromCity: "Kolkata", toCity: "Delhi", departureTime: "16:15", arrivalTime: "10:30", duration: "18h 15m", price: 3150, availableSeats: 48, classType: "2A", frequency: "Tue, Thu, Fri" },
    { id: "tr_4", type: "train", trainName: "Gatimaan Express", trainNumber: "12050", fromCity: "Delhi", toCity: "Agra", departureTime: "08:10", arrivalTime: "09:50", duration: "1h 40m", price: 850, availableSeats: 160, classType: "1A", frequency: "Except Fri" }
  ],
  buses: [
    { id: "bs_1", type: "bus", operatorName: "Zingbus", busType: "AC Sleeper", fromCity: "Delhi", toCity: "Jaipur", departureTime: "22:30", arrivalTime: "04:45", duration: "6h 15m", price: 650, availableSeats: 18, rating: 4.3 },
    { id: "bs_2", type: "bus", operatorName: "VRL Travels", busType: "Luxury Volvo", fromCity: "Bengaluru", toCity: "Goa", departureTime: "19:00", arrivalTime: "07:30", duration: "12h 30m", price: 1450, availableSeats: 26, rating: 4.1 },
    { id: "bs_3", type: "bus", operatorName: "IntrCity SmartBus", busType: "AC Seater", fromCity: "Mumbai", toCity: "Pune", departureTime: "08:30", arrivalTime: "11:45", duration: "3h 15m", price: 380, availableSeats: 35, rating: 4.6 },
    { id: "bs_4", type: "bus", operatorName: "SRS Travels", busType: "AC Sleeper", fromCity: "Hyderabad", toCity: "Bengaluru", departureTime: "22:00", arrivalTime: "06:00", duration: "8h 00m", price: 950, availableSeats: 12, rating: 4.2 }
  ],
  hotels: [
    { id: "ht_1", type: "hotel", name: "Taj Mahal Palace", city: "Mumbai", address: "Apollo Bandar, Colaba, Mumbai, Maharashtra 400001", pricePerNight: 18500, rating: 4.9, availableRooms: 15, amenities: ["WiFi", "Pool", "Spa", "Gym", "Ocean View", "Bar"], description: "The iconic flagship hotel of Taj Group, offering unrivaled views of the Arabian Sea and the Gateway of India.", image: "mumbai_taj" },
    { id: "ht_2", type: "hotel", name: "The Leela Palace", city: "Delhi", address: "Diplomatic Enclave, Chanakyapuri, New Delhi 110023", pricePerNight: 15000, rating: 4.8, availableRooms: 10, amenities: ["WiFi", "Rooftop Pool", "Luxury Spa", "24/7 Dining"], description: "Superb luxury in the heart of Chanakyapuri, showcasing traditional Indian artistry balanced with modern amenities.", image: "delhi_leela" },
    { id: "ht_3", type: "hotel", name: "Marriott Resort & Spa", city: "Goa", address: "Miramar, Panaji, Goa 403001", pricePerNight: 9500, rating: 4.5, availableRooms: 22, amenities: ["WiFi", "Pool", "Beach Access", "Casino", "Kids Club"], description: "An oceanfront destination located at the edge of the Miramar Beach, ideal for a memorable coastal retreat.", image: "goa_marriott" },
    { id: "ht_4", type: "hotel", name: "Radisson Blu Plaza", city: "Hyderabad", address: "Road No 6, Banjara Hills, Hyderabad 500034", pricePerNight: 6200, rating: 4.4, availableRooms: 30, amenities: ["WiFi", "Pool", "Airport Shuttle", "Lounge"], description: "Premium modern business-leisure hotel positioned cleanly in the vibrant upscale district of Banjara Hills.", image: "hyd_radisson" }
  ],
  bookings: [
    {
      id: "bkg_1",
      userId: "usr_2",
      userEmail: "user@travelsetu.com",
      userName: "Rohan Patel",
      itemType: "flight",
      itemId: "fl_1",
      itemDetails: {
        title: "Air India (AI-101)",
        subtitle: "Delhi to Mumbai | Class: Economy",
        from: "Delhi",
        to: "Mumbai",
        departureTime: "06:00",
        arrivalTime: "08:15",
        duration: "2h 15m",
        additionalInfo: "No luggage fee. Flight AI-101."
      },
      passengers: [
        { name: "Rohan Patel", age: 28, gender: "Male", seatOrRoomNo: "12C" }
      ],
      startDate: "2026-06-15",
      totalAmount: 5400,
      paymentMethod: "Credit Card",
      paymentDetails: {
        cardBrand: "Visa",
        last4: "4242",
        transactionId: "TXN-7719283-TRV"
      },
      status: "confirmed",
      createdAt: "2026-06-02T11:20:00Z"
    },
    {
      id: "bkg_2",
      userId: "usr_2",
      userEmail: "user@travelsetu.com",
      userName: "Rohan Patel",
      itemType: "hotel",
      itemId: "ht_3",
      itemDetails: {
        title: "Marriott Resort & Spa",
        subtitle: "Goa, Miramar Beach",
        from: "Goa",
        to: "Goa",
        departureTime: "14:00 (Check-in)",
        arrivalTime: "12:00 (Check-out)",
        additionalInfo: "Includes breakfast & complimentary WiFi"
      },
      passengers: [
        { name: "Rohan Patel", age: 28, gender: "Male", seatOrRoomNo: "Room 304" }
      ],
      startDate: "2026-06-20",
      endDate: "2026-06-23",
      totalAmount: 28500, // 3 nights * 9500
      paymentMethod: "UPI",
      paymentDetails: {
        cardBrand: "UPI / GooglePay",
        last4: "SETU",
        transactionId: "TXN-1019281-TRV"
      },
      status: "confirmed",
      createdAt: "2026-06-02T11:45:00Z"
    }
  ],
  sqlLogs: [
    { timestamp: "2026-06-02T11:20:00Z", query: "INSERT INTO bookings (id, userId, itemType, itemId, totalAmount, payment_status, status) VALUES ('bkg_1', 'usr_2', 'flight', 'fl_1', 5400, 'PAID', 'confirmed')", durationMs: 14.2 },
    { timestamp: "2026-06-02T11:45:00Z", query: "INSERT INTO bookings (id, userId, itemType, itemId, totalAmount, payment_status, status) VALUES ('bkg_2', 'usr_2', 'hotel', 'ht_3', 28500, 'PAID', 'confirmed')", durationMs: 16.1 }
  ]
};

class DBManager {
  private cache: DatabaseSchema | null = null;

  private read(): DatabaseSchema {
    if (this.cache) return this.cache;
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.cache = JSON.parse(raw);
        return this.cache!;
      }
    } catch (err) {
      console.error("Error reading database.json, rebuilding default data", err);
    }
    this.write(initialDatabase);
    return initialDatabase;
  }

  private write(data: DatabaseSchema) {
    this.cache = data;
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.error("Error writing to database.json", err);
    }
  }

  private logSQL(query: string) {
    const data = this.read();
    const durationMs = parseFloat((Math.random() * 15 + 2).toFixed(1));
    const log = {
      timestamp: new Date().toISOString(),
      query,
      durationMs
    };
    data.sqlLogs.unshift(log);
    // limit logs to 500 records
    if (data.sqlLogs.length > 500) {
      data.sqlLogs = data.sqlLogs.slice(0, 500);
    }
    this.write(data);
    console.log(`[MySQL SIMULATED] ${query} (${durationMs}ms)`);
  }

  getSQLLogs() {
    return this.read().sqlLogs;
  }

  // --- USERS SECTION (Authentication & CRUD) ---
  findUserByEmail(email: string): User | null {
    const formattedEmail = email.trim().toLowerCase();
    this.logSQL(`SELECT * FROM users WHERE LOWER(email) = '${formattedEmail}' LIMIT 1`);
    const data = this.read();
    const found = data.users.find(u => u.email.toLowerCase() === formattedEmail);
    return found || null;
  }

  validateUserPassword(userId: string, passwordAttempt: string): boolean {
    this.logSQL(`SELECT password_hash FROM user_credentials WHERE user_id = '${userId}'`);
    const data = this.read();
    return data.passwords[userId] === passwordAttempt;
  }

  registerUser(name: string, email: string, passwordAttempt: string, phone?: string, city?: string): User {
    const data = this.read();
    const id = `usr_${Date.now()}`;
    const newUser: User = {
      id,
      name,
      email: email.trim().toLowerCase(),
      role: email.trim().toLowerCase() === 'balarajuvelpula3@gmail.com' ? 'admin' : 'user',
      phone,
      city,
      createdAt: new Date().toISOString()
    };

    data.users.push(newUser);
    data.passwords[id] = passwordAttempt;
    
    this.logSQL(`INSERT INTO users (id, name, email, role, phone, city, createdAt) VALUES ('${id}', '${name}', '${newUser.email}', '${newUser.role}', '${phone || ''}', '${city || ''}', NOW())`);
    this.logSQL(`INSERT INTO user_credentials (user_id, password_hash) VALUES ('${id}', SHA2('${passwordAttempt}', 256))`);
    
    this.write(data);
    return newUser;
  }

  updateProfile(userId: string, updates: Partial<User>): User {
    const data = this.read();
    const index = data.users.findIndex(u => u.id === userId);
    if (index === -1) throw new Error("User not found");

    const updatedUser = { ...data.users[index], ...updates };
    data.users[index] = updatedUser;

    const setClauses = Object.entries(updates)
      .map(([k, v]) => `${k} = '${v}'`)
      .join(', ');
    this.logSQL(`UPDATE users SET ${setClauses} WHERE id = '${userId}'`);

    this.write(data);
    return updatedUser;
  }

  // --- SEARCH SECTION (Flights, Trains, Buses, Hotels) ---
  searchFlights(from: string, to: string, classType?: string): Flight[] {
    const query = `SELECT * FROM flights WHERE departure_city LIKE '%${from}%' AND destination_city LIKE '%${to}%'${classType ? ` AND class_type = '${classType}'` : ''}`;
    this.logSQL(query);

    const data = this.read();
    return data.flights.filter(f => 
      f.fromCity.toLowerCase().includes(from.toLowerCase()) && 
      f.toCity.toLowerCase().includes(to.toLowerCase())
    );
  }

  searchTrains(from: string, to: string): Train[] {
    const query = `SELECT * FROM trains WHERE from_city LIKE '%${from}%' AND to_city LIKE '%${to}%'`;
    this.logSQL(query);

    const data = this.read();
    return data.trains.filter(t => 
      t.fromCity.toLowerCase().includes(from.toLowerCase()) && 
      t.toCity.toLowerCase().includes(to.toLowerCase())
    );
  }

  searchBuses(from: string, to: string): Bus[] {
    const query = `SELECT * FROM buses WHERE from_city LIKE '%${from}%' AND to_city LIKE '%${to}%'`;
    this.logSQL(query);

    const data = this.read();
    return data.buses.filter(b => 
      b.fromCity.toLowerCase().includes(from.toLowerCase()) && 
      b.toCity.toLowerCase().includes(to.toLowerCase())
    );
  }

  searchHotels(city: string): Hotel[] {
    const query = `SELECT * FROM hotels WHERE city LIKE '%${city}%'`;
    this.logSQL(query);

    const data = this.read();
    return data.hotels.filter(h => 
      h.city.toLowerCase().includes(city.toLowerCase())
    );
  }

  // --- BOOKING SECTION (Online Checkout & Details) ---
  createBooking(bookingData: Omit<Booking, 'id' | 'createdAt' | 'status'>): Booking {
    const data = this.read();
    const id = `bkg_${Date.now()}`;
    const newBooking: Booking = {
      ...bookingData,
      id,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };

    // Decrement inventory seat count as simulated relation action
    if (newBooking.itemType === 'flight') {
      const fl = data.flights.find(f => f.id === newBooking.itemId);
      if (fl && fl.availableSeats > 0) {
        fl.availableSeats -= newBooking.passengers.length;
        this.logSQL(`UPDATE flights SET available_seats = available_seats - ${newBooking.passengers.length} WHERE id = '${newBooking.itemId}'`);
      }
    } else if (newBooking.itemType === 'train') {
      const tr = data.trains.find(t => t.id === newBooking.itemId);
      if (tr && tr.availableSeats > 0) {
        tr.availableSeats -= newBooking.passengers.length;
        this.logSQL(`UPDATE trains SET available_seats = available_seats - ${newBooking.passengers.length} WHERE id = '${newBooking.itemId}'`);
      }
    } else if (newBooking.itemType === 'bus') {
      const bs = data.buses.find(b => b.id === newBooking.itemId);
      if (bs && bs.availableSeats > 0) {
        bs.availableSeats -= newBooking.passengers.length;
        this.logSQL(`UPDATE buses SET available_seats = available_seats - ${newBooking.passengers.length} WHERE id = '${newBooking.itemId}'`);
      }
    } else if (newBooking.itemType === 'hotel') {
      const ht = data.hotels.find(h => h.id === newBooking.itemId);
      if (ht && ht.availableRooms > 0) {
        ht.availableRooms -= 1;
        this.logSQL(`UPDATE hotels SET available_rooms = available_rooms - 1 WHERE id = '${newBooking.itemId}'`);
      }
    }

    data.bookings.unshift(newBooking);

    this.logSQL(`INSERT INTO bookings (id, userId, userEmail, userName, itemType, itemId, totalAmount, paymentMethod, status, createdAt) VALUES ('${id}', '${newBooking.userId}', '${newBooking.userEmail}', '${newBooking.userName}', '${newBooking.itemType}', '${newBooking.itemId}', ${newBooking.totalAmount}, '${newBooking.paymentMethod}', 'confirmed', NOW())`);
    
    // Add transaction logs
    if (newBooking.paymentDetails) {
      this.logSQL(`INSERT INTO payment_transactions (transaction_id, booking_id, card_brand, last4, amount, gateway_status) VALUES ('${newBooking.paymentDetails.transactionId}', '${id}', '${newBooking.paymentDetails.cardBrand}', '${newBooking.paymentDetails.last4}', ${newBooking.totalAmount}, 'SUCCESS')`);
    }

    this.write(data);
    return newBooking;
  }

  cancelBooking(bookingId: string): Booking {
    const data = this.read();
    const index = data.bookings.findIndex(b => b.id === bookingId);
    if (index === -1) throw new Error("Booking not found");

    data.bookings[index].status = 'cancelled';
    this.logSQL(`UPDATE bookings SET status = 'cancelled' WHERE id = '${bookingId}'`);

    const booking = data.bookings[index];
    // Return seat/room back to inventory
    if (booking.itemType === 'flight') {
      const fl = data.flights.find(f => f.id === booking.itemId);
      if (fl) {
        fl.availableSeats += booking.passengers.length;
        this.logSQL(`UPDATE flights SET available_seats = available_seats + ${booking.passengers.length} WHERE id = '${booking.itemId}'`);
      }
    } else if (booking.itemType === 'train') {
      const tr = data.trains.find(t => t.id === booking.itemId);
      if (tr) {
        tr.availableSeats += booking.passengers.length;
        this.logSQL(`UPDATE trains SET available_seats = available_seats + ${booking.passengers.length} WHERE id = '${booking.itemId}'`);
      }
    } else if (booking.itemType === 'bus') {
      const bs = data.buses.find(b => b.id === booking.itemId);
      if (bs) {
        bs.availableSeats += booking.passengers.length;
        this.logSQL(`UPDATE buses SET available_seats = available_seats + ${booking.passengers.length} WHERE id = '${booking.itemId}'`);
      }
    } else if (booking.itemType === 'hotel') {
      const ht = data.hotels.find(h => h.id === booking.itemId);
      if (ht) {
        ht.availableRooms += 1;
        this.logSQL(`UPDATE hotels SET available_rooms = available_rooms + 1 WHERE id = '${booking.itemId}'`);
      }
    }

    this.write(data);
    return booking;
  }

  getBookingsByUser(userId: string): Booking[] {
    this.logSQL(`SELECT * FROM bookings WHERE userId = '${userId}' ORDER BY createdAt DESC`);
    const data = this.read();
    return data.bookings.filter(b => b.userId === userId);
  }

  // --- ADMIN INVENTORY SECTION ---
  getAdminStats(): AdminStats {
    this.logSQL(`SELECT SUM(totalAmount) as rev, COUNT(*) as bookings_cnt FROM bookings WHERE status = 'confirmed'`);
    this.logSQL(`SELECT COUNT(*) as active_users_cnt FROM users`);
    
    const data = this.read();
    const activeConfirmedBookings = data.bookings.filter(b => b.status === 'confirmed');
    const totalRev = activeConfirmedBookings.reduce((sum, b) => sum + b.totalAmount, 0);

    return {
      totalRevenue: totalRev,
      totalBookings: data.bookings.length,
      activeUsersCount: data.users.length,
      inventoryCount: {
        flights: data.flights.length,
        trains: data.trains.length,
        buses: data.buses.length,
        hotels: data.hotels.length
      },
      recentBookings: data.bookings.slice(0, 15)
    };
  }

  addFlight(flight: Omit<Flight, 'id' | 'type'>): Flight {
    const data = this.read();
    const id = `fl_${Date.now()}`;
    const newFlight: Flight = { ...flight, id, type: 'flight' };
    data.flights.push(newFlight);
    this.logSQL(`INSERT INTO flights (id, airline, flightNumber, fromCity, toCity, departureTime, arrivalTime, duration, price, availableSeats, classType, stops) VALUES ('${id}', '${flight.airline}', '${flight.flightNumber}', '${flight.fromCity}', '${flight.toCity}', '${flight.departureTime}', '${flight.arrivalTime}', '${flight.duration}', ${flight.price}, ${flight.availableSeats}, '${flight.classType}', ${flight.stops})`);
    this.write(data);
    return newFlight;
  }

  deleteFlight(id: string) {
    const data = this.read();
    data.flights = data.flights.filter(f => f.id !== id);
    this.logSQL(`DELETE FROM flights WHERE id = '${id}'`);
    this.write(data);
  }

  addTrain(train: Omit<Train, 'id' | 'type'>): Train {
    const data = this.read();
    const id = `tr_${Date.now()}`;
    const newTrain: Train = { ...train, id, type: 'train' };
    data.trains.push(newTrain);
    this.logSQL(`INSERT INTO trains (id, trainName, trainNumber, fromCity, toCity, departureTime, arrivalTime, duration, price, availableSeats, classType, frequency) VALUES ('${id}', '${train.trainName}', '${train.trainNumber}', '${train.fromCity}', '${train.toCity}', '${train.departureTime}', '${train.arrivalTime}', '${train.duration}', ${train.price}, ${train.availableSeats}, '${train.classType}', '${train.frequency}')`);
    this.write(data);
    return newTrain;
  }

  deleteTrain(id: string) {
    const data = this.read();
    data.trains = data.trains.filter(t => t.id !== id);
    this.logSQL(`DELETE FROM trains WHERE id = '${id}'`);
    this.write(data);
  }

  addBus(bus: Omit<Bus, 'id' | 'type'>): Bus {
    const data = this.read();
    const id = `bs_${Date.now()}`;
    const newBus: Bus = { ...bus, id, type: 'bus' };
    data.buses.push(newBus);
    this.logSQL(`INSERT INTO buses (id, operatorName, busType, fromCity, toCity, departureTime, arrivalTime, duration, price, availableSeats, rating) VALUES ('${id}', '${bus.operatorName}', '${bus.busType}', '${bus.fromCity}', '${bus.toCity}', '${bus.departureTime}', '${bus.arrivalTime}', '${bus.duration}', ${bus.price}, ${bus.availableSeats}, ${bus.rating})`);
    this.write(data);
    return newBus;
  }

  deleteBus(id: string) {
    const data = this.read();
    data.buses = data.buses.filter(b => b.id !== id);
    this.logSQL(`DELETE FROM buses WHERE id = '${id}'`);
    this.write(data);
  }

  addHotel(hotel: Omit<Hotel, 'id' | 'type'>): Hotel {
    const data = this.read();
    const id = `ht_${Date.now()}`;
    const newHotel: Hotel = { ...hotel, id, type: 'hotel' };
    data.hotels.push(newHotel);
    this.logSQL(`INSERT INTO hotels (id, name, city, address, pricePerNight, rating, availableRooms, amenities, description, image) VALUES ('${id}', '${hotel.name}', '${hotel.city}', '${hotel.address}', ${hotel.pricePerNight}, ${hotel.rating}, ${hotel.availableRooms}, '${hotel.amenities.join(',')}', '${hotel.description}', '${hotel.image}')`);
    this.write(data);
    return newHotel;
  }

  deleteHotel(id: string) {
    const data = this.read();
    data.hotels = data.hotels.filter(h => h.id !== id);
    this.logSQL(`DELETE FROM hotels WHERE id = '${id}'`);
    this.write(data);
  }
}

export const db = new DBManager();
export default db;
