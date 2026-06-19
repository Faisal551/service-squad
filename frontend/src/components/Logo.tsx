import React from 'react';
import { Image, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  variant?: 'default' | 'light';
  layout?: 'horizontal' | 'vertical';
  style?: ViewStyle;
}

const SIZES = {
  sm: { frame: 52, fontSize: 18, gap: 10, padding: 2, scale: 1.28 },
  md: { frame: 72, fontSize: 24, gap: 14, padding: 3, scale: 1.3 },
  lg: { frame: 112, fontSize: 32, gap: 16, padding: 4, scale: 1.32 },
};

function LogoImage({
  frame,
  padding,
  scale,
  variant,
}: {
  frame: number;
  padding: number;
  scale: number;
  variant: 'default' | 'light';
}) {
  const inner = frame - padding * 2;
  const imageSize = inner * scale;
  const isLight = variant === 'light';

  return (
    <View
      style={[
        styles.frame,
        {
          width: frame,
          height: frame,
          borderRadius: frame * 0.22,
        },
        isLight ? styles.frameLight : styles.frameDefault,
      ]}
    >
      <Image
        source={require('../../assets/icon.png')}
        style={{
          width: imageSize,
          height: imageSize,
        }}
        resizeMode="contain"
      />
    </View>
  );
}

export function Logo({
  size = 'md',
  showText = true,
  variant = 'default',
  layout = 'horizontal',
  style,
}: LogoProps) {
  const dims = SIZES[size];
  const isLight = variant === 'light';
  const isVertical = layout === 'vertical';

  return (
    <View
      style={[
        isVertical ? styles.column : styles.row,
        { gap: dims.gap },
        isVertical && styles.columnCenter,
        style,
      ]}
    >
      <LogoImage
        frame={dims.frame}
        padding={dims.padding}
        scale={dims.scale}
        variant={variant}
      />

      {showText ? (
        <View style={isVertical ? styles.textCenter : undefined}>
          <Text
            style={[
              styles.brand,
              { fontSize: dims.fontSize },
              isLight && styles.brandLight,
              isVertical && styles.brandCenter,
            ]}
          >
            Service Squad
          </Text>
          {(size === 'lg' || size === 'md') && isVertical ? (
            <Text
              style={[
                styles.tagline,
                isLight && styles.taglineLight,
                styles.taglineCenter,
              ]}
            >
              Local pros, trusted
            </Text>
          ) : null}
          {size === 'lg' && !isVertical ? (
            <Text style={[styles.tagline, isLight && styles.taglineLight]}>
              Local pros, trusted
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export function LogoMark({ size = 56 }: { size?: number }) {
  const imageSize = size * 1.3;

  return (
    <View
      style={[
        styles.frame,
        styles.frameDefault,
        {
          width: size,
          height: size,
          borderRadius: size * 0.22,
        },
      ]}
    >
      <Image
        source={require('../../assets/icon.png')}
        style={{
          width: imageSize,
          height: imageSize,
        }}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  column: {
    flexDirection: 'column',
  },
  columnCenter: {
    alignItems: 'center',
  },
  textCenter: {
    alignItems: 'center',
  },
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  frameDefault: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.sm,
  },
  frameLight: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  brand: {
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.6,
  },
  brandLight: {
    color: '#FFFFFF',
  },
  brandCenter: {
    textAlign: 'center',
  },
  tagline: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
    fontWeight: '500',
  },
  taglineLight: {
    color: 'rgba(255,255,255,0.88)',
  },
  taglineCenter: {
    textAlign: 'center',
  },
});
