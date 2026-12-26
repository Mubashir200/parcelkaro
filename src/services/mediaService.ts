import * as ImagePicker from 'expo-image-picker';

export interface MediaPickResult {
  ok: boolean;
  uri?: string;
  cancelled?: boolean;
  permanentlyDenied?: boolean;
  error?: string;
}

export async function pickImageFromGallery(): Promise<MediaPickResult> {
  try {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (perm.status !== 'granted') {
      return {
        ok: false,
        permanentlyDenied: !perm.canAskAgain,
        error: perm.canAskAgain
          ? 'Gallery permission was denied.'
          : 'Gallery permission is blocked in Android settings. Open App Settings to enable it.',
      };
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.75,
    });

    if (result.canceled || !result.assets[0]?.uri) {
      return { ok: false, cancelled: true };
    }

    return { ok: true, uri: result.assets[0].uri };
  } catch {
    return { ok: false, error: 'Could not open the photo picker right now.' };
  }
}

export async function captureImageFromCamera(): Promise<MediaPickResult> {
  try {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (perm.status !== 'granted') {
      return {
        ok: false,
        permanentlyDenied: !perm.canAskAgain,
        error: perm.canAskAgain
          ? 'Camera permission was denied.'
          : 'Camera permission is blocked in Android settings. Open App Settings to enable it.',
      };
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
    });

    if (result.canceled || !result.assets[0]?.uri) {
      return { ok: false, cancelled: true };
    }

    return { ok: true, uri: result.assets[0].uri };
  } catch {
    return { ok: false, error: 'Camera is unavailable on this device or emulator.' };
  }
}
