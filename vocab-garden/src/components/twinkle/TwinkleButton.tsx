import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { TWINKLE_THEME } from '../../constants/theme';

interface TwinkleButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'gold' | 'lavender' | 'mint' | 'glass' | 'danger';
  size?: 'small' | 'medium' | 'large';
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const TwinkleButton: React.FC<TwinkleButtonProps> = ({
  title,
  onPress,
  variant = 'lavender',
  size = 'medium',
  icon,
  loading = false,
  disabled = false,
  style,
  textStyle,
}) => {
  const handlePress = () => {
    if (disabled || loading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress();
  };

  const gradientColors: readonly [string, string, ...string[]] = (() => {
    switch (variant) {
      case 'gold':
        return ['#D97706', '#B45309'];
      case 'mint':
        return ['#059669', '#047857'];
      case 'lavender':
        return ['#7C3AED', '#5B21B6'];
      case 'danger':
        return ['#E11D48', '#BE123C'];
      case 'glass':
      default:
        return ['rgba(255, 255, 255, 0.96)', 'rgba(241, 245, 249, 0.92)'];
    }
  })();

  const borderColor = (() => {
    switch (variant) {
      case 'gold':
        return '#B45309';
      case 'mint':
        return '#047857';
      case 'lavender':
        return '#5B21B6';
      case 'danger':
        return '#BE123C';
      default:
        return TWINKLE_THEME.glass.borderSoft;
    }
  })();

  const isLightGlass = variant === 'glass';

  const sizing = {
    small: { pv: 8, ph: 14, fs: 13, br: 14 },
    medium: { pv: 12, ph: 18, fs: 15, br: 16 },
    large: { pv: 15, ph: 24, fs: 16, br: 20 },
  }[size];

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled || loading}
      activeOpacity={0.82}
      style={[
        styles.base,
        {
          borderRadius: sizing.br,
          borderColor,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.gradient,
          {
            paddingVertical: sizing.pv,
            paddingHorizontal: sizing.ph,
            borderRadius: sizing.br,
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator
            color={isLightGlass ? TWINKLE_THEME.text.primary : '#FFFFFF'}
            size="small"
          />
        ) : (
          <View style={styles.row}>
            {icon && <View style={styles.icon}>{icon}</View>}
            <Text
              style={[
                styles.text,
                {
                  fontSize: sizing.fs,
                  color: isLightGlass ? TWINKLE_THEME.text.primary : '#FFFFFF',
                },
                textStyle,
              ]}
            >
              {title}
            </Text>
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#1E1B4B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 3,
  },
  gradient: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 8,
  },
  text: {
    color: TWINKLE_THEME.text.primary,
    fontWeight: '700',
    letterSpacing: 0.25,
  },
});
