import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppModal } from '@/components/AppModal';
import { openDeviceAppSettings } from '@/services/locationService';
import { captureImageFromCamera, pickImageFromGallery } from '@/services/mediaService';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

interface ProfilePhotoSheetProps {
  visible: boolean;
  currentUri?: string | null;
  isDemo: boolean;
  onClose: () => void;
  onSavePhoto: (localUri: string) => Promise<{ ok: boolean; error?: string }>;
  onRemovePhoto: () => Promise<{ ok: boolean; error?: string }>;
}

export function ProfilePhotoSheet({
  visible,
  currentUri,
  isDemo,
  onClose,
  onSavePhoto,
  onRemovePhoto,
}: ProfilePhotoSheetProps) {
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [permDenied, setPermDenied] = useState(false);

  const resetAndClose = () => {
    setPreviewUri(null);
    setError(undefined);
    setPermDenied(false);
    onClose();
  };

  const handleGallery = async () => {
    setError(undefined);
    setPermDenied(false);
    const res = await pickImageFromGallery();
    if (res.ok && res.uri) {
      setPreviewUri(res.uri);
    } else if (!res.cancelled) {
      setPermDenied(Boolean(res.permanentlyDenied));
      setError(res.error ?? 'Could not pick an image.');
    }
  };

  const handleCamera = async () => {
    setError(undefined);
    setPermDenied(false);
    const res = await captureImageFromCamera();
    if (res.ok && res.uri) {
      setPreviewUri(res.uri);
    } else if (!res.cancelled) {
      setPermDenied(Boolean(res.permanentlyDenied));
      setError(res.error ?? 'Camera is unavailable.');
    }
  };

  const handleSave = async () => {
    if (!previewUri) return;
    setError(undefined);
    setBusy(true);
    try {
      const res = await onSavePhoto(previewUri);
      if (!res.ok) {
        setError(res.error ?? 'Could not save your profile photo.');
        return;
      }
      resetAndClose();
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    setError(undefined);
    setBusy(true);
    try {
      const res = await onRemovePhoto();
      if (!res.ok) {
        setError(res.error ?? 'Could not remove your profile photo.');
        return;
      }
      resetAndClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppModal
      visible={visible}
      title="Edit Profile Photo"
      description={
        isDemo
          ? 'Saved locally in Demo Mode across both dashboards and profiles.'
          : 'Uploaded securely to your private Supabase Storage folder.'
      }
      onClose={resetAndClose}
    >
      {previewUri ? (
        <View style={styles.previewWrap}>
          <Image source={{ uri: previewUri }} style={styles.previewImage} resizeMode="cover" />
          <Text style={styles.previewHint}>Preview before saving</Text>
          <View style={styles.actions}>
            <AppButton label="Save Photo" loading={busy} onPress={() => void handleSave()} />
            <AppButton
              label="Choose Another"
              variant="secondary"
              size="md"
              disabled={busy}
              onPress={() => setPreviewUri(null)}
            />
          </View>
        </View>
      ) : (
        <View style={styles.actions}>
          <AppButton
            label="Choose from Gallery"
            variant="secondary"
            size="md"
            disabled={busy}
            onPress={() => void handleGallery()}
            leftIcon={<Ionicons name="images-outline" size={18} color={Colors.deepPurple} />}
          />
          <AppButton
            label="Take a Photo"
            variant="outline"
            size="md"
            disabled={busy}
            onPress={() => void handleCamera()}
            leftIcon={<Ionicons name="camera-outline" size={18} color={Colors.primaryPurple} />}
          />
          {currentUri ? (
            <AppButton
              label="Remove Photo"
              variant="danger"
              size="md"
              loading={busy}
              onPress={() => void handleRemove()}
              leftIcon={<Ionicons name="trash-outline" size={18} color={Colors.white} />}
            />
          ) : null}
          <AppButton label="Cancel" variant="ghost" size="md" onPress={resetAndClose} />
        </View>
      )}

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          {permDenied ? (
            <AppButton
              label="Open App Settings"
              variant="ghost"
              size="md"
              onPress={() => void openDeviceAppSettings()}
            />
          ) : null}
        </View>
      ) : null}
    </AppModal>
  );
}

const styles = StyleSheet.create({
  previewWrap: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  previewImage: {
    width: 148,
    height: 148,
    borderRadius: 74,
    borderWidth: 3,
    borderColor: Colors.primaryPurple,
  },
  previewHint: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  actions: {
    width: '100%',
    gap: Spacing.sm,
  },
  errorBox: {
    marginTop: Spacing.md,
    backgroundColor: Colors.errorSoft,
    padding: Spacing.sm,
    borderRadius: Radius.md,
    gap: Spacing.xs,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.error,
    textAlign: 'center',
  },
});
