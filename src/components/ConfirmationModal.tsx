import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppModal } from '@/components/AppModal';
import { Spacing } from '@/theme/tokens';

interface ConfirmationModalProps {
  visible: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmationModal({
  visible,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmationModalProps) {
  return (
    <AppModal
      visible={visible}
      title={title}
      description={description}
      onClose={onCancel}
    >
      <View style={styles.actions}>
        <AppButton
          label={confirmLabel}
          variant={danger ? 'danger' : 'primary'}
          loading={loading}
          onPress={onConfirm}
        />
        <AppButton
          label={cancelLabel}
          variant="ghost"
          size="md"
          disabled={loading}
          onPress={onCancel}
        />
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: Spacing.sm,
  },
});
