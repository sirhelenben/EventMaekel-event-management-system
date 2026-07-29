const { GoogleGenAI } = require('@google/genai');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// @route GET /api/stats/ai-insights   (admin only)
const getAIInsights = async (req, res) => {
  try {
    // Gather real numbers ourselves first — Gemini never sees raw database
    // access, only the summarized facts we choose to hand it.
    const totalEvents = await Event.countDocuments({ approvalStatus: 'Approved' });
    const totalBookings = await Booking.countDocuments();

    // totalRevenue = platform's own earnings (the 5% fee), not gross ticket sales.
    const revenueResult = await Payment.aggregate([
      { $match: { status: 'Paid' } },
      { $group: { _id: null, total: { $sum: '$platformFee' } } },
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;

    // Revenue broken down by category — this is the kind of thing a chart
    // shows as bars, but doesn't explain WHY it matters.
    const revenueByCategory = await Payment.aggregate([
      { $match: { status: 'Paid' } },
      {
        $lookup: {
          from: 'bookings',
          localField: 'booking',
          foreignField: '_id',
          as: 'bookingInfo',
        },
      },
      { $unwind: '$bookingInfo' },
      {
        $lookup: {
          from: 'events',
          localField: 'bookingInfo.event',
          foreignField: '_id',
          as: 'eventInfo',
        },
      },
      { $unwind: '$eventInfo' },
      {
        $lookup: {
          from: 'categories',
          localField: 'eventInfo.category',
          foreignField: '_id',
          as: 'categoryInfo',
        },
      },
      { $unwind: '$categoryInfo' },
      { $group: { _id: '$categoryInfo.name', revenue: { $sum: '$platformFee' } } },
    ]);

    // Events close to selling out — genuinely actionable info for an admin.
    // Only consider Approved events; a Pending event's seat count isn't public-facing yet.
    const nearlySoldOut = await Event.find({
      approvalStatus: 'Approved',
      $expr: { $lte: ['$availableSeats', { $multiply: ['$totalSeats', 0.15] }] },
      availableSeats: { $gt: 0 },
    }).select('name availableSeats totalSeats');

    const soldOut = await Event.countDocuments({ approvalStatus: 'Approved', availableSeats: 0 });

    const summaryData = {
      totalEvents,
      totalBookings,
      totalRevenue,
      revenueByCategory: revenueByCategory.map((c) => ({ category: c._id, revenue: c.revenue })),
      nearlySoldOutEvents: nearlySoldOut.map((e) => ({
        name: e.name,
        seatsLeft: e.availableSeats,
        totalSeats: e.totalSeats,
      })),
      soldOutEventsCount: soldOut,
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Here is the current data for an event management platform, as JSON. Note: totalRevenue represents the platform's own earnings (a 5% fee on bookings), not gross ticket sales:\n${JSON.stringify(summaryData)}\n\nWrite a short admin dashboard summary.`,
      config: {
        systemInstruction: `You are an analytics assistant for an event management admin dashboard.
Given real platform data as JSON, write a concise, plain-English summary (max 5 short bullet points).
Only state facts and reasonable conclusions that are directly supported by the numbers given — never invent numbers, trends, or events that aren't in the data.
Focus on what's actionable: what's selling well, what needs attention (e.g. nearly sold out events that could be raised in price or featured), and any notable pattern.
Respond with ONLY a JSON array of strings, no other text. Example shape:
["Music events generated the most platform fees, at 600 ETB.", "Summer Music Fest is 92% booked \u2014 consider featuring it or raising the price."]`,
      },
    });

    const raw = response.text.trim().replace(/^```json\s*|```$/g, '');
    let insights;
    try {
      insights = JSON.parse(raw);
    } catch (parseError) {
      insights = ['AI summary temporarily unavailable — showing raw stats only.'];
    }

    res.json({ insights, rawData: summaryData });
  } catch (error) {
    res.status(500).json({ message: 'Failed to generate insights', error: error.message });
  }
};

module.exports = { getAIInsights };