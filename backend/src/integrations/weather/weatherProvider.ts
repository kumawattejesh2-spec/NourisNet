export interface WeatherSnapshot { condition: string; temperatureC: number; capturedAt: string; }
export interface WeatherProvider { getCurrentWeather(location: string): Promise<WeatherSnapshot>; }
