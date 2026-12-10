import React from 'react';
import {
  Platform,
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  TouchableOpacityProps,
  View,
  ViewStyle,
} from 'react-native';
import { BlurView, BlurTint } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { TWINKLE_THEME } from '../../constants/theme';

interface TwinkleCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  intensity?: number;
  tint?: BlurTint;
  gradientColors?: readonly [string, string, ...string[]];
  borderColor?: string;
  borderRadius?: number;
  onPress?: TouchableOpacityProps['onPress'];
  activeOpacity?: number;
}

export const TwinkleCard: React.FC<TwinkleCardProps> = ({
  children,
  style,
  contentStyle,
  intensity = TWINKLE_THEME.glass.blurIntensity,
  tint = TWINKLE_THEME.glass.tint,
  gradientColors = TWINKLE_THEME.glass.cardGradient,
  borderColor = TWINKLE_THEME.glass.borderSoft,
  borderRadius = 22,
  onPress,
  activeOpacity = 0.84,
}) => {
  const card = (
    <View
      style={[
        styles.wrapper,
        {
          borderRadius,
          borderColor,
          borderWidth: 1,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {Platform.OS === 'ios' ? (
        <BlurView intensity={intensity} tint={tint} style={StyleSheet.absoluteFill} />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.androidBackdrop]} />
      )}

      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View
        style={[
          StyleSheet.absoluteFill,
          styles.innerSheen,
          { borderRadius },
        ]}
        pointerEvents="none"
      />

      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={activeOpacity} style={{ borderRadius }}>
        {card}
      </TouchableOpacity>
    );
  }

  return card;
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: TWINKLE_THEME.glass.cardBg,
    shadowColor: '#1E1B4B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 4,
  },
  androidBackdrop: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
  },
  innerSheen: {
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.9)',
    borderLeftColor: 'rgba(255, 255, 255, 0.8)',
    borderRightColor: 'rgba(15, 23, 42, 0.06)',
    borderBottomColor: 'rgba(15, 23, 42, 0.08)',
  },
  content: {
    position: 'relative',
    zIndex: 1,
  },
});
