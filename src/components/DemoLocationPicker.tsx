import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RouteMapCard } from '@/components/RouteMapCard';
import { StatusBadge } from '@/components/StatusBadge';
import { CITY_PRESETS, type CityPreset } from '@/constants/domain';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

/**
 * DEMO MAP & searchable city picker (Google Maps integration deferred).
 *
 * Provider boundary: replace CITY_PRESETS filtering with Google Places Autocomplete
 * + Google Maps SDK when live Maps credentials are configured.
 * Zero fake live GPS, zero fake traffic, zero unnecessary location permission prompts.
 */
interface DemoLocationPickerProps {
  label?: string;
  selectedCity: string;
  selectedState?: string;
  onSelectCity: (city: CityPreset) => void;
  showDemoMapPreview?: boolean;
  previewDestinationCity?: string;
}

export function DemoLocationPicker({
  label = 'Select Indian City (Demo Map)',
  selectedCity,
  selectedState,
  onSelectCity,
  showDemoMapPreview = false,
  previewDestinationCity,
}: DemoLocationPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CITY_PRESETS;
    return CITY_PRESETS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.state.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text style={styles.label}>{label}</Text>
        <StatusBadge label="DEMO MAP" tone="orange" iconName="map-outline" />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selectedCity || 'Not selected'}`}
        onPress={() => {
          setQuery('');
          setOpen(true);
        }}
        style={({ pressed }) => [styles.trigger, pressed && styles.pressed]}
      >
        <View style={styles.iconWrap}>
          <Ionicons name="search-outline" size={18} color={Colors.primaryPurple} />
        </View>
        <View style={styles.triggerCopy}>
          <Text style={selectedCity ? styles.selectedText : styles.placeholderText}>
            {selectedCity || 'Search & choose a city...'}
          </Text>
          {selectedCity ? (
            <Text style={styles.stateHint}>
              {selectedState || 'India'} · Demo city pin (no live GPS)
            </Text>
          ) : (
            <Text style={styles.stateHint}>24 Indian cities available</Text>
          )}
        </View>
        <Ionicons name="chevron-down" size={18} color={Colors.secondaryText} />
      </Pressable>

      {showDemoMapPreview && selectedCity ? (
        <RouteMapCard
          originCity={selectedCity}
          destinationCity={previewDestinationCity || selectedCity}
          isDemo
          label="DEMO MAP"
        />
      ) : null}

      <Modal
        visible={open}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setOpen(false)}
      >
        <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom']}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Choose City</Text>
              <Text style={styles.modalSub}>DEMO MAP · No Google Maps API required</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close city picker"
              hitSlop={10}
              onPress={() => setOpen(false)}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={22} color={Colors.mainText} />
            </Pressable>
          </View>

          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={18} color={Colors.mutedText} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search city or state (e.g. Mumbai, Kerala)..."
              placeholderTextColor={Colors.mutedText}
              autoFocus
              style={styles.searchInput}
            />
            {query ? (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={Colors.mutedText} />
              </Pressable>
            ) : null}
          </View>

          <FlatList
            data={filtered}
            keyExtractor={(item) => item.name}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>No matching Indian city found.</Text>
              </View>
            }
            renderItem={({ item }) => {
              const isSelected =
                selectedCity.trim().toLowerCase() === item.name.toLowerCase();
              return (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    onSelectCity(item);
                    setOpen(false);
                  }}
                  style={({ pressed }) => [
                    styles.cityRow,
                    isSelected && styles.cityRowSelected,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.cityInfo}>
                    <Text style={[styles.cityName, isSelected && styles.cityNameSelected]}>
                      {item.name}
                    </Text>
                    <Text style={styles.cityState}>
                      {item.state} · PIN {item.pinPrefix}
                    </Text>
                  </View>
                  {isSelected ? (
                    <Ionicons name="checkmark-circle" size={22} color={Colors.primaryPurple} />
                  ) : (
                    <Ionicons name="location-outline" size={18} color={Colors.mutedText} />
                  )}
                </Pressable>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  label: {
    ...Typography.label,
    color: Colors.mainText,
    flex: 1,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    ...Shadows.subtle,
  },
  pressed: {
    opacity: 0.9,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    backgroundColor: Colors.lightLavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  triggerCopy: {
    flex: 1,
    gap: 2,
  },
  selectedText: {
    ...Typography.bodyMedium,
    color: Colors.mainText,
    fontWeight: '600',
  },
  placeholderText: {
    ...Typography.body,
    color: Colors.mutedText,
  },
  stateHint: {
    ...Typography.micro,
    color: Colors.secondaryText,
    fontWeight: '500',
  },
  modalSafe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.white,
  },
  modalTitle: {
    ...Typography.heading,
    color: Colors.mainText,
  },
  modalSub: {
    ...Typography.micro,
    color: '#92400E',
    marginTop: 2,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.pill,
    backgroundColor: Colors.lightLavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    margin: Spacing.lg,
    paddingHorizontal: Spacing.md,
    minHeight: 48,
    borderRadius: Radius.lg,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.lavenderBorder,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.mainText,
    paddingVertical: Spacing.sm,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xs,
  },
  cityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cityRowSelected: {
    borderColor: Colors.primaryPurple,
    backgroundColor: '#FAF8FF',
  },
  cityInfo: {
    flex: 1,
    gap: 2,
  },
  cityName: {
    ...Typography.bodyMedium,
    color: Colors.mainText,
    fontWeight: '600',
  },
  cityNameSelected: {
    color: Colors.deepPurple,
  },
  cityState: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  emptyBox: {
    paddingVertical: Spacing.xxl,
    alignItems: 'center',
  },
  emptyText: {
    ...Typography.body,
    color: Colors.secondaryText,
  },
});
