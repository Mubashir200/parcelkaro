import { CITY_PRESETS } from '@/constants/domain';
import { isTestOtpEnabled } from '@/services/otpService';
import type { Address, ContactPreference, ParcelCategory, TravelMode } from '@/types/models';

/**
 * Dev/Preview-only autofill presets for test accounts (matched by email AFTER real Supabase login).
 *
 * SECURITY:
 * - NO passwords are stored here or anywhere in source code / Git.
 * - Completely disabled in production builds via isTestOtpEnabled().
 * - Never grants real KYC approval or real SMS verification.
 */
export const TEST_SENDER_EMAIL = 'sender.test@parcelkaro.local';
export const TEST_TRAVELLER_EMAIL = 'traveller.test@parcelkaro.local';

function normalize(email: string | null | undefined): string {
  return (email ?? '').trim().toLowerCase();
}

export function isTestSenderAccount(email: string | null | undefined): boolean {
  return isTestOtpEnabled() && normalize(email) === TEST_SENDER_EMAIL;
}

export function isTestTravellerAccount(email: string | null | undefined): boolean {
  return isTestOtpEnabled() && normalize(email) === TEST_TRAVELLER_EMAIL;
}

export function isTestWizardAccount(email: string | null | undefined): boolean {
  return isTestSenderAccount(email) || isTestTravellerAccount(email);
}

export interface TestSenderPreset {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  address: Address;
  preferredCategories: ParcelCategory[];
  contactPreference: ContactPreference;
}

export interface TestTravellerPreset {
  fullName: string;
  email: string;
  phone: string;
  travelMode: TravelMode;
  vehicleType: string;
  vehicleRegMasked: string;
  maxCapacityKg: number;
  serviceAreas: string[];
  homeAddress: Address;
  maxDeliveryDistanceKm: number;
  preferredCategories: ParcelCategory[];
  availableDays: string[];
}

export function getTestSenderPreset(email: string | null | undefined): TestSenderPreset | null {
  if (!isTestSenderAccount(email)) return null;
  const blr = CITY_PRESETS.find((c) => c.name === 'Bengaluru') ?? CITY_PRESETS[0];
  return {
    fullName: 'Test Sender',
    email: TEST_SENDER_EMAIL,
    phone: '9876543210',
    dateOfBirth: '1999-05-14',
    address: {
      id: 'test-sender-addr',
      label: 'Home',
      houseNo: '14B',
      street: '100 Feet Road',
      locality: 'Indiranagar',
      city: blr?.name ?? 'Bengaluru',
      state: blr?.state ?? 'Karnataka',
      pinCode: '560038',
      landmark: 'Near Metro Station',
      coordinates: blr?.coords,
      source: 'demo_pin',
    },
    preferredCategories: ['documents', 'clothes', 'books'],
    contactPreference: 'in_app',
  };
}

export function getTestTravellerPreset(
  email: string | null | undefined,
): TestTravellerPreset | null {
  if (!isTestTravellerAccount(email)) return null;
  const hyd = CITY_PRESETS.find((c) => c.name === 'Hyderabad') ?? CITY_PRESETS[0];
  return {
    fullName: 'Test Traveller',
    email: TEST_TRAVELLER_EMAIL,
    phone: '9876501234',
    travelMode: 'car',
    vehicleType: 'Sedan',
    vehicleRegMasked: 'TS-09-TEST-01',
    maxCapacityKg: 12,
    serviceAreas: ['Hyderabad', 'Bengaluru', 'Pune'],
    homeAddress: {
      id: 'test-traveller-addr',
      label: 'Home Base',
      houseNo: '202',
      street: 'Cyber Towers Road',
      locality: 'Madhapur',
      city: hyd?.name ?? 'Hyderabad',
      state: hyd?.state ?? 'Telangana',
      pinCode: '500081',
      landmark: 'Near Hitech City Metro',
      coordinates: hyd?.coords,
      source: 'demo_pin',
    },
    maxDeliveryDistanceKm: 500,
    preferredCategories: ['documents', 'books', 'clothes'],
    availableDays: ['Mon', 'Wed', 'Fri', 'Sat'],
  };
}
