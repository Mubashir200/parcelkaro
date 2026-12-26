import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

interface UploadCardProps {
  title: string;
  subtitle?: string;
  imageUri?: string | null;
  sampleSource?: ImageSourcePropType;
  usesSample?: boolean;
  onUpload: () => void;
  onUseSample?: () => void;
  onRemove?: () => void;
  sampleButtonLabel?: string;
}

export function UploadCard({
  title,
  subtitle,
  imageUri,
  sampleSource,
  usesSample = false,
  onUpload,
  onUseSample,
  onRemove,
  sampleButtonLabel = 'Use Demo Sample',
}: UploadCardProps) {
  const hasPreview = Boolean(imageUri || (usesSample && sampleSource));

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}

      {hasPreview ? (
        <View style={styles.previewBox}>
          <Image
            source={imageUri ? { uri: imageUri } : sampleSource}
            style={styles.previewImage}
            resizeMode="cover"
          />
          {usesSample && !imageUri ? (
            <View style={styles.sampleRibbon}>
              <Text style={styles.sampleRibbonText}>DEMO SAMPLE</Text>
            </View>
          ) : null}
          <View style={styles.previewActions}>
            <Pressable style={styles.actionPill} onPress={onUpload}>
              <Ionicons name="refresh-outline" size={14} color={Colors.deepPurple} />
              <Text style={styles.actionText}>Replace</Text>
            </Pressable>
            {onRemove ? (
              <Pressable style={[styles.actionPill, styles.removePill]} onPress={onRemove}>
                <Ionicons name="trash-outline" size={14} color={Colors.error} />
                <Text style={[styles.actionText, styles.removeText]}>Remove</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : (
        <View style={styles.emptyBox}>
          <Ionicons name="cloud-upload-outline" size={32} color={Colors.primaryPurple} />
          <View style={styles.emptyBtns}>
            <AppButton label="Upload Image" size="md" onPress={onUpload} />
            {onUseSample ? (
              <AppButton
                label={sampleButtonLabel}
                size="md"
                variant="secondary"
                onPress={onUseSample}
              />
            ) : null}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  title: {
    ...Typography.subheading,
    color: Colors.mainText,
  },
  subtitle: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  emptyBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.lavenderBorder,
    borderRadius: Radius.lg,
    backgroundColor: '#FAF8FF',
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  emptyBtns: {
    width: '100%',
    gap: Spacing.sm,
  },
  previewBox: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    backgroundColor: Colors.background,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: 170,
  },
  sampleRibbon: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    backgroundColor: Colors.orangeAccent,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  sampleRibbonText: {
    ...Typography.micro,
    color: Colors.white,
  },
  previewActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.sm,
    justifyContent: 'flex-end',
    backgroundColor: Colors.white,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.lightLavender,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  removePill: {
    backgroundColor: Colors.errorSoft,
  },
  actionText: {
    ...Typography.caption,
    color: Colors.deepPurple,
    fontWeight: '600',
  },
  removeText: {
    color: Colors.error,
  },
});
