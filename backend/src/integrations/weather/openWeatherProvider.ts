import { WeatherProvider } from "./weatherProvider";

// TODO: Add a provider implementation using an approved weather API and API key.
// Keep provider-specific response parsing inside this adapter.
export const openWeatherProvider: WeatherProvider = {
  async getCurrentWeather(_location) {
    throw new Error("OpenWeather integration is not configured.");
  }
};
