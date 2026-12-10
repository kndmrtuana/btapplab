import React, { useState } from 'react';
import {
  StyleProp,
  StyleSheet,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { TWINKLE_THEME } from '../../constants/theme';

interface TwinkleInputProps extends TextInputProps {
  containerStyle?: StyleProp<ViewStyle>;
  leftIcon?: React.ReactNode;
  allowClear?: boolean;
}

export const TwinkleInput: React.FC<TwinkleInputProps> = ({
  containerStyle,
  leftIcon,
  allowClear = false,
  value,
  onChangeText,
  style,
  onFocus,
  onBlur,
  ...rest
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.container,
        {
          borderColor: focused
            ? TWINKLE_THEME.glass.borderActive
            : TWINKLE_THEME.glass.borderSoft,
        },
        containerStyle,
      ]}
    >
      <LinearGradient
        colors={
          focused
            ? ['rgba(254, 243, 199, 0.85)', 'rgba(245, 243, 255, 0.95)']
            : ['rgba(255, 255, 255, 0.96)', 'rgba(248, 250, 252, 0.92)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={TWINKLE_THEME.text.muted}
        style={[styles.input, style]}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        {...rest}
      />
      {allowClear && Boolean(value && value.length > 0) && (
        <TouchableOpacity
          onPress={() => onChangeText?.('')}
          style={styles.clearBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="close-circle" size={18} color={TWINKLE_THEME.text.muted} />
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
    borderWidth: 1.2,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    minHeight: 46,
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: TWINKLE_THEME.text.primary,
    fontSize: 15,
    paddingVertical: 10,
  },
  clearBtn: {
    padding: 4,
    marginLeft: 6,
  },
});
