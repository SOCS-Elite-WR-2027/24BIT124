import * as Location from 'expo-location';
import { DEFAULT_LOCATION } from '../constants';
import { Coordinates } from '../types';

export interface LocationResult {
  coords: Coordinates;
  address: string;
  permissionGranted: boolean;
  isFallback: boolean;
  error?: string;
}

export async function requestAndGetCurrentLocation(): Promise<LocationResult> {
  try {
    const existing = await Location.getForegroundPermissionsAsync();
    let status = existing.status;

    if (status !== 'granted') {
      const requested = await Location.requestForegroundPermissionsAsync();
      status = requested.status;
    }

    if (status !== 'granted') {
      return {
        coords: {
          latitude: DEFAULT_LOCATION.latitude,
          longitude: DEFAULT_LOCATION.longitude,
        },
        address: DEFAULT_LOCATION.label,
        permissionGranted: false,
        isFallback: true,
        error: 'Location permission was denied. Enable GPS in settings for accurate coordinates.',
      };
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const coords: Coordinates = {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    };

    let address = `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`;
    try {
      const geocoded = await Location.reverseGeocodeAsync(coords);
      if (geocoded.length > 0) {
        const g = geocoded[0];
        const parts = [g.name, g.street, g.district || g.subregion, g.city || g.region].filter(Boolean);
        if (parts.length > 0) {
          address = parts.slice(0, 3).join(', ');
        }
      }
    } catch {
      // Reverse geocoding may fail offline; raw GPS coordinates remain valid.
    }

    return {
      coords,
      address,
      permissionGranted: true,
      isFallback: false,
    };
  } catch (err) {
    return {
      coords: {
        latitude: DEFAULT_LOCATION.latitude,
        longitude: DEFAULT_LOCATION.longitude,
      },
      address: DEFAULT_LOCATION.label,
      permissionGranted: false,
      isFallback: true,
      error:
        err instanceof Error
          ? `Unable to retrieve GPS: ${err.message}`
          : 'Unable to retrieve GPS location.',
    };
  }
}
