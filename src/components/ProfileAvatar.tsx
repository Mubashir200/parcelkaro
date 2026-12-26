import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Shadows } from '@/theme/tokens';

interface ProfileAvatarProps {
  uri?: string | null;
  name?: string;
  size?: number;
  editable?: boolean;
  onPress?: () => void;
  fallbackIcon?: React.ComponentProps<typeof Ionicons>['name'];
}

function getInitials(name?: string): string {
  const cleaned = (name ?? '').trim();
  if (!cleaned) return '';
  const parts = cleaned.split(/\s+/).slice(0, 2);
  return parts.map((p) => p.charAt(0).toUpperCase()).join('');
}

export function ProfileAvatar({
  uri,
  name,
  size = 56,
  editable = false,
  onPress,
  fallbackIcon = 'person',
}: ProfileAvatarProps) {
  const initials = getInitials(name);
  const badgeSize = Math.max(22, Math.round(size * 0.34));

  const content = (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
        {uri ? (
          <Image
            source={{ uri }}
            style={{ width: size, height: size, borderRadius: size / 2 }}
            resizeMode="cover"
          />
        ) : initials ? (
          <Text style={[styles.initials, { fontSize: Math.round(size * 0.36) }]}>
            {initials}
          </Text>
        ) : (
          <Ionicons
            name={fallbackIcon}
            size={Math.round(size * 0.46)}
            color={Colors.primaryPurple}
          />
        )}
      </View>

      {editable ? (
        <View
          style={[
            styles.editBadge,
            {
              width: badgeSize,
              height: badgeSize,
              borderRadius: badgeSize / 2,
            },
          ]}
        >
          <Ionicons name="camera" size={Math.round(badgeSize * 0.54)} color={Colors.white} />
        </View>
      ) : null}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={editable ? 'Edit profile photo' : 'Open profile'}
      onPress={onPress}
      style={({ pressed }) => [pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
  },
  circle: {
    backgroundColor: Colors.lightLavender,
    borderWidth: 2,
    borderColor: Colors.lavenderBorder,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  initials: {
    color: Colors.deepPurple,
    fontWeight: '800',
  },
  editBadge: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    backgroundColor: Colors.primaryPurple,
    borderWidth: 2,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    ...Shadows.subtle,
  },
  pressed: {
    opacity: 0.85,
  },
});
