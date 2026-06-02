/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { db } from "./src/server/db.js";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // --- API ROUTES ---

  // Auth: Login
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }
    
    try {
      const user = db.findUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials. User not found." });
      }
      
      const isValid = db.validateUserPassword(user.id, password);
      if (!isValid) {
        return res.status(401).json({ error: "Invalid email or password combination." });
      }
      
      res.json({ success: true, user });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Auth: Register
  app.post("/api/auth/register", (req, res) => {
    const { name, email, password, phone, city } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }

    try {
      const existing = db.findUserByEmail(email);
      if (existing) {
        return res.status(400).json({ error: "An account with this email already exists." });
      }

      const user = db.registerUser(name, email, password, phone, city);
      res.status(201).json({ success: true, user });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Auth: Update Profile
  app.put("/api/auth/profile", (req, res) => {
    const { userId, name, phone, city } = req.body;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    try {
      const updated = db.updateProfile(userId, { name, phone, city });
      res.json({ success: true, user: updated });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Search Catalog: Flights, Trains, Buses, Hotels
  app.get("/api/search", (req, res) => {
    const { type, from, to, city, classType } = req.query;

    try {
      if (type === 'flight') {
        const flights = db.searchFlights(String(from || ''), String(to || ''), classType ? String(classType) : undefined);
        return res.json({ success: true, results: flights });
      } else if (type === 'train') {
        const trains = db.searchTrains(String(from || ''), String(to || ''));
        return res.json({ success: true, results: trains });
      } else if (type === 'bus') {
        const buses = db.searchBuses(String(from || ''), String(to || ''));
        return res.json({ success: true, results: buses });
      } else if (type === 'hotel') {
        const hotels = db.searchHotels(String(city || ''));
        return res.json({ success: true, results: hotels });
      } else {
        return res.status(400).json({ error: "Invalid search type request" });
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Booking: Create Online Booking
  app.post("/api/bookings/checkout", (req, res) => {
    const { userId, userEmail, userName, itemType, itemId, itemDetails, passengers, startDate, endDate, totalAmount, paymentMethod, cardDetails } = req.body;

    if (!userId || !itemType || !itemId || !passengers || !startDate || !totalAmount || !paymentMethod) {
      return res.status(400).json({ error: "Missing essential checkout information" });
    }

    try {
      // Simulate real-time payment validation through secure mockup gateway
      const transactionId = `TXN-${Date.now().toString().slice(3, 10)}${Math.floor(Math.random() * 900 + 100)}`;
      
      let cardBrand = "UPI";
      let last4 = "SETU";

      if (paymentMethod === "Credit Card") {
        cardBrand = cardDetails?.cardBrand || "Visa";
        const cNum = String(cardDetails?.cardNumber || "4242");
        last4 = cNum.trim().length >= 4 ? cNum.slice(-4) : "1111";
      } else if (paymentMethod === "NetBanking") {
        cardBrand = "NetBanking";
        last4 = cardDetails?.selectedBank || "HDFC";
      }

      const booking = db.createBooking({
        userId,
        userEmail,
        userName,
        itemType,
        itemId,
        itemDetails,
        passengers,
        startDate,
        endDate,
        totalAmount,
        paymentMethod,
        paymentDetails: {
          cardBrand,
          last4,
          transactionId
        }
      });

      res.status(201).json({ success: true, booking });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Booking: List History for specific user
  app.get("/api/bookings", (req, res) => {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ error: "User ID parameter is required" });
    }

    try {
      const bookings = db.getBookingsByUser(String(userId));
      res.json({ success: true, bookings });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Booking: Cancel interactive booking
  app.post("/api/bookings/cancel", (req, res) => {
    const { bookingId } = req.body;
    if (!bookingId) {
      return res.status(400).json({ error: "Booking ID is required" });
    }

    try {
      const updated = db.cancelBooking(bookingId);
      res.json({ success: true, booking: updated });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Admin Dashboard: System Metrics & MySQL Logs
  app.get("/api/admin/metrics", (req, res) => {
    try {
      const stats = db.getAdminStats();
      const sqlLogs = db.getSQLLogs();
      res.json({ success: true, stats, sqlLogs });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Admin: Catalog Modifications
  app.post("/api/admin/inventory", (req, res) => {
    const { type, item } = req.body;
    if (!type || !item) {
      return res.status(400).json({ error: "Type and item object are required" });
    }

    try {
      let created;
      if (type === 'flight') {
        created = db.addFlight(item);
      } else if (type === 'train') {
        created = db.addTrain(item);
      } else if (type === 'bus') {
        created = db.addBus(item);
      } else if (type === 'hotel') {
        created = db.addHotel(item);
      } else {
        return res.status(400).json({ error: "Invalid inventory entity type" });
      }

      res.status(201).json({ success: true, item: created });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/admin/inventory", (req, res) => {
    const { type, id } = req.body;
    if (!type || !id) {
      return res.status(400).json({ error: "Type and ID are required" });
    }

    try {
      if (type === 'flight') {
        db.deleteFlight(id);
      } else if (type === 'train') {
        db.deleteTrain(id);
      } else if (type === 'bus') {
        db.deleteBus(id);
      } else if (type === 'hotel') {
        db.deleteHotel(id);
      } else {
        return res.status(400).json({ error: "Invalid inventory entity type" });
      }

      res.json({ success: true, deletedId: id });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // --- AI ITINERARY GENERATOR VIA GOOGLE GENAI ---
  app.post("/api/ai/itinerary", async (req, res) => {
    const { destination, days, budget, queryType, companion } = req.body;

    if (!destination || !days) {
      return res.status(400).json({ error: "Destination and number of days represent essential criteria." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ 
        error: "Google Gemini API key is currently not configured in this system's env secrets.",
        isDemoFallback: true,
        itinerary: `### ✈️ Dynamic Trip Itinerary for ${destination} (${days} Days)

*This is an elegant simulation because the **GEMINI_API_KEY** environment variable has not been initialized. Enable Gemini in the Settings > Secrets menu.*

#### **Day 1: Arrival & Exploring the Heritage**
*   **Morning**: Reach ${destination} Airport/Railway station. Check in to your premium partner hotel.
*   **Afternoon**: Settle in and sample prestigious local delicacies for lunch.
*   **Evening**: Walk along historical city trails, photogenic points and wrap up the day with a relaxing evening.

#### **Day 2: Core Sights & Sunset Views**
*   **Morning**: Visit top prominent sightseeing places.
*   **Afternoon**: Souvenir shopping in traditional local markets.
*   **Evening**: Delight in local live entertainment followed by dinner.

#### **TravelSetu Pro Tip**
Book flights or train routes via **TravelSetu** in advance to save up to 25% with smart route suggestions.`
      });
    }

    try {
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const userPrompt = `Generate a fully professional, highly detailed travel schedule/itinerary for a tour to "${destination}" lasting "${days}" days. 
      The budget is "${budget || 'Moderate'}" and traveling with "${companion || 'Solo'}". 
      The style parameters emphasize elegant markdown format with standard beautiful emojis, a daily structured breakdown, clear headings, exact landmark recommendations, signature local foods, and travel safety advice. Do not provide excessively dry text. Keep it extremely engaging! Include an AI travel index prefix.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction: "You are an elite, highly knowledgeable travel assistant advisor called 'Setu AI' from the TravelSetu platform. Customize elite schedules beautifully in clean, structured markdown.",
        }
      });

      res.json({ success: true, itinerary: response.text });
    } catch (err: any) {
      console.error("Gemini API call failed:", err);
      res.status(500).json({ error: "Unable to query Google GenAI system at this time", details: err.message });
    }
  });


  // --- VITE MIDDLEWARE CONFIGURATION OR PRODUCTION SERVING ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[TravelSetu] Full-stack Server spinning perfectly on http://0.0.0.0:${PORT}`);
  });
}

startServer();
