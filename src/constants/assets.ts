import type { ImageSourcePropType } from 'react-native';

export const BrandAssets = {
  logo: require('../../assets/images/brand/parcelkaro-logo.png') as ImageSourcePropType,
  googleLogo: require('../../assets/images/brand/google-g-logo.png') as ImageSourcePropType,
} as const;

export const OnboardingAssets = {
  welcomeParcel: require('../../assets/images/onboarding/01-welcome-parcel.png') as ImageSourcePropType,
  howItWorks: require('../../assets/images/onboarding/02-how-it-works.png') as ImageSourcePropType,
  sendParcel: require('../../assets/images/onboarding/03-send-parcel.png') as ImageSourcePropType,
  traveller: require('../../assets/images/onboarding/04-traveller.png') as ImageSourcePropType,
  verifiedShield: require('../../assets/images/onboarding/05-verified-shield.png') as ImageSourcePropType,
  liveTracking: require('../../assets/images/onboarding/06-live-tracking.png') as ImageSourcePropType,
  securePayments: require('../../assets/images/onboarding/07-secure-payments.png') as ImageSourcePropType,
  ecoDelivery: require('../../assets/images/onboarding/08-eco-delivery.png') as ImageSourcePropType,
  successBadge: require('../../assets/images/onboarding/09-success-badge.png') as ImageSourcePropType,
} as const;

export const FeatureAssets = {
  otpPhoneLock: require('../../assets/images/otp/otp-phone-lock.png') as ImageSourcePropType,
} as const;
