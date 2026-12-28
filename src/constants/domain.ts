import type {
  Coordinates,
  DemoTravellerOption,
  KycDocType,
  ParcelCategory,
  ParcelStatus,
  TravelMode,
} from '@/types/models';

export const DEMO_OTP_CODE = '123456';

export interface CityPreset {
  name: string;
  state: string;
  pinPrefix: string;
  coords: Coordinates;
}

export const CITY_PRESETS: readonly CityPreset[] = [
  { name: 'Bengaluru', state: 'Karnataka', pinPrefix: '560001', coords: { latitude: 12.9716, longitude: 77.5946 } },
  { name: 'Mumbai', state: 'Maharashtra', pinPrefix: '400001', coords: { latitude: 19.076, longitude: 72.8777 } },
  { name: 'Delhi', state: 'Delhi', pinPrefix: '110001', coords: { latitude: 28.6139, longitude: 77.209 } },
  { name: 'Hyderabad', state: 'Telangana', pinPrefix: '500001', coords: { latitude: 17.385, longitude: 78.4867 } },
  { name: 'Chennai', state: 'Tamil Nadu', pinPrefix: '600001', coords: { latitude: 13.0827, longitude: 80.2707 } },
  { name: 'Pune', state: 'Maharashtra', pinPrefix: '411001', coords: { latitude: 18.5204, longitude: 73.8567 } },
  { name: 'Kolkata', state: 'West Bengal', pinPrefix: '700001', coords: { latitude: 22.5726, longitude: 88.3639 } },
  { name: 'Ahmedabad', state: 'Gujarat', pinPrefix: '380001', coords: { latitude: 23.0225, longitude: 72.5714 } },
  { name: 'Jaipur', state: 'Rajasthan', pinPrefix: '302001', coords: { latitude: 26.9124, longitude: 75.7873 } },
  { name: 'Kochi', state: 'Kerala', pinPrefix: '682001', coords: { latitude: 9.9312, longitude: 76.2673 } },
  { name: 'Lucknow', state: 'Uttar Pradesh', pinPrefix: '226001', coords: { latitude: 26.8467, longitude: 80.9462 } },
  { name: 'Surat', state: 'Gujarat', pinPrefix: '395001', coords: { latitude: 21.1702, longitude: 72.8311 } },
  { name: 'Nagpur', state: 'Maharashtra', pinPrefix: '440001', coords: { latitude: 21.1458, longitude: 79.0882 } },
  { name: 'Indore', state: 'Madhya Pradesh', pinPrefix: '452001', coords: { latitude: 22.7196, longitude: 75.8577 } },
  { name: 'Bhopal', state: 'Madhya Pradesh', pinPrefix: '462001', coords: { latitude: 23.2599, longitude: 77.4126 } },
  { name: 'Chandigarh', state: 'Chandigarh', pinPrefix: '160001', coords: { latitude: 30.7333, longitude: 76.7794 } },
  { name: 'Coimbatore', state: 'Tamil Nadu', pinPrefix: '641001', coords: { latitude: 11.0168, longitude: 76.9558 } },
  { name: 'Visakhapatnam', state: 'Andhra Pradesh', pinPrefix: '530001', coords: { latitude: 17.6868, longitude: 83.2185 } },
  { name: 'Patna', state: 'Bihar', pinPrefix: '800001', coords: { latitude: 25.5941, longitude: 85.1376 } },
  { name: 'Bhubaneswar', state: 'Odisha', pinPrefix: '751001', coords: { latitude: 20.2961, longitude: 85.8245 } },
  { name: 'Guwahati', state: 'Assam', pinPrefix: '781001', coords: { latitude: 26.1445, longitude: 91.7362 } },
  { name: 'Thiruvananthapuram', state: 'Kerala', pinPrefix: '695001', coords: { latitude: 8.5241, longitude: 76.9366 } },
  { name: 'Vadodara', state: 'Gujarat', pinPrefix: '390001', coords: { latitude: 22.3072, longitude: 73.1812 } },
  { name: 'Mysuru', state: 'Karnataka', pinPrefix: '570001', coords: { latitude: 12.2958, longitude: 76.6394 } },
] as const;

export function findCityCoords(cityName: string): Coordinates {
  const lower = cityName.trim().toLowerCase();
  const match = CITY_PRESETS.find((c) => lower.includes(c.name.toLowerCase()));
  return match?.coords ?? { latitude: 19.076, longitude: 72.8777 };
}

export const PARCEL_CATEGORIES: readonly {
  value: ParcelCategory;
  label: string;
  description: string;
  icon: 'document-text-outline' | 'shirt-outline' | 'book-outline' | 'laptop-outline' | 'home-outline' | 'cube-outline';
}[] = [
  { value: 'documents', label: 'Documents', description: 'Letters, certificates & files', icon: 'document-text-outline' },
  { value: 'clothes', label: 'Clothes', description: 'Apparel & soft parcels', icon: 'shirt-outline' },
  { value: 'books', label: 'Books', description: 'Study material & paperbacks', icon: 'book-outline' },
  { value: 'electronics', label: 'Electronics', description: 'Small gadgets (battery restrictions apply)', icon: 'laptop-outline' },
  { value: 'household', label: 'Household', description: 'Non-perishable everyday items', icon: 'home-outline' },
  { value: 'other', label: 'Other Eligible', description: 'Permitted non-hazardous items', icon: 'cube-outline' },
] as const;

export const PROHIBITED_ITEMS: readonly string[] = [
  'Explosives, fireworks, flammable liquids or compressed gases',
  'Illegal drugs, narcotics, or unprescribed controlled substances',
  'Weapons, ammunition, or sharp dangerous objects',
  'Cash, jewellery, bullion, or unsealed high-value bearer instruments',
  'Perishable food, live animals, or hazardous biological material',
] as const;

export const TRAVEL_MODES: readonly {
  value: TravelMode;
  label: string;
  defaultCapacityKg: number;
  maxCapacityKg: number;
  needsVehicleDetails: boolean;
  icon: 'car-outline' | 'bicycle-outline' | 'bus-outline' | 'train-outline' | 'compass-outline';
}[] = [
  { value: 'car', label: 'Car', defaultCapacityKg: 15, maxCapacityKg: 35, needsVehicleDetails: true, icon: 'car-outline' },
  { value: 'bike', label: 'Bike', defaultCapacityKg: 4, maxCapacityKg: 8, needsVehicleDetails: true, icon: 'bicycle-outline' },
  { value: 'bus', label: 'Bus', defaultCapacityKg: 7, maxCapacityKg: 12, needsVehicleDetails: false, icon: 'bus-outline' },
  { value: 'train', label: 'Train', defaultCapacityKg: 10, maxCapacityKg: 20, needsVehicleDetails: false, icon: 'train-outline' },
  { value: 'other', label: 'Other', defaultCapacityKg: 5, maxCapacityKg: 15, needsVehicleDetails: false, icon: 'compass-outline' },
] as const;

export const WEEK_DAYS: readonly string[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export const KYC_DOC_OPTIONS: readonly {
  type: KycDocType;
  label: string;
  subtitle: string;
  sampleRef: string;
  needsBack: boolean;
}[] = [
  {
    type: 'aadhaar',
    label: 'Aadhaar Card',
    subtitle: 'Demo interface only — no real Aadhaar required',
    sampleRef: 'DEMO-XXXX-XXXX-4821',
    needsBack: true,
  },
  {
    type: 'driving_licence',
    label: 'Driving Licence',
    subtitle: 'Demo interface only — fictional sample ref',
    sampleRef: 'DL-DEMO-2026-0094',
    needsBack: true,
  },
  {
    type: 'pan',
    label: 'PAN Card',
    subtitle: 'Demo interface only — fictional sample ref',
    sampleRef: 'DEMOP0000X',
    needsBack: false,
  },
  {
    type: 'passport',
    label: 'Passport',
    subtitle: 'Demo interface only — fictional sample ref',
    sampleRef: 'DEMO-P009812',
    needsBack: true,
  },
] as const;

export const PARCEL_STATUS_META: Record<
  ParcelStatus,
  { label: string; tone: 'purple' | 'orange' | 'success' | 'warning' | 'error' | 'info' | 'neutral' }
> = {
  pending: { label: 'Pending Match', tone: 'warning' },
  matched: { label: 'Matched', tone: 'info' },
  pickup_pending: { label: 'Pickup Pending', tone: 'orange' },
  picked_up: { label: 'Picked Up', tone: 'purple' },
  in_transit: { label: 'In Transit', tone: 'purple' },
  arrived: { label: 'Arrived', tone: 'info' },
  delivered: { label: 'Delivered', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'error' },
};

export const DEMO_TRAVELLER_MATCHES: readonly DemoTravellerOption[] = [] as const;

export const DELIVERY_TIMING_OPTIONS: readonly string[] = [
  'Flexible (2–4 days)',
  'Standard (Next day)',
  'Urgent (Same day if matched)',
  'Weekend delivery preferred',
] as const;
