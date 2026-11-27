import React from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../constants/theme';

const { width, height } = Dimensions.get('window');

export const BackgroundAurora: React.FC = () => {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Base Deep Cosmic Gradient */}
      <LinearGradient
        colors={THEME.background.gradient as [string, string, ...string[]]}
        start={{ x: 0.1, y: 0.1 }}
        end={{ x: 0.9, y: 0.9 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Aurora Orb 1: Violet Neon Glow (Top Right) */}
      <View style={[styles.orb, styles.orb1]} />

      {/* Aurora Orb 2: Cyan Neon Glow (Center Left) */}
      <View style={[styles.orb, styles.orb2]} />

      {/* Aurora Orb 3: Pink Neon Glow (Bottom Right) */}
      <View style={[styles.orb, styles.orb3]} />
    </View>
  );
};

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
  orb1: {
    top: height * 0.05,
    right: -width * 0.15,
    width: width * 0.75,
    height: width * 0.75,
    backgroundColor: THEME.background.orb1,
    opacity: 0.35,
  },
  orb2: {
    top: height * 0.38,
    left: -width * 0.25,
    width: width * 0.8,
    height: width * 0.8,
    backgroundColor: THEME.background.orb2,
    opacity: 0.28,
  },
  orb3: {
    bottom: height * 0.08,
    right: -width * 0.2,
    width: width * 0.85,
    height: width * 0.85,
    backgroundColor: THEME.background.orb3,
    opacity: 0.25,
  },
});
