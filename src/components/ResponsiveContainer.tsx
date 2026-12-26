import React from 'react';
import { StyleSheet, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

interface ResponsiveContainerProps {
  children: React.ReactNode;
  maxWidth?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Centers content comfortably on large phones and tablets without stretching cards edge-to-edge.
 */
export function ResponsiveContainer({
  children,
  maxWidth = 640,
  style,
}: ResponsiveContainerProps) {
  const { width } = useWindowDimensions();
  const constrain = width >= 680;

  return (
    <View
      style={[
        styles.base,
        constrain && { maxWidth, alignSelf: 'center', width: '100%' },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    width: '100%',
    flexGrow: 1,
  },
});
