import { WeatherProvider } from "./weatherProvider";
export const mockWeatherProvider: WeatherProvider = {
  async getCurrentWeather(_location) {
    return { condition: "clear", temperatureC: 28, capturedAt: new Date().toISOString() };
  }
};
