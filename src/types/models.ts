import type { UserRole } from '@/types/app';

export type Coordinates = {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
};

export interface Address {
  id: string;
  label: string;
  houseNo: string;
  street: string;
  locality: string;
  city: string;
  state: string;
  pinCode: string;
  landmark?: string;
  coordinates?: Coordinates | null;
  isDefault?: boolean;
  source?: 'manual' | 'gps' | 'demo_pin';
}

export type ParcelCategory =
  | 'documents'
  | 'clothes'
  | 'books'
  | 'electronics'
  | 'household'
  | 'other';

export type TravelMode = 'car' | 'bike' | 'bus' | 'train' | 'other';

export type KycStatus =
  | 'not_started'
  | 'in_progress'
  | 'submitted_demo'
  | 'pending_demo'
  | 'completed_demo';

export type KycDocType = 'aadhaar' | 'driving_licence' | 'pan' | 'passport';

export type ParcelStatus =
  | 'pending'
  | 'matched'
  | 'pickup_pending'
  | 'picked_up'
  | 'in_transit'
  | 'arrived'
  | 'delivered'
  | 'cancelled';

export type TripStatus = 'active' | 'in_progress' | 'completed' | 'cancelled';

export type PaymentStatus = 'pending_demo' | 'paid_demo' | 'failed_demo' | 'refunded_demo';

export type NotificationType =
  | 'booking'
  | 'match'
  | 'pickup'
  | 'transit'
  | 'delivery'
  | 'trip'
  | 'kyc'
  | 'payment'
  | 'system';

export type ContactPreference = 'in_app' | 'phone' | 'email';

export interface NotificationPrefs {
  parcelUpdates: boolean;
  messages: boolean;
  promotions: boolean;
}

export interface SenderProfile {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  phoneVerified: boolean;
  phoneVerificationMode: 'none' | 'demo' | 'live';
  photoUri?: string | null;
  dateOfBirth?: string;
  address: Address | null;
  savedAddresses: Address[];
  preferredCategories: ParcelCategory[];
  contactPreference: ContactPreference;
  notifications: NotificationPrefs;
  setupStep: number;
  setupCompleted: boolean;
  updatedAt: string;
}

export interface KycRecord {
  status: KycStatus;
  selectedDocType: KycDocType | null;
  sampleHolderName: string;
  sampleMaskedRef: string;
  sampleDob: string;
  frontImageUri?: string | null;
  backImageUri?: string | null;
  frontUsesSample: boolean;
  backUsesSample: boolean;
  selfieImageUri?: string | null;
  selfieUsesPlaceholder: boolean;
  currentStep: number;
  submittedAt?: string | null;
  completedAt?: string | null;
  isSimulated: boolean;
}

export interface TravellerProfile {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  phoneVerified: boolean;
  phoneVerificationMode: 'none' | 'demo' | 'live';
  photoUri?: string | null;
  dateOfBirth?: string;
  travelMode: TravelMode;
  vehicleType: string;
  vehicleRegMasked: string;
  preferredCategories: ParcelCategory[];
  maxCapacityKg: number;
  serviceAreas: string[];
  homeAddress: Address | null;
  maxDeliveryDistanceKm: number;
  availableDays: string[];
  generalNotes: string;
  notifications: NotificationPrefs;
  available: boolean;
  setupStep: number;
  setupCompleted: boolean;
  kyc: KycRecord;
  updatedAt: string;
}

export interface ParcelDimensions {
  lengthCm: number;
  widthCm: number;
  heightCm: number;
}

export interface RecipientInfo {
  name: string;
  phone: string;
  landmark?: string;
}

export interface PriceBreakdown {
  baseFare: number;
  distanceCharge: number;
  weightCharge: number;
  fragileFee: number;
  platformFee: number;
  gstEstimate: number;
  total: number;
  travellerPayout: number;
  distanceKm: number;
  isIndicative: boolean;
}

export interface TrackingEvent {
  id: string;
  parcelId: string;
  type: ParcelStatus | 'created' | 'payment' | 'note';
  title: string;
  description: string;
  locationLabel?: string;
  timestamp: string;
  isSimulated: boolean;
}

export interface Parcel {
  id: string;
  reference: string;
  senderId: string;
  senderName: string;
  travellerId: string | null;
  travellerName: string | null;
  travellerMode: TravelMode | null;
  pickupAddress: Address;
  destinationAddress: Address;
  recipient: RecipientInfo;
  category: ParcelCategory;
  description: string;
  weightKg: number;
  dimensions: ParcelDimensions;
  fragile: boolean;
  specialInstructions: string;
  pickupInstructions: string;
  deliveryInstructions: string;
  preferredTiming: string;
  images: string[];
  price: PriceBreakdown;
  paymentStatus: PaymentStatus;
  status: ParcelStatus;
  pickupOtpDemo: string;
  deliveryOtpDemo: string;
  createdAt: string;
  updatedAt: string;
  estimatedDelivery?: string;
  isDemo: boolean;
}

export interface Trip {
  id: string;
  reference: string;
  travellerId: string;
  travellerName: string;
  originCity: string;
  originAddress: string;
  originCoords?: Coordinates | null;
  destinationCity: string;
  destinationAddress: string;
  destinationCoords?: Coordinates | null;
  departureIso: string;
  arrivalIso: string;
  travelMode: TravelMode;
  vehicleType: string;
  maxCapacityKg: number;
  availableCapacityKg: number;
  acceptedCategories: ParcelCategory[];
  acceptsFragile: boolean;
  suggestedFee: number;
  notes: string;
  distanceKm: number;
  status: TripStatus;
  createdAt: string;
  isDemo: boolean;
}

export interface Delivery {
  id: string;
  parcelId: string;
  parcelReference: string;
  travellerId: string;
  travellerName: string;
  status: ParcelStatus;
  pickupOtpVerified: boolean;
  deliveryOtpVerified: boolean;
  transitProgressPct: number;
  stepIndex: number;
  declinedBy?: string[];
  completedAt?: string | null;
  earningsAmount: number;
  updatedAt: string;
  isDemo: boolean;
}

export interface AppNotification {
  id: string;
  userId: string;
  roleScope: UserRole | 'all';
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  timestamp: string;
  relatedId?: string;
  isSimulated: boolean;
}

export interface PaymentRecord {
  id: string;
  parcelId: string;
  parcelReference: string;
  amount: number;
  method: 'upi_demo' | 'card_demo' | 'wallet_demo' | 'cod_demo';
  status: PaymentStatus;
  timestamp: string;
  receiptNo: string;
  isSimulated: true;
}

export interface DemoTravellerOption {
  id: string;
  name: string;
  travelMode: TravelMode;
  originCity: string;
  destinationCity: string;
  availableCapacityKg: number;
  sampleRating: number;
  sampleTrips: number;
  departureLabel: string;
  isDemo: true;
}

export interface DemoStoreState {
  version: number;
  senderProfiles: Record<string, SenderProfile>;
  travellerProfiles: Record<string, TravellerProfile>;
  parcels: Parcel[];
  trips: Trip[];
  deliveries: Delivery[];
  trackingEvents: TrackingEvent[];
  notifications: AppNotification[];
  payments: PaymentRecord[];
  declinedParcelIds: string[];
  lastResetAt: string;
}

export interface AdminOverviewStats {
  totalUsers: number;
  totalSenders: number;
  totalTravellers: number;
  pendingKycCount: number;
  totalParcels: number;
  activeDeliveries: number;
  completedDeliveries: number;
  totalTrips: number;
  demoRevenueTotal: number;
}

export interface RealtimeEvent {
  type:
    | 'parcel_created'
    | 'parcel_matched'
    | 'parcel_updated'
    | 'trip_published'
    | 'delivery_updated'
    | 'availability_changed'
    | 'payment_updated'
    | 'notification_created';
  entityId?: string;
  timestamp: string;
  source: 'demo' | 'live';
}
