import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AddressForm,
  AppButton,
  AppCard,
  AppHeader,
  EmptyState,
  StatusBadge,
} from '@/components';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { Colors, Spacing, Typography } from '@/theme/tokens';
import type { Address } from '@/types/models';

export default function SavedAddressesScreen() {
  const { senderProfile, saveSenderAddress, deleteSenderAddress } = useParcelkaroData();
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<Address>(() => ({
    id: `addr-${Date.now()}`,
    label: 'Office',
    houseNo: '',
    street: '',
    locality: '',
    city: '',
    state: '',
    pinCode: '',
    source: 'manual',
  }));
  const [error, setError] = useState<string | undefined>();

  const handleSave = async () => {
    if (!draft.city.trim() || !draft.locality.trim() || draft.pinCode.replace(/\D/g, '').length !== 6) {
      setError('Enter locality, city, and a valid 6-digit PIN code.');
      return;
    }
    setError(undefined);
    await saveSenderAddress({ ...draft, id: `addr-${Date.now()}` }, true);
    setAdding(false);
    setDraft({
      id: `addr-${Date.now()}`,
      label: 'Home',
      houseNo: '',
      street: '',
      locality: '',
      city: '',
      state: '',
      pinCode: '',
      source: 'manual',
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader
        title="Saved Addresses"
        onBack={() => router.back()}
        rightAction={
          !adding ? (
            <Pressable onPress={() => setAdding(true)} hitSlop={8}>
              <Text style={styles.addLink}>+ Add</Text>
            </Pressable>
          ) : undefined
        }
      />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {adding ? (
          <AppCard style={styles.gapMd}>
            <AddressForm value={draft} onChange={setDraft} showLabelField />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <AppButton label="Save Address" onPress={() => void handleSave()} />
            <AppButton label="Cancel" variant="ghost" size="md" onPress={() => setAdding(false)} />
          </AppCard>
        ) : senderProfile.savedAddresses.length === 0 ? (
          <AppCard>
            <EmptyState
              iconName="bookmark-outline"
              title="No saved addresses yet"
              description="Add frequent pickup addresses to speed up parcel booking."
              actionLabel="Add Address"
              onAction={() => setAdding(true)}
            />
          </AppCard>
        ) : (
          <View style={styles.gapMd}>
            {senderProfile.savedAddresses.map((addr) => (
              <AppCard key={addr.id} style={styles.gapXs}>
                <View style={styles.rowHead}>
                  <Text style={styles.label}>{addr.label}</Text>
                  <View style={styles.rowActions}>
                    {addr.isDefault ? <StatusBadge label="Default" tone="success" /> : null}
                    <Pressable onPress={() => void deleteSenderAddress(addr.id)} hitSlop={8}>
                      <Ionicons name="trash-outline" size={18} color={Colors.error} />
                    </Pressable>
                  </View>
                </View>
                <Text style={styles.body}>
                  {addr.houseNo}, {addr.street}, {addr.locality}
                </Text>
                <Text style={styles.muted}>
                  {addr.city}, {addr.state} - {addr.pinCode}
                </Text>
                {!addr.isDefault ? (
                  <Pressable onPress={() => void saveSenderAddress(addr, true)} style={styles.setDef}>
                    <Text style={styles.addLink}>Set as Default</Text>
                  </Pressable>
                ) : null}
              </AppCard>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, gap: Spacing.md, paddingBottom: Spacing.xxl },
  gapMd: { gap: Spacing.md },
  gapXs: { gap: 4 },
  addLink: { ...Typography.label, color: Colors.primaryPurple },
  rowHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  label: { ...Typography.subheading, color: Colors.mainText },
  body: { ...Typography.bodyMedium, color: Colors.mainText },
  muted: { ...Typography.caption, color: Colors.secondaryText },
  setDef: { paddingTop: Spacing.xs },
  error: { ...Typography.caption, color: Colors.error },
});
