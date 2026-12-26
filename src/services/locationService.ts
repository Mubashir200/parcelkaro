import * as Location from 'expo-location';
import { Linking } from 'react-native';

import type { Coordinates } from '@/types/models';

export type LocationErrorReason =
  | 'denied'
  | 'permanently_denied'
  | 'unavailable'
  | 'timeout'
  | 'unknown';

export interface LocationResult {
  ok: boolean;
  coords?: Coordinates;
  address?: {
    houseNo: string;
    street: string;
    locality: string;
    city: string;
    state: string;
    pinCode: string;
  };
  errorReason?: LocationErrorReason;
  errorMessage?: string;
}

export async function openDeviceAppSettings(): Promise<void> {
  try {
    await Linking.openSettings();
  } catch {
    // Ignore on platforms that don't expose settings URL
  }
}

export async function requestCurrentForegroundLocation(): Promise<LocationResult> {
  try {
    const servicesEnabled = await Location.hasServicesEnabledAsync();
    if (!servicesEnabled) {
      return {
        ok: false,
        errorReason: 'unavailable',
        errorMessage: 'Location services (GPS) are turned off. Please enable them or enter your address manually.',
      };
    }

    const existing = await Location.getForegroundPermissionsAsync();
    let status = existing.status;
    let canAskAgain = existing.canAskAgain;

    if (status !== 'granted') {
      const requested = await Location.requestForegroundPermissionsAsync();
      status = requested.status;
      canAskAgain = requested.canAskAgain;
    }

    if (status !== 'granted') {
      return {
        ok: false,
        errorReason: canAskAgain ? 'denied' : 'permanently_denied',
        errorMessage: canAskAgain
          ? 'Location permission was denied. You can retry or enter your address manually.'
          : 'Location permission is blocked in Android settings. Open App Settings to enable it or enter your address manually.',
      };
    }

    const position = await Promise.race([
      Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('LOCATION_TIMEOUT')), 12000),
      ),
    ]);

    const coords: Coordinates = {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
    };

    let address: LocationResult['address'];
    try {
      const geocoded = await Location.reverseGeocodeAsync({
        latitude: coords.latitude,
        longitude: coords.longitude,
      });
      const first = geocoded[0];
      if (first) {
        address = {
          houseNo: first.streetNumber ?? '',
          street: first.street ?? first.name ?? '',
          locality: first.district ?? first.subregion ?? '',
          city: first.city ?? first.subregion ?? '',
          state: first.region ?? '',
          pinCode: first.postalCode ?? '',
        };
      }
    } catch {
      // Coordinates remain valid even if reverse geocoding is unavailable
    }

    return { ok: true, coords, address };
  } catch (err) {
    const isTimeout = err instanceof Error && err.message === 'LOCATION_TIMEOUT';
    return {
      ok: false,
      errorReason: isTimeout ? 'timeout' : 'unknown',
      errorMessage: isTimeout
        ? 'Timed out while acquiring GPS signal. Please retry or type your address manually.'
        : 'Unable to fetch your current location right now. You can enter the address manually.',
    };
  }
}

export function calculateDistanceKm(a: Coordinates, b: Coordinates): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Math.max(1, Math.round(R * c));
}
