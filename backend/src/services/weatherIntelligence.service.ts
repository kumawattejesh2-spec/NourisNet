import { dbStore, WeatherSnapshot, WeatherDayForecast, RecommendationHistory, RecommendationSuggestion } from "../config/store";
import { env } from "../config/env";
import { generateStructuredInsight } from "./ai/llmClient";

function decodeWmoCode(code: number): string {
  if (code === 0) return "Clear Sky";
  if (code <= 2) return "Partly Cloudy";
  if (code === 3) return "Overcast";
  if (code <= 48) return "Foggy";
  if (code <= 55) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow / Sleet";
  if (code <= 82) return "Rain Showers";
  if (code >= 95) return "Thunderstorms";
  return "Variable Clouds";
}

export interface WeatherIntelligenceReport {
  available: boolean;
  forecast: WeatherSnapshot | null;
  heatAlerts: Array<{ date: string; tempMaxC: number; severity: "advisory" | "warning"; message: string }>;
  rainAlerts: Array<{ date: string; probability: number; message: string }>;
  coolAlerts: Array<{ date: string; tempMinC: number; message: string }>;
  analysisMode: "ai-generated" | "rule-based" | "insufficient-data";
  modelName?: string;
  headline: string;
  potentialImpact: string;
  suggestions: RecommendationSuggestion[];
  recommendationRecord?: RecommendationHistory;
  disclaimer: string;
}

const CACHE_TTL_MS = 30 * 60 * 1000;

export const weatherIntelligenceService = {
  async getForecast(messId: string, forceRefresh = false): Promise<{ available: boolean; snapshot: WeatherSnapshot | null; error?: string }> {
    const mess = dbStore.get("messes").find(m => m.id === messId);
    const lat = mess?.weatherLat ?? env.MESS_LATITUDE ?? 26.9124;
    const lon = mess?.weatherLon ?? env.MESS_LONGITUDE ?? 75.7873;
    const city = mess?.city ?? env.MESS_CITY ?? "Jaipur, Rajasthan";

    const cached = dbStore.get("weatherSnapshots").find(w => w.messId === messId);
    if (!forceRefresh && cached && Date.now() - new Date(cached.fetchedAt).getTime() < CACHE_TTL_MS) {
      return { available: true, snapshot: cached };
    }

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max,precipitation_sum&timezone=Asia%2FKolkata&forecast_days=7`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);

      if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
      const json = (await res.json()) as any;

      const daily: WeatherDayForecast[] = (json.daily?.time || []).map((date: string, i: number) => {
        const code = Number(json.daily.weather_code?.[i] ?? 0);
        return {
          date,
          tempMaxC: Math.round(Number(json.daily.temperature_2m_max?.[i] ?? 0)),
          tempMinC: Math.round(Number(json.daily.temperature_2m_min?.[i] ?? 0)),
          weatherCode: code,
          condition: decodeWmoCode(code),
          precipitationProbability: Number(json.daily.precipitation_probability_max?.[i] ?? 0),
          precipitationMm: Number(json.daily.precipitation_sum?.[i] ?? 0)
        };
      });

      const currentCode = Number(json.current?.weather_code ?? 0);
      const snapshot: WeatherSnapshot = {
        id: `wx-${Date.now()}`,
        messId,
        city,
        latitude: lat,
        longitude: lon,
        fetchedAt: new Date().toISOString(),
        source: "open-meteo",
        current: {
          temperatureC: Number(json.current?.temperature_2m ?? 0),
          weatherCode: currentCode,
          condition: decodeWmoCode(currentCode),
          windSpeedKmh: Number(json.current?.wind_speed_10m ?? 0),
          observedAt: String(json.current?.time || new Date().toISOString())
        },
        daily
      };

      dbStore.mutate(state => {
        state.weatherSnapshots = [snapshot, ...state.weatherSnapshots.filter(w => w.messId !== messId)];
      });

      return { available: true, snapshot };
    } catch (err) {
      if (cached) {
        return {
          available: true,
          snapshot: { ...cached, source: "cached-fallback" },
          error: "Live weather refresh failed; showing latest cached forecast."
        };
      }
      return {
        available: false,
        snapshot: null,
        error: "Weather forecast service is temporarily unreachable. Please try refreshing shortly."
      };
    }
  },

  async getWeatherInsights(messId: string): Promise<WeatherIntelligenceReport> {
    const { available, snapshot } = await this.getForecast(messId);

    if (!available || !snapshot || snapshot.daily.length === 0) {
      return {
        available: false,
        forecast: null,
        heatAlerts: [],
        rainAlerts: [],
        coolAlerts: [],
        analysisMode: "insufficient-data",
        headline: "Weather Forecast Unavailable",
        potentialImpact: "Live Open-Meteo forecast could not be retrieved right now, so weather-based menu recommendations are paused.",
        suggestions: [],
        disclaimer: "NourishNet never invents forecast temperatures. Refresh when connectivity resumes."
      };
    }

    const heatAlerts = snapshot.daily
      .filter(d => d.tempMaxC >= 33)
      .map(d => ({
        date: d.date,
        tempMaxC: d.tempMaxC,
        severity: (d.tempMaxC >= 38 ? "warning" : "advisory") as "warning" | "advisory",
        message: `High daytime peak of ${d.tempMaxC}°C expected on ${d.date}.`
      }));

    const rainAlerts = snapshot.daily
      .filter(d => d.precipitationProbability >= 40 || d.precipitationMm >= 2)
      .map(d => ({
        date: d.date,
        probability: d.precipitationProbability,
        message: `${d.precipitationProbability}% rain chance (${d.condition}) expected on ${d.date}.`
      }));

    const coolAlerts = snapshot.daily
      .filter(d => d.tempMinC <= 14)
      .map(d => ({
        date: d.date,
        tempMinC: d.tempMinC,
        message: `Cool morning/evening low of ${d.tempMinC}°C expected on ${d.date}.`
      }));

    const avgMax = Math.round(snapshot.daily.reduce((s, d) => s + d.tempMaxC, 0) / snapshot.daily.length);
    const avgMin = Math.round(snapshot.daily.reduce((s, d) => s + d.tempMinC, 0) / snapshot.daily.length);

    const suggestions: RecommendationSuggestion[] = [];
    let headline = `Jaipur 7-Day Outlook: Mild ${avgMin}°C – ${avgMax}°C`;
    let potentialImpact = "Balanced daytime and evening temperatures support standard seasonal meal combinations.";

    if (heatAlerts.length > 0) {
      headline = `Warm to Hot Week Ahead (Peaks up to ${Math.max(...heatAlerts.map(h => h.tempMaxC))}°C)`;
      potentialImpact = "Higher daytime temperatures may shift student preference toward hydrating sides, curd-based items, and lighter lunches.";
      suggestions.push(
        { id: "wx-s1", text: "Include Fresh Cucumber Mint Raita or buttermilk alongside lunch", reason: `${heatAlerts.length} day(s) forecast >= 33°C`, metric: `Peak ${Math.max(...heatAlerts.map(h => h.tempMaxC))}°C` },
        { id: "wx-s2", text: "Offer hydrating beverages (Nimbu Pani / seasonal fruit counter) at afternoon snacks", reason: "Supports student hydration during warm afternoons" },
        { id: "wx-s3", text: "Balance heavy fried snacks with lighter options like Sprouts Chaat or Grilled Veg Sandwich", reason: "Reduces post-meal heaviness and afternoon snack leftovers" }
      );
    }

    if (rainAlerts.length > 0) {
      headline = heatAlerts.length > 0 ? `${headline} with Rain Chances` : `Rain Showers Expected (${rainAlerts.length} day${rainAlerts.length > 1 ? "s" : ""})`;
      potentialImpact = "Rainy conditions often increase preference for warm soups, hot dal, fresh rotis, and warm evening beverages.";
      suggestions.push(
        { id: "wx-s4", text: "Ensure warm comfort pairings (hot Dal Tadka, ginger masala chai, warm rotis) on rainy days", reason: `${rainAlerts[0].probability}% precipitation probability on ${rainAlerts[0].date}` },
        { id: "wx-s5", text: "Review evening attendance buffer as heavy rain can alter dining hall turnout", reason: "Helps prevent unexpected over-preparation waste" }
      );
    }

    if (coolAlerts.length > 0) {
      if (heatAlerts.length === 0 && rainAlerts.length === 0) {
        headline = `Cool Mornings & Evenings Ahead (Lows down to ${Math.min(...coolAlerts.map(c => c.tempMinC))}°C)`;
        potentialImpact = "Cooler mornings and nights favor warm, comforting breakfasts and hearty dinner preparations.";
      }
      suggestions.push(
        { id: "wx-s6", text: "Prioritize steaming hot breakfast options (Idli & Sambar, Aloo Paratha) and warm dinner desserts", reason: `Night/morning lows reaching ${Math.min(...coolAlerts.map(c => c.tempMinC))}°C` },
        { id: "wx-s7", text: "Serve warm beverages (masala chai / hot milk) promptly during breakfast and snacks", reason: "Matches cooler morning/evening comfort preferences" }
      );
    }

    if (suggestions.length === 0) {
      suggestions.push(
        { id: "wx-s8", text: "Maintain a balanced seasonal menu combining fresh greens, whole grains, and probiotic sides", reason: `7-day forecast averages ${avgMin}°C–${avgMax}°C with low rain risk` },
        { id: "wx-s9", text: "Keep seasonal fruit or sprouts options available during evening snacks", reason: "Supports nutritional variety under pleasant weather" }
      );
    }

    let analysisMode: "ai-generated" | "rule-based" = "rule-based";
    let modelName: string | undefined;

    const llmAttempt = await generateStructuredInsight<{
      headline?: string;
      potentialImpact?: string;
      suggestions?: Array<{ text: string; reason: string }>;
    }>(
      "You are a college mess planning assistant for JK Lakshmipat University, Jaipur. Base your suggestions strictly on the provided 7-day Open-Meteo weather forecast. Weather is one planning signal—never claim weather alone dictates preference, and never invent temperatures.",
      {
        city: snapshot.city,
        current: snapshot.current,
        daily: snapshot.daily
      }
    );

    if (llmAttempt.usedLlm && llmAttempt.data) {
      analysisMode = "ai-generated";
      modelName = llmAttempt.modelName;
      if (llmAttempt.data.headline) headline = llmAttempt.data.headline;
      if (llmAttempt.data.potentialImpact) potentialImpact = llmAttempt.data.potentialImpact;
      if (llmAttempt.data.suggestions?.length) {
        suggestions.splice(
          0,
          suggestions.length,
          ...llmAttempt.data.suggestions.map((s, idx) => ({
            id: `wx-ai-${idx + 1}`,
            text: s.text,
            reason: s.reason
          }))
        );
      }
    }

    const today = new Date().toISOString().split("T")[0];
    let recRecord = dbStore
      .get("recommendations")
      .find(r => r.messId === messId && r.category === "weather" && r.serviceDate === today);

    if (!recRecord) {
      recRecord = {
        id: `rec-wx-${Date.now()}`,
        messId,
        category: "weather",
        serviceDate: today,
        title: headline,
        summary: potentialImpact,
        suggestions,
        score: 0.85,
        explanation: potentialImpact,
        factors: [
          { key: "temp_range", label: "7-Day Temp Range", detail: `${avgMin}°C – ${avgMax}°C avg`, impact: 0.6 },
          { key: "rain_risk", label: "Rain Alerts", detail: `${rainAlerts.length} day(s) with rain potential`, impact: 0.4 }
        ],
        mode: analysisMode,
        status: "pending",
        createdAt: new Date().toISOString()
      };
      dbStore.mutate(state => {
        state.recommendations.unshift(recRecord!);
      });
    }

    return {
      available: true,
      forecast: snapshot,
      heatAlerts,
      rainAlerts,
      coolAlerts,
      analysisMode,
      modelName,
      headline,
      potentialImpact,
      suggestions,
      recommendationRecord: recRecord,
      disclaimer: "Forecast values come from Open-Meteo for Jaipur. Suggestions require administrator review before any menu change."
    };
  }
};
