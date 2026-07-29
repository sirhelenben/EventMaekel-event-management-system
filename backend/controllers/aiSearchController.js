const { GoogleGenAI } = require('@google/genai');
const Event = require('../models/Event');
const Category = require('../models/Category');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// @route POST /api/search/smart   (public)
const smartSearch = async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ message: 'Search query is required' });

    const categories = await Category.find().select('name');
    const categoryNames = categories.map((c) => c.name).join(', ');

    // Gemini has no idea what "today" actually is — we have to tell it,
    const today = new Date().toISOString().slice(0, 10);

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: query,
      config: {
        systemInstruction: `You convert a person's natural-language event search into a JSON filter object.
Today's date is ${today}.
Available categories: ${categoryNames}.
Respond with ONLY raw JSON, no other text, no markdown formatting. Use this exact shape:
{
  "category": "<one of the available categories, or null if not mentioned>",
  "maxPrice": <number or null, use 0 if they say "free">,
  "location": "<a city, area, or venue name mentioned, or null>",
  "dateFrom": "<YYYY-MM-DD, or null if no time period mentioned>",
  "dateTo": "<YYYY-MM-DD, or null if no time period mentioned>",
  "timeOfDay": "<one of: morning, afternoon, evening, night — or null if not mentioned>",
  "onlyAvailable": <true if they want events that aren't sold out, otherwise null>,
  "keywords": "<short string of other key search terms, or null>"
}
Resolve relative time phrases yourself using today's date:
- "today" / "tonight" -> dateFrom and dateTo both equal today
- "this weekend" -> the upcoming Saturday and Sunday
- "this week" -> today through the upcoming Sunday
- "next week" -> the following Monday through Sunday
- "this month" -> today through the last day of the current month
- a specific weekday like "this Friday" or "next Monday" -> resolve to that exact date
Resolve time-of-day phrases:
- "morning" -> morning, "afternoon" -> afternoon, "evening" or "tonight" -> evening, "late night" -> night`,
      }
    });

    const raw = response.text.trim().replace(/^```json\s*|```$/g, '');

    let filters;
    try {
      filters = JSON.parse(raw);
    } catch (parseError) {
      filters = { category: null, maxPrice: null, location: null, dateFrom: null, dateTo: null, keywords: query };
    }

    const dbFilter = {};
    if (filters.category) {
      const matchedCategory = categories.find(
        (c) => c.name.toLowerCase() === filters.category.toLowerCase()
      );
      if (matchedCategory) dbFilter.category = matchedCategory._id;
    }
    if (filters.maxPrice) {
      dbFilter.ticketPrice = { $lte: filters.maxPrice };
    }
    if (filters.location) {
      // Case-insensitive.
      dbFilter.venue = { $regex: filters.location, $options: 'i' };
    }
    if (filters.timeOfDay) {
  //  event.time is stored as "HH:mm" (24-hour)
  const timeRanges = {
    morning: { $gte: '05:00', $lt: '12:00' },
    afternoon: { $gte: '12:00', $lt: '17:00' },
    evening: { $gte: '17:00', $lt: '21:00' },
    night: { $gte: '21:00', $lt: '23:59' },
  };
  if (timeRanges[filters.timeOfDay]) {
    dbFilter.time = timeRanges[filters.timeOfDay];
  }
}
if (filters.onlyAvailable) {
  dbFilter.availableSeats = { $gt: 0 };
}
    if (filters.dateFrom || filters.dateTo) {
      dbFilter.date = {};
      if (filters.dateFrom) dbFilter.date.$gte = new Date(filters.dateFrom);
      if (filters.dateTo) {
        // Push dateTo to the END of that day, so "today" doesn't exclude events
        // happening later this same day at, say, 8pm.
        const endOfDay = new Date(filters.dateTo);
        endOfDay.setHours(23, 59, 59, 999);
        dbFilter.date.$lte = endOfDay;
      }
    }
    if (filters.keywords) {
      dbFilter.$text = { $search: filters.keywords };
    }

    const events = await Event.find(dbFilter)
      .populate('category', 'name')
      .populate('organizer', 'fullName')
      .sort({ date: 1 });

    res.json({ events, interpretedFilters: filters });
  } catch (error) {
    res.status(500).json({ message: 'Smart search failed', error: error.message });
  }
};

module.exports = { smartSearch };