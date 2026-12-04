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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
  androidBackdrop: {
    backgroundColor: 'rgba(14, 17, 44, 0.78)',
  },
  innerSheen: {
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderTopColor: 'rgba(253, 224, 71, 0.24)',
    borderLeftColor: 'rgba(255, 255, 255, 0.16)',
    borderRightColor: 'rgba(255, 255, 255, 0.04)',
    borderBottomColor: 'rgba(255, 255, 255, 0.04)',
  },
  content: {
    position: 'relative',
    zIndex: 1,
  },
});
