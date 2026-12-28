import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppInput } from '@/components/AppInput';
import { AppModal } from '@/components/AppModal';
import { ChipSelector } from '@/components/ChipSelector';
import { DemoLocationPicker } from '@/components/DemoLocationPicker';
import { CITY_PRESETS, findCityCoords } from '@/constants/domain';
import {
  openDeviceAppSettings,
  requestCurrentForegroundLocation,
} from '@/services/locationService';
import { Colors, Spacing, Typography } from '@/theme/tokens';
import type { Address } from '@/types/models';

interface AddressFormProps {
  value: Address;
  onChange: (next: Address) => void;
  errors?: Partial<Record<'houseNo' | 'street' | 'locality' | 'city' | 'state' | 'pinCode', string>>;
  showLabelField?: boolean;
}

export function AddressForm({
  value,
  onChange,
  errors,
  showLabelField = false,
}: AddressFormProps) {
  const [explainerOpen, setExplainerOpen] = useState(false);
  const [locLoading, setLocLoading] = useState(false);
  const [locNotice, setLocNotice] = useState<string | undefined>();
  const [permanentlyDenied, setPermanentlyDenied] = useState(false);

  const patch = (partial: Partial<Address>) => onChange({ ...value, ...partial });

  const handleUseLocation = async () => {
    setExplainerOpen(false);
    setLocNotice(undefined);
    setPermanentlyDenied(false);
    setLocLoading(true);
    try {
      const result = await requestCurrentForegroundLocation();
      if (!result.ok || !result.coords) {
        setPermanentlyDenied(result.errorReason === 'permanently_denied');
        setLocNotice(result.errorMessage ?? 'Could not fetch GPS location.');
        return;
      }

      onChange({
        ...value,
        houseNo: result.address?.houseNo || value.houseNo,
        street: result.address?.street || value.street,
        locality: result.address?.locality || value.locality,
        city: result.address?.city || value.city,
        state: result.address?.state || value.state,
        pinCode: result.address?.pinCode || value.pinCode,
        coordinates: result.coords,
        source: 'gps',
      });
      setLocNotice(
        result.address?.city
          ? `Location acquired (±${Math.round(result.coords.accuracy ?? 0)}m). Please verify or edit manually.`
          : 'GPS coordinates captured. Reverse geocoding was unavailable — fill address fields manually.',
      );
    } finally {
      setLocLoading(false);
    }
  };

  return (
    <View>
      <View style={styles.locationBox}>
        <AppButton
          label={locLoading ? 'Fetching Location...' : 'Use My Current Location'}
          variant="secondary"
          size="md"
          loading={locLoading}
          onPress={() => setExplainerOpen(true)}
          leftIcon={<Ionicons name="locate-outline" size={18} color={Colors.deepPurple} />}
        />
        {locNotice ? <Text style={styles.notice}>{locNotice}</Text> : null}
        {permanentlyDenied ? (
          <AppButton
            label="Open App Settings"
            variant="ghost"
            size="md"
            onPress={() => void openDeviceAppSettings()}
          />
        ) : null}
      </View>

      <DemoLocationPicker
        label="Quick City Selection (Demo Map)"
        selectedCity={value.city}
        selectedState={value.state}
        showDemoMapPreview={Boolean(value.city)}
        onSelectCity={(preset) => {
          patch({
            city: preset.name,
            state: preset.state,
            pinCode: value.pinCode || preset.pinPrefix,
            coordinates: preset.coords,
            source: 'demo_pin',
          });
        }}
      />

      <Text style={styles.quickLabel}>Popular cities</Text>
      <View style={styles.presetWrap}>
        <ChipSelector
          options={CITY_PRESETS.slice(0, 6).map((c) => ({ value: c.name, label: c.name }))}
          selected={value.city ? [value.city] : []}
          onToggle={(cityName) => {
            const preset = CITY_PRESETS.find((c) => c.name === cityName);
            patch({
              city: cityName,
              state: preset?.state ?? value.state,
              pinCode: value.pinCode || preset?.pinPrefix || '',
              coordinates: preset?.coords ?? findCityCoords(cityName),
              source: 'demo_pin',
            });
          }}
        />
      </View>

      {showLabelField ? (
        <AppInput
          label="Address Label"
          placeholder="Home, Office, Shop..."
          value={value.label}
          onChangeText={(label) => patch({ label })}
          leftIconName="bookmark-outline"
        />
      ) : null}

      <AppInput
        label="House / Flat Number *"
        placeholder="e.g. 14B, Sunrise Apartments"
        value={value.houseNo}
        onChangeText={(houseNo) => patch({ houseNo })}
        error={errors?.houseNo}
        leftIconName="home-outline"
      />

      <AppInput
        label="Street / Area *"
        placeholder="e.g. MG Road"
        value={value.street}
        onChangeText={(street) => patch({ street })}
        error={errors?.street}
        leftIconName="map-outline"
      />

      <AppInput
        label="Locality *"
        placeholder="e.g. Indiranagar"
        value={value.locality}
        onChangeText={(locality) => patch({ locality })}
        error={errors?.locality}
        leftIconName="business-outline"
      />

      <View style={styles.twoCol}>
        <View style={styles.col}>
          <AppInput
            label="City *"
            placeholder="City"
            value={value.city}
            onChangeText={(city) => patch({ city })}
            error={errors?.city}
          />
        </View>
        <View style={styles.col}>
          <AppInput
            label="State *"
            placeholder="State"
            value={value.state}
            onChangeText={(state) => patch({ state })}
            error={errors?.state}
          />
        </View>
      </View>

      <AppInput
        label="PIN Code *"
        placeholder="6-digit PIN code"
        value={value.pinCode}
        onChangeText={(pinCode) => patch({ pinCode: pinCode.replace(/\D/g, '').slice(0, 6) })}
        error={errors?.pinCode}
        keyboardType="number-pad"
        maxLength={6}
        leftIconName="pin-outline"
      />

      <AppInput
        label="Landmark (Optional)"
        placeholder="Near metro station, park..."
        value={value.landmark ?? ''}
        onChangeText={(landmark) => patch({ landmark })}
        leftIconName="flag-outline"
      />

      <AppModal
        visible={explainerOpen}
        title="Allow Foreground Location?"
        description="Parcelkaro only checks your location once when you tap this button to help prefill your address. We never track in the background without your explicit consent."
        onClose={() => setExplainerOpen(false)}
      >
        <View style={styles.modalActions}>
          <AppButton label="Continue & Allow" onPress={() => void handleUseLocation()} />
          <AppButton
            label="Enter Manually Instead"
            variant="ghost"
            size="md"
            onPress={() => setExplainerOpen(false)}
          />
        </View>
      </AppModal>
    </View>
  );
}

const styles = StyleSheet.create({
  locationBox: {
    marginBottom: Spacing.md,
    gap: Spacing.xs,
  },
  notice: {
    ...Typography.caption,
    color: Colors.secondaryText,
    textAlign: 'center',
  },
  quickLabel: {
    ...Typography.caption,
    color: Colors.secondaryText,
    marginBottom: Spacing.sm,
  },
  presetWrap: {
    marginBottom: Spacing.lg,
  },
  twoCol: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  col: {
    flex: 1,
  },
  modalActions: {
    gap: Spacing.sm,
  },
});
