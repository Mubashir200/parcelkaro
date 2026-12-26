import type { ConfigContext, ExpoConfig } from 'expo/config';

const EAS_PROJECT_ID = process.env.EXPO_PUBLIC_EAS_PROJECT_ID ?? '';
const IS_DEV_BUILD = (process.env.APP_ENV ?? 'development') === 'development';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Parcelkaro',
  slug: 'parcelkaro',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/brand/parcelkaro-app-icon.png',
  scheme: 'parcelkaro',
  userInterfaceStyle: 'light',
  backgroundColor: '#F7F6FC',
  // Prevent automatic remote OTA update downloads during development builds.
  // Preview and production builds retain OTA update capability when configured.
  updates: IS_DEV_BUILD
    ? {
        enabled: false,
        checkAutomatically: 'NEVER',
        fallbackToCacheTimeout: 0,
      }
    : {
        enabled: true,
        checkAutomatically: 'ON_LOAD',
        fallbackToCacheTimeout: 0,
      },
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.parcelkaro.app',
  },
  android: {
    package: 'com.parcelkaro.app',
    versionCode: 1,
    adaptiveIcon: {
      foregroundImage: './assets/images/brand/parcelkaro-adaptive-icon.png',
      backgroundColor: '#FFFFFF',
    },
    softwareKeyboardLayoutMode: 'resize',
    permissions: [
      'android.permission.INTERNET',
      'android.permission.CAMERA',
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.ACCESS_FINE_LOCATION',
    ],
    intentFilters: [
      {
        action: 'VIEW',
        autoVerify: false,
        data: [
          {
            scheme: 'parcelkaro',
            host: 'auth',
            pathPrefix: '/callback',
          },
        ],
        category: ['BROWSABLE', 'DEFAULT'],
      },
    ],
  },
  plugins: [
    'expo-router',
    'expo-status-bar',
    'expo-font',
    [
      'expo-splash-screen',
      {
        image: './assets/images/brand/parcelkaro-logo.png',
        imageWidth: 200,
        resizeMode: 'contain',
        backgroundColor: '#F7F6FC',
        dark: {
          image: './assets/images/brand/parcelkaro-logo.png',
          backgroundColor: '#F7F6FC',
        },
        android: {
          image: './assets/images/brand/parcelkaro-logo.png',
          imageWidth: 200,
          resizeMode: 'contain',
          backgroundColor: '#F7F6FC',
          dark: {
            image: './assets/images/brand/parcelkaro-logo.png',
            backgroundColor: '#F7F6FC',
          },
        },
      },
    ],
    'expo-web-browser',
    [
      'expo-camera',
      {
        cameraPermission:
          'Parcelkaro uses your camera only when you choose to take parcel photos, delivery evidence, or KYC verification selfies.',
        recordAudioAndroid: false,
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission:
          'Parcelkaro uses your photo library only when you choose to upload parcel photos or required verification documents.',
      },
    ],
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'Parcelkaro uses your location only when you open route or tracking features.',
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    router: {
      origin: false,
    },
    ...(EAS_PROJECT_ID ? { eas: { projectId: EAS_PROJECT_ID } } : {}),
  },
});
