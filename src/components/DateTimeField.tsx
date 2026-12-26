import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppModal } from '@/components/AppModal';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

interface DateTimeFieldProps {
  label: string;
  valueIso: string;
  onChangeIso: (iso: string) => void;
  minDaysOffset?: number;
}

const TIME_SLOTS = [
  '06:00',
  '07:30',
  '09:00',
  '11:00',
  '13:30',
  '15:00',
  '17:30',
  '19:00',
  '21:00',
  '23:00',
] as const;

export function DateTimeField({
  label,
  valueIso,
  onChangeIso,
  minDaysOffset = 0,
}: DateTimeFieldProps) {
  const [open, setOpen] = useState(false);

  const dateOptions = useMemo(() => {
    const out: { key: string; label: string; isoDate: string }[] = [];
    for (let i = minDaysOffset; i < minDaysOffset + 14; i += 1) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const isoDate = d.toISOString().slice(0, 10);
      const labelText =
        i === 0
          ? 'Today'
          : i === 1
            ? 'Tomorrow'
            : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      out.push({ key: isoDate, label: labelText, isoDate });
    }
    return out;
  }, [minDaysOffset]);

  const parsed = new Date(valueIso);
  const validDate = Number.isFinite(parsed.getTime()) ? parsed : new Date();
  const [pickedDate, setPickedDate] = useState(validDate.toISOString().slice(0, 10));
  const [pickedTime, setPickedTime] = useState(
    `${String(validDate.getHours()).padStart(2, '0')}:${String(validDate.getMinutes()).padStart(2, '0')}`,
  );

  const displayLabel = validDate.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleConfirm = () => {
    const [hh, mm] = pickedTime.split(':').map((n) => Number(n) || 0);
    const next = new Date(`${pickedDate}T00:00:00`);
    next.setHours(hh ?? 9, mm ?? 0, 0, 0);
    onChangeIso(next.toISOString());
    setOpen(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen(true)}
        style={styles.field}
      >
        <Ionicons name="calendar-outline" size={18} color={Colors.primaryPurple} />
        <Text style={styles.valueText}>{displayLabel}</Text>
        <Ionicons name="chevron-down" size={18} color={Colors.mutedText} />
      </Pressable>

      <AppModal
        visible={open}
        title={label}
        description="Choose a date and time slot."
        onClose={() => setOpen(false)}
      >
        <Text style={styles.sectionLabel}>Date</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.strip}>
          <View style={styles.stripRow}>
            {dateOptions.map((item) => {
              const active = pickedDate === item.isoDate;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setPickedDate(item.isoDate)}
                  style={[styles.pill, active && styles.pillActive]}
                >
                  <Text style={[styles.pillText, active && styles.pillTextActive]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        <Text style={styles.sectionLabel}>Time</Text>
        <View style={styles.timeGrid}>
          {TIME_SLOTS.map((slot) => {
            const active = pickedTime === slot;
            return (
              <Pressable
                key={slot}
                onPress={() => setPickedTime(slot)}
                style={[styles.pill, active && styles.pillActive]}
              >
                <Text style={[styles.pillText, active && styles.pillTextActive]}>{slot}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.modalBtn}>
          <AppButton label="Confirm Date & Time" onPress={handleConfirm} />
        </View>
      </AppModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,
  },
  label: {
    ...Typography.label,
    color: Colors.mainText,
    marginBottom: Spacing.sm,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    minHeight: 52,
    paddingHorizontal: Spacing.md,
  },
  valueText: {
    flex: 1,
    ...Typography.bodyMedium,
    color: Colors.mainText,
  },
  sectionLabel: {
    ...Typography.label,
    color: Colors.secondaryText,
    marginBottom: Spacing.sm,
    marginTop: Spacing.xs,
  },
  strip: {
    marginBottom: Spacing.md,
  },
  stripRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  pill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  pillActive: {
    backgroundColor: Colors.primaryPurple,
    borderColor: Colors.primaryPurple,
  },
  pillText: {
    ...Typography.label,
    color: Colors.mainText,
  },
  pillTextActive: {
    color: Colors.white,
  },
  modalBtn: {
    marginTop: Spacing.xs,
  },
});
