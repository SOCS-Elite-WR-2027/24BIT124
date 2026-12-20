import { Coordinates, WeatherInfo } from '../types';

const OPENWEATHER_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY?.trim() || '';

export async function fetchWeather(coords: Coordinates, fallbackLabel: string): Promise<WeatherInfo> {
  if (!OPENWEATHER_KEY) {
    return {
      temperatureC: 29,
      condition: 'Heavy Rain (Demo)',
      humidity: 86,
      windKmh: 28,
      locationName: fallbackLabel,
      icon: 'weather-pouring',
      source: 'demo',
    };
  }

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${coords.latitude}&lon=${coords.longitude}&units=metric&appid=${OPENWEATHER_KEY}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const json = await response.json();
    const condition = json?.weather?.[0]?.description || 'Clear';
    const windMs = Number(json?.wind?.speed ?? 0);
    return {
      temperatureC: Math.round(Number(json?.main?.temp ?? 0)),
      condition: condition.charAt(0).toUpperCase() + condition.slice(1),
      humidity: Math.round(Number(json?.main?.humidity ?? 0)),
      windKmh: Math.round(windMs * 3.6),
      locationName: json?.name || fallbackLabel,
      icon: mapWeatherIcon(json?.weather?.[0]?.main),
      source: 'openweather',
    };
  } catch {
    return {
      temperatureC: 29,
      condition: 'Unavailable (Offline Demo)',
      humidity: 86,
      windKmh: 28,
      locationName: fallbackLabel,
      icon: 'weather-cloudy-alert',
      source: 'demo',
    };
  }
}

function mapWeatherIcon(main?: string): string {
  switch ((main || '').toLowerCase()) {
    case 'thunderstorm':
      return 'weather-lightning-rainy';
    case 'rain':
    case 'drizzle':
      return 'weather-pouring';
    case 'clouds':
      return 'weather-cloudy';
    case 'clear':
      return 'weather-sunny';
    default:
      return 'weather-partly-cloudy';
  }
}
