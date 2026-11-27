import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
  StyleProp,
  ActivityIndicator,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { THEME } from '../../constants/theme';

interface GlassButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'glass' | 'danger' | 'secondary';
  size?: 'small' | 'medium' | 'large';
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  hapticFeedback?: boolean;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  title,
  onPress,
  variant = 'glass',
  size = 'medium',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  style,
  textStyle,
  hapticFeedback = true,
}) => {
  const handlePress = () => {
    if (disabled || loading) return;
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress();
  };

  const getGradientColors = (): readonly [string, string, ...string[]] => {
    switch (variant) {
      case 'primary':
        return ['#8b5cf6', '#6366f1', '#3b82f6'];
      case 'secondary':
        return ['#06b6d4', '#0ea5e9'];
      case 'danger':
        return ['rgba(239, 68, 68, 0.45)', 'rgba(185, 28, 28, 0.25)'];
      case 'glass':
      default:
        return ['rgba(255, 255, 255, 0.16)', 'rgba(255, 255, 255, 0.05)'];
    }
  };

  const getBorderColor = (): string => {
    switch (variant) {
      case 'primary':
        return 'rgba(192, 132, 252, 0.6)';
      case 'secondary':
        return 'rgba(56, 189, 248, 0.6)';
      case 'danger':
        return 'rgba(248, 113, 113, 0.5)';
      case 'glass':
      default:
        return THEME.glass.border;
    }
  };

  const sizeStyles = {
    small: { paddingVertical: 8, paddingHorizontal: 14, fontSize: 13, borderRadius: 14 },
    medium: { paddingVertical: 12, paddingHorizontal: 20, fontSize: 15, borderRadius: 18 },
    large: { paddingVertical: 16, paddingHorizontal: 26, fontSize: 17, borderRadius: 22 },
  }[size];

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      disabled={disabled || loading}
      style={[
        styles.base,
        {
          borderRadius: sizeStyles.borderRadius,
          borderColor: getBorderColor(),
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      <LinearGradient
        colors={getGradientColors()}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.gradient,
          {
            paddingVertical: sizeStyles.paddingVertical,
            paddingHorizontal: sizeStyles.paddingHorizontal,
            borderRadius: sizeStyles.borderRadius,
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator color={THEME.text.primary} size="small" />
        ) : (
          <View style={styles.contentRow}>
            {icon && iconPosition === 'left' && <View style={styles.iconLeft}>{icon}</View>}
            <Text style={[styles.text, { fontSize: sizeStyles.fontSize }, textStyle]}>
              {title}
            </Text>
            {icon && iconPosition === 'right' && <View style={styles.iconRight}>{icon}</View>}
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  gradient: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
  text: {
    color: THEME.text.primary,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});
