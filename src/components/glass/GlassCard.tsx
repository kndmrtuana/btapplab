import React from 'react';
import {
  StyleSheet,
  View,
  ViewStyle,
  StyleProp,
  Platform,
  TouchableOpacity,
  TouchableOpacityProps,
} from 'react-native';
import { BlurView, BlurTint } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../../constants/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  tint?: BlurTint;
  gradientColors?: readonly [string, string, ...string[]];
  borderColor?: string;
  borderRadius?: number;
  onPress?: TouchableOpacityProps['onPress'];
  activeOpacity?: number;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  intensity = THEME.glass.blurIntensity,
  tint = THEME.glass.tint,
  gradientColors = THEME.glass.cardGradient,
  borderColor = THEME.glass.border,
  borderRadius = 22,
  onPress,
  activeOpacity = 0.82,
}) => {
  const containerStyle: ViewStyle = {
    borderRadius,
    borderColor,
    borderWidth: 1,
    overflow: 'hidden',
  };

  const Content = (
    <View style={[styles.wrapper, containerStyle, style]}>
      {/* Platform Native Blur */}
      {Platform.OS === 'ios' ? (
        <BlurView
          intensity={intensity}
          tint={tint}
          style={StyleSheet.absoluteFill}
        />
      ) : (
        // Android / Web / Fallback Translucent Blur Simulation
        <View style={[StyleSheet.absoluteFill, styles.androidBackdrop]} />
      )}

      {/* Surface Light Reflection / Sheen */}
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Subtle Inner Glow Border for iOS/Android Glass Realism */}
      <View style={[StyleSheet.absoluteFill, styles.innerBorderOverlay, { borderRadius }]} />

      <View style={styles.contentContainer}>{children}</View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={activeOpacity}
        style={styles.touchable}
      >
        {Content}
      </TouchableOpacity>
    );
  }

  return Content;
};

const styles = StyleSheet.create({
  touchable: {
    borderRadius: 22,
  },
  wrapper: {
    backgroundColor: THEME.glass.background,
    shadowColor: THEME.glass.shadowColor,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: THEME.glass.shadowOpacity,
    shadowRadius: THEME.glass.shadowRadius,
    elevation: 6,
  },
  androidBackdrop: {
    backgroundColor: 'rgba(23, 20, 48, 0.72)',
  },
  innerBorderOverlay: {
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.28)',
    borderLeftColor: 'rgba(255, 255, 255, 0.18)',
    borderRightColor: 'rgba(255, 255, 255, 0.05)',
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  contentContainer: {
    position: 'relative',
    zIndex: 1,
  },
});
