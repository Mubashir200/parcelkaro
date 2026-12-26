import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { AppModal } from '@/components/AppModal';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import { validateFullName } from '@/utils/validation';

interface EditProfileModalProps {
  visible: boolean;
  fullName: string;
  email: string;
  phone: string;
  isDemo: boolean;
  onClose: () => void;
  onSave: (patch: { fullName: string; phone: string }) => Promise<{ ok: boolean; error?: string }>;
}

function EditProfileForm({
  fullName,
  email,
  phone,
  onClose,
  onSave,
}: Omit<EditProfileModalProps, 'visible' | 'isDemo'>) {
  const [name, setName] = useState(fullName);
  const [phoneInput, setPhoneInput] = useState(phone);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const handleSave = async () => {
    setError(undefined);
    const nCheck = validateFullName(name);
    if (!nCheck.valid) return setError(nCheck.error);
    const digits = phoneInput.replace(/\D/g, '');
    if (digits.length > 0 && digits.length !== 10) {
      return setError('Enter a valid 10-digit mobile number or leave blank.');
    }

    setBusy(true);
    try {
      const res = await onSave({ fullName: name.trim(), phone: digits });
      if (!res.ok) {
        setError(res.error ?? 'Could not save changes. Please retry.');
        return;
      }
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <AppInput
        label="Full Name *"
        value={name}
        onChangeText={setName}
        leftIconName="person-outline"
      />
      <AppInput
        label="Email Address (Read-only)"
        value={email}
        editable={false}
        leftIconName="mail-outline"
        helperText="Use Supabase Auth email change flow to update login email."
      />
      <AppInput
        label="Phone Number"
        value={phoneInput}
        onChangeText={(t) => setPhoneInput(t.replace(/\D/g, '').slice(0, 10))}
        keyboardType="phone-pad"
        maxLength={10}
        placeholder="10-digit mobile number"
        leftIconName="call-outline"
      />

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        <AppButton label="Save Changes" loading={busy} onPress={() => void handleSave()} />
        <AppButton label="Cancel" variant="ghost" size="md" disabled={busy} onPress={onClose} />
      </View>
    </>
  );
}

export function EditProfileModal({
  visible,
  fullName,
  email,
  phone,
  isDemo,
  onClose,
  onSave,
}: EditProfileModalProps) {
  return (
    <AppModal
      visible={visible}
      title="Personal Information"
      description={
        isDemo
          ? 'Updates your local Demo profile across both roles.'
          : 'Updates your Supabase profile. Auth email changes require verification.'
      }
      onClose={onClose}
    >
      {visible ? (
        <EditProfileForm
          key={`${fullName}|${phone}`}
          fullName={fullName}
          email={email}
          phone={phone}
          onClose={onClose}
          onSave={onSave}
        />
      ) : null}
    </AppModal>
  );
}

const styles = StyleSheet.create({
  errorBox: {
    backgroundColor: Colors.errorSoft,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.error,
    textAlign: 'center',
  },
  actions: {
    gap: Spacing.xs,
  },
});
