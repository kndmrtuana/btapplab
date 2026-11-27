import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  TextInputProps,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../../constants/theme';

interface GlassInputProps extends TextInputProps {
  containerStyle?: StyleProp<ViewStyle>;
  leftIcon?: React.ReactNode;
  allowClear?: boolean;
  onClear?: () => void;
}

export const GlassInput: React.FC<GlassInputProps> = ({
  containerStyle,
  leftIcon,
  allowClear = false,
  onClear,
  value,
  onChangeText,
  style,
  onFocus,
  onBlur,
  ...restProps
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleClear = () => {
    if (onChangeText) onChangeText('');
    if (onClear) onClear();
  };

  return (
    <View
      style={[
        styles.container,
        {
          borderColor: isFocused ? THEME.glass.borderActive : THEME.glass.border,
          shadowOpacity: isFocused ? 0.35 : 0.15,
        },
        containerStyle,
      ]}
    >
      <LinearGradient
        colors={
          isFocused
            ? ['rgba(255, 255, 255, 0.18)', 'rgba(255, 255, 255, 0.08)']
            : ['rgba(255, 255, 255, 0.10)', 'rgba(255, 255, 255, 0.03)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {leftIcon && <View style={styles.leftIconWrapper}>{leftIcon}</View>}

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={THEME.text.muted}
        style={[styles.input, style]}
        onFocus={(e) => {
          setIsFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          onBlur?.(e);
        }}
        {...restProps}
      />

      {allowClear && Boolean(value && value.length > 0) && (
        <TouchableOpacity
          onPress={handleClear}
          style={styles.clearButton}
          activeOpacity={0.7}
        >
          <Ionicons name="close-circle" size={18} color={THEME.text.muted} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    paddingHorizontal: 14,
    minHeight: 48,
    shadowColor: '#a855f7',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 10,
    elevation: 3,
  },
  leftIconWrapper: {
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    color: THEME.text.primary,
    fontSize: 15,
    paddingVertical: 10,
  },
  clearButton: {
    padding: 4,
    marginLeft: 6,
  },
});
