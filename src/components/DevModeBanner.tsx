import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

interface DevModeBannerProps {
  modeLabel: string;
  tone?: 'dev' | 'demo';
}

export function DevModeBanner({ modeLabel, tone = 'dev' }: DevModeBannerProps) {
  const isDemo = tone === 'demo';
  return (
    <View
      style={[
        styles.container,
        isDemo ? styles.demoContainer : styles.devContainer,
      ]}
    >
      <Ionicons
        name={isDemo ? 'flask-outline' : 'code-slash-outline'}
        size={13}
        color={isDemo ? '#B45309' : Colors.deepPurple}
      />
      <Text style={[styles.text, isDemo ? styles.demoText : styles.devText]}>{modeLabel}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    gap: 5,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  devContainer: {
    backgroundColor: Colors.lightLavender,
    borderWidth: 1,
    borderColor: Colors.lavenderBorder,
  },
  demoContainer: {
    backgroundColor: Colors.orangeSoft,
    borderWidth: 1,
    borderColor: '#FFD69E',
  },
  text: {
    ...Typography.micro,
  },
  devText: {
    color: Colors.deepPurple,
  },
  demoText: {
    color: '#B45309',
  },
});
