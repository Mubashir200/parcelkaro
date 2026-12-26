import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppModal } from '@/components/AppModal';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function formatFriendlyDate(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [yStr, mStr, dStr] = iso.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return '';
  const monthLabel = MONTHS[m - 1];
  if (!monthLabel) return '';
  return `${String(d).padStart(2, '0')} ${monthLabel} ${y}`;
}

interface DateOfBirthPickerProps {
  label: string;
  value: string;
  onChange: (iso: string) => void;
  placeholder?: string;
  optional?: boolean;
  helperText?: string;
}

function PickerBody({
  initialIso,
  optional,
  onConfirm,
  onClear,
  onCancel,
}: {
  initialIso: string;
  optional: boolean;
  onConfirm: (iso: string) => void;
  onClear: () => void;
  onCancel: () => void;
}) {
  const today = new Date();
  const maxYear = today.getFullYear();
  const maxMonth = today.getMonth();
  const maxDay = today.getDate();

  const initialParts = /^\d{4}-\d{2}-\d{2}$/.test(initialIso)
    ? initialIso.split('-').map(Number)
    : [Math.min(2000, maxYear - 18), 1, 1];

  const [year, setYear] = useState(
    Math.min(maxYear, Math.max(1930, initialParts[0] || 2000)),
  );
  const [month, setMonth] = useState(
    Math.min(11, Math.max(0, (initialParts[1] || 1) - 1)),
  );
  const [day, setDay] = useState(Math.max(1, initialParts[2] || 1));

  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = maxYear; y >= 1930; y -= 1) list.push(y);
    return list;
  }, [maxYear]);

  const maxAllowedMonth = year === maxYear ? maxMonth : 11;
  const effectiveMonth = Math.min(month, maxAllowedMonth);
  const maxMonthDay = daysInMonth(year, effectiveMonth);
  const maxAllowedDay =
    year === maxYear && effectiveMonth === maxMonth
      ? Math.min(maxMonthDay, maxDay)
      : maxMonthDay;
  const effectiveDay = Math.min(day, maxAllowedDay);

  const days = useMemo(() => {
    const list: number[] = [];
    for (let d = 1; d <= maxAllowedDay; d += 1) list.push(d);
    return list;
  }, [maxAllowedDay]);

  const formattedPreview = `${String(effectiveDay).padStart(2, '0')} ${MONTHS[effectiveMonth] ?? 'Jan'} ${year}`;

  const handleConfirm = () => {
    const iso = `${year}-${String(effectiveMonth + 1).padStart(2, '0')}-${String(effectiveDay).padStart(2, '0')}`;
    onConfirm(iso);
  };

  return (
    <View style={styles.body}>
      <View style={styles.previewPill}>
        <Ionicons name="calendar" size={16} color={Colors.primaryPurple} />
        <Text style={styles.previewText}>{formattedPreview}</Text>
      </View>

      <View style={styles.columns}>
        {/* Day Column */}
        <View style={styles.col}>
          <Text style={styles.colLabel}>Day</Text>
          <ScrollView style={styles.colScroll} showsVerticalScrollIndicator={false}>
            {days.map((d) => {
              const active = d === effectiveDay;
              return (
                <Pressable
                  key={d}
                  onPress={() => setDay(d)}
                  style={[styles.cell, active && styles.cellActive]}
                >
                  <Text style={[styles.cellText, active && styles.cellTextActive]}>
                    {String(d).padStart(2, '0')}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Month Column */}
        <View style={styles.col}>
          <Text style={styles.colLabel}>Month</Text>
          <ScrollView style={styles.colScroll} showsVerticalScrollIndicator={false}>
            {MONTHS.slice(0, maxAllowedMonth + 1).map((mLabel, idx) => {
              const active = idx === effectiveMonth;
              return (
                <Pressable
                  key={mLabel}
                  onPress={() => setMonth(idx)}
                  style={[styles.cell, active && styles.cellActive]}
                >
                  <Text style={[styles.cellText, active && styles.cellTextActive]}>
                    {mLabel}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Year Column */}
        <View style={styles.col}>
          <Text style={styles.colLabel}>Year</Text>
          <ScrollView style={styles.colScroll} showsVerticalScrollIndicator={false}>
            {years.map((y) => {
              const active = y === year;
              return (
                <Pressable
                  key={y}
                  onPress={() => setYear(y)}
                  style={[styles.cell, active && styles.cellActive]}
                >
                  <Text style={[styles.cellText, active && styles.cellTextActive]}>
                    {y}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>

      <View style={styles.actions}>
        <AppButton label="Set Date of Birth" onPress={handleConfirm} />
        <View style={styles.bottomRow}>
          {optional && initialIso ? (
            <View style={styles.halfBtn}>
              <AppButton label="Clear" variant="outline" size="md" onPress={onClear} />
            </View>
          ) : null}
          <View style={styles.halfBtn}>
            <AppButton label="Cancel" variant="ghost" size="md" onPress={onCancel} />
          </View>
        </View>
      </View>
    </View>
  );
}

export function DateOfBirthPicker({
  label,
  value,
  onChange,
  placeholder = 'Select date of birth',
  optional = true,
  helperText,
}: DateOfBirthPickerProps) {
  const [open, setOpen] = useState(false);
  const display = formatFriendlyDate(value);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${display || placeholder}`}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.field, pressed && styles.pressed]}
      >
        <Ionicons name="calendar-outline" size={20} color={display ? Colors.primaryPurple : Colors.mutedText} />
        <Text style={[styles.fieldText, !display && styles.placeholder]}>
          {display || placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={Colors.mutedText} />
      </Pressable>
      {helperText ? <Text style={styles.helper}>{helperText}</Text> : null}

      <AppModal
        visible={open}
        title="Select Date of Birth"
        description="Future dates are automatically disabled."
        onClose={() => setOpen(false)}
      >
        {open ? (
          <PickerBody
            key={value || 'empty'}
            initialIso={value}
            optional={optional}
            onConfirm={(iso) => {
              onChange(iso);
              setOpen(false);
            }}
            onClear={() => {
              onChange('');
              setOpen(false);
            }}
            onCancel={() => setOpen(false)}
          />
        ) : null}
      </AppModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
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
  pressed: {
    borderColor: Colors.primaryPurple,
  },
  fieldText: {
    flex: 1,
    ...Typography.bodyMedium,
    color: Colors.mainText,
  },
  placeholder: {
    color: Colors.mutedText,
    fontWeight: '400',
  },
  helper: {
    ...Typography.caption,
    color: Colors.secondaryText,
    marginTop: Spacing.xs,
  },
  body: {
    gap: Spacing.md,
  },
  previewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.lightLavender,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    alignSelf: 'center',
  },
  previewText: {
    ...Typography.subheading,
    color: Colors.deepPurple,
    fontWeight: '700',
  },
  columns: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  col: {
    flex: 1,
    gap: Spacing.xs,
  },
  colLabel: {
    ...Typography.micro,
    color: Colors.mutedText,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  colScroll: {
    maxHeight: 196,
    backgroundColor: Colors.background,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cell: {
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    marginHorizontal: 4,
    marginVertical: 2,
  },
  cellActive: {
    backgroundColor: Colors.primaryPurple,
  },
  cellText: {
    ...Typography.label,
    color: Colors.mainText,
  },
  cellTextActive: {
    color: Colors.white,
    fontWeight: '800',
  },
  actions: {
    gap: Spacing.xs,
  },
  bottomRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    justifyContent: 'center',
  },
  halfBtn: {
    flex: 1,
  },
});
